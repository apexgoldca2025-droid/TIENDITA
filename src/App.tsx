import { CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  CakeItem,
  CartItem,
  DeliveryMethod,
  ExtraTopping,
  OrderRecord,
  SizeOption,
  StoreConfig,
} from './data/catalog';
import { MarqueeBanner } from './components/MarqueeBanner';
import { Header } from './components/Header';
import { CakeCard } from './components/CakeCard';
import { CustomizeModal } from './components/CustomizeModal';
import { CheckoutView } from './components/CheckoutView';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { AdminPanel } from './components/AdminPanel';
import { AdminAuthGate } from './components/AdminAuthGate';
import { CloudOrder, OrderStatus } from './components/admin/OrdersTab';
import {
  buildCartItemKey,
  calculateCartTotals,
  generateOrderCode,
} from './utils/pricing';
import {
  cloneDefaultConfig,
  mergeStoreConfig,
  themeToCssVars,
} from './utils/configHelpers';
import {
  ADMINS_COLLECTION,
  ANALYTICS_COLLECTION,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  ORDERS_COLLECTION,
  STORE_CONFIG_COLLECTION,
  STORE_CONFIG_DOC_ID,
  VISITS_DOC_ID,
} from './firebase';
import {
  isBootstrappedAdminEmail,
  sanitizeOrderPayload,
  sanitizeStoreConfigPayload,
  serializeStoreConfigForDiff,
} from './utils/firebaseHelpers';

type ViewMode = 'catalog' | 'checkout' | 'confirmation';

const CART_STORAGE_KEY = 'dulce-momento-cart-v1';
const CONFIG_STORAGE_KEY = 'dulce-momento-config-v1';
const VISIT_SESSION_KEY = 'dulce-momento-visit-counted-v1';

function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredConfig(): StoreConfig {
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return cloneDefaultConfig();
    return mergeStoreConfig(JSON.parse(raw));
  } catch {
    return cloneDefaultConfig();
  }
}

function formatCloudError(error: unknown, action = 'sincronizar'): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes('Quota exceeded') || code === 'resource-exhausted') {
    return 'Se alcanzó el límite diario gratuito de Firebase.';
  }
  if (
    code === 'permission-denied' ||
    message.includes('permission') ||
    message.includes('PERMISSION_DENIED')
  ) {
    return `Sin permisos al ${action}. Verifica tu sesión autorizada en Firebase${code ? ` (${code})` : ''}.`;
  }
  return `No se pudo ${action} con Firebase${code ? ` (${code})` : ''}.`;
}

export default function App() {
  const [config, setConfig] = useState<StoreConfig>(() => loadStoredConfig());
  const [lastSyncedSerialized, setLastSyncedSerialized] = useState<string>(() =>
    serializeStoreConfigForDiff(loadStoredConfig()),
  );
  const [cloudDocExists, setCloudDocExists] = useState(false);

  const [view, setView] = useState<ViewMode>('catalog');
  const [selectedCake, setSelectedCake] = useState<CakeItem | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => loadStoredCart());
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);

  // Firebase Auth & RBAC
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [checkingRole, setCheckingRole] = useState(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin cloud state
  const [visitsCount, setVisitsCount] = useState<number | null>(null);
  const [visitsLoading, setVisitsLoading] = useState(false);
  const [orders, setOrders] = useState<CloudOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const isDirty = useMemo(
    () => serializeStoreConfigForDiff(config) !== lastSyncedSerialized,
    [config, lastSyncedSerialized],
  );
  const isDirtyRef = useRef(isDirty);
  const showAdminRef = useRef(showAdmin);
  useEffect(() => {
    isDirtyRef.current = isDirty;
    showAdminRef.current = showAdmin;
  }, [isDirty, showAdmin]);

  // Cache storefront config locally for fast initial paint & update tab title
  useEffect(() => {
    document.title = config.texts.brandName || 'Dulce Momento';
  }, [config.texts.brandName]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Listen to Firebase Auth state and verify admin authorization
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (!nextUser) {
        setIsAuthorizedAdmin(false);
        setCheckingRole(false);
        setAuthReady(true);
        return;
      }

      if (isBootstrappedAdminEmail(nextUser.email, nextUser.emailVerified)) {
        setIsAuthorizedAdmin(true);
        setCheckingRole(false);
        setAuthReady(true);
        return;
      }

      if (!nextUser.emailVerified) {
        setIsAuthorizedAdmin(false);
        setCheckingRole(false);
        setAuthReady(true);
        return;
      }

      setCheckingRole(true);
      setAuthReady(true);
      getDoc(doc(db, ADMINS_COLLECTION, nextUser.uid))
        .then((snap) => {
          setIsAuthorizedAdmin(snap.exists());
        })
        .catch(() => {
          setIsAuthorizedAdmin(false);
        })
        .finally(() => {
          setCheckingRole(false);
        });
    });
    return unsubscribe;
  }, []);

  // Subscribe to public storefront config in Firestore for live cross-device sync
  useEffect(() => {
    const configPath = `${STORE_CONFIG_COLLECTION}/${STORE_CONFIG_DOC_ID}`;
    const configRef = doc(db, STORE_CONFIG_COLLECTION, STORE_CONFIG_DOC_ID);
    const unsubscribe = onSnapshot(
      configRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setCloudDocExists(false);
          return;
        }
        setCloudDocExists(true);
        const merged = mergeStoreConfig(snapshot.data());
        const serialized = serializeStoreConfigForDiff(merged);
        setLastSyncedSerialized(serialized);
        try {
          window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // Ignore storage quota errors
        }
        // Avoid overwriting the admin's active unsaved draft while editing
        if (!(showAdminRef.current && isDirtyRef.current)) {
          setConfig(merged);
        }
      },
      (error) => {
        console.error('Store config snapshot error:', error);
        try {
          handleFirestoreError(error, OperationType.GET, configPath);
        } catch {
          // Keep local cached storefront working smoothly if offline/quota hit
        }
      },
    );
    return unsubscribe;
  }, []);

  // Count each visitor session exactly once via atomic increment(1)
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(VISIT_SESSION_KEY) === '1') {
        return;
      }
      window.sessionStorage.setItem(VISIT_SESSION_KEY, '1');
    } catch {
      return;
    }

    const visitsRef = doc(db, ANALYTICS_COLLECTION, VISITS_DOC_ID);
    setDoc(
      visitsRef,
      {
        count: increment(1),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    ).catch((error) => {
      console.error('Visit counter increment failed:', error);
    });
  }, []);

  const loadVisitsCount = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    const path = `${ANALYTICS_COLLECTION}/${VISITS_DOC_ID}`;
    setVisitsLoading(true);
    try {
      const snap = await getDoc(doc(db, ANALYTICS_COLLECTION, VISITS_DOC_ID));
      if (snap.exists()) {
        const raw = snap.data().count;
        setVisitsCount(typeof raw === 'number' && Number.isFinite(raw) ? raw : 0);
      } else {
        setVisitsCount(0);
      }
    } catch (error) {
      setSyncError(formatCloudError(error, 'leer visitas'));
      console.error('Error loading visits:', path, error);
    } finally {
      setVisitsLoading(false);
    }
  }, [isAuthorizedAdmin]);

  const loadCloudOrders = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setOrdersLoading(true);
    try {
      const q = query(
        collection(db, ORDERS_COLLECTION),
        orderBy('createdAt', 'desc'),
        limit(50),
      );
      const snapshot = await getDocs(q);
      const list: CloudOrder[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const createdAtValue =
          data.createdAt instanceof Timestamp
            ? data.createdAt.toDate().toISOString()
            : typeof data.createdAt === 'string'
              ? data.createdAt
              : new Date().toISOString();
        return {
          id: docSnap.id,
          orderCode: typeof data.orderCode === 'string' ? data.orderCode : docSnap.id,
          status:
            data.status === 'validated' || data.status === 'cancelled'
              ? data.status
              : 'pending_validation',
          createdAt: createdAtValue,
          customerName: typeof data.customerName === 'string' ? data.customerName : '',
          customerPhone: typeof data.customerPhone === 'string' ? data.customerPhone : '',
          deliveryMethod: data.deliveryMethod === 'delivery' ? 'delivery' : 'pickup',
          address: typeof data.address === 'string' ? data.address : '',
          paymentReference:
            typeof data.paymentReference === 'string' ? data.paymentReference : '',
          items: Array.isArray(data.items) ? data.items : [],
          subtotalUsd: typeof data.subtotalUsd === 'number' ? data.subtotalUsd : 0,
          deliveryFeeUsd:
            typeof data.deliveryFeeUsd === 'number' ? data.deliveryFeeUsd : 0,
          totalUsd: typeof data.totalUsd === 'number' ? data.totalUsd : 0,
          totalBs: typeof data.totalBs === 'number' ? data.totalBs : 0,
          bcvRate: typeof data.bcvRate === 'number' ? data.bcvRate : config.bcvRate,
        };
      });
      setOrders(list);
    } catch (error) {
      setSyncError(formatCloudError(error, 'cargar pedidos'));
      console.error('Error loading orders:', error);
    } finally {
      setOrdersLoading(false);
    }
  }, [config.bcvRate, isAuthorizedAdmin]);

  // Load admin-only analytics & orders when the authorized admin opens the panel
  useEffect(() => {
    if (showAdmin && isAuthorizedAdmin) {
      void loadVisitsCount();
      void loadCloudOrders();
    }
  }, [showAdmin, isAuthorizedAdmin, loadVisitsCount, loadCloudOrders]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        setAuthError(
          'El navegador bloqueó la ventana emergente. Permite ventanas emergentes e intenta de nuevo.',
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setAuthError('Cerraste la ventana antes de completar el inicio de sesión.');
      } else {
        setAuthError('No se pudo iniciar sesión con Google. Intenta de nuevo.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsAuthorizedAdmin(false);
      setVisitsCount(null);
      setOrders([]);
      setSyncError(null);
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  const handleSaveToCloud = async () => {
    if (!auth.currentUser || !isAuthorizedAdmin) return;
    setIsSaving(true);
    setSyncError(null);
    const path = `${STORE_CONFIG_COLLECTION}/${STORE_CONFIG_DOC_ID}`;
    try {
      const payload = sanitizeStoreConfigPayload(config);
      await setDoc(doc(db, STORE_CONFIG_COLLECTION, STORE_CONFIG_DOC_ID), {
        ...payload,
        updatedAt: serverTimestamp(),
        updatedBy: auth.currentUser.uid,
      });
      const serialized = serializeStoreConfigForDiff(payload);
      setLastSyncedSerialized(serialized);
      setCloudDocExists(true);
      try {
        window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage errors
      }
      setLastSavedAt(
        new Date().toLocaleTimeString('es-VE', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      );
    } catch (error) {
      setSyncError(formatCloudError(error, 'guardar cambios'));
      console.error('Failed saving config:', path, error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!isAuthorizedAdmin) return;
    setSyncError(null);
    try {
      await updateDoc(doc(db, ORDERS_COLLECTION, orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status } : order)),
      );
    } catch (error) {
      setSyncError(formatCloudError(error));
      console.error('Error updating order status:', error);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!isAuthorizedAdmin) return;
    setSyncError(null);
    try {
      await deleteDoc(doc(db, ORDERS_COLLECTION, orderId));
      setOrders((prev) => prev.filter((order) => order.id !== orderId));
    } catch (error) {
      setSyncError(formatCloudError(error));
      console.error('Error deleting order:', error);
    }
  };

  const themeStyle = useMemo(
    () => themeToCssVars(config.theme) as CSSProperties,
    [config.theme],
  );

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const scrollToTopInstant = () => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAddToCart = ({
    cake,
    size,
    extras,
    quantity,
    unitPriceUsd,
  }: {
    cake: CakeItem;
    size: SizeOption;
    extras: ExtraTopping[];
    quantity: number;
    unitPriceUsd: number;
  }) => {
    const key = buildCartItemKey(
      cake.id,
      size.id,
      extras.map((extra) => extra.id),
    );
    setCart((prev) => {
      const existing = prev.find((item) => item.id === key);
      if (existing) {
        return prev.map((item) =>
          item.id === key
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        );
      }
      return [
        ...prev,
        {
          id: key,
          cakeId: cake.id,
          cakeName: cake.name,
          imageUrl: cake.imageUrl,
          sizeId: size.id,
          sizeLabel: size.label,
          sizeMultiplier: size.multiplier,
          basePriceUsd: cake.basePriceUsd,
          extras,
          quantity,
          unitPriceUsd,
        },
      ];
    });
    setView('checkout');
    scrollToTopInstant();
  };

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === itemId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleSubmitOrder = (details: {
    customerName: string;
    customerPhone: string;
    deliveryMethod: DeliveryMethod;
    address: string;
    paymentReference: string;
  }) => {
    const totals = calculateCartTotals(
      cart,
      details.deliveryMethod,
      config.bcvRate,
      config.deliveryFeeUsd,
    );
    const newOrder: OrderRecord = {
      orderCode: generateOrderCode(),
      createdAt: new Date().toISOString(),
      customerName: details.customerName,
      customerPhone: details.customerPhone,
      deliveryMethod: details.deliveryMethod,
      address: details.address,
      items: cart,
      subtotalUsd: totals.subtotalUsd,
      deliveryFeeUsd: totals.deliveryFeeUsd,
      totalUsd: totals.totalUsd,
      totalBs: totals.totalBs,
      bcvRate: config.bcvRate,
      paymentReference: details.paymentReference,
    };

    // Show confirmation immediately for smooth UX, while persisting to Firestore
    setActiveOrder(newOrder);
    setCart([]);
    setView('confirmation');
    scrollToTopInstant();

    const sanitized = sanitizeOrderPayload(newOrder);
    setDoc(doc(db, ORDERS_COLLECTION, sanitized.orderCode), {
      ...sanitized,
      createdAt: serverTimestamp(),
    }).catch((error) => {
      console.error('Failed saving order to Firestore:', error);
    });
  };

  const handleGoCatalog = () => {
    setView('catalog');
    scrollToTopInstant();
  };

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-200"
      style={{
        ...themeStyle,
        backgroundColor: 'var(--dm-page-bg)',
        color: 'var(--dm-text-primary)',
      }}
    >
      <div className="sticky top-0 z-40 w-full shadow-2xs">
        <MarqueeBanner text={config.texts.marqueeText} />
        <Header
          brandName={config.texts.brandName}
          bcvRate={config.bcvRate}
          cartCount={totalCartItems}
          onLogoClick={handleGoCatalog}
          onOpenCart={() => {
            setView('checkout');
            scrollToTopInstant();
          }}
          onOpenAdmin={() => setShowAdmin(true)}
        />
      </div>

      <main className="flex-1 w-full">
        {view === 'catalog' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-12">
            <div>
              <h1
                className="text-[28px] sm:text-[32px] font-bold tracking-tight leading-tight"
                style={{ color: 'var(--dm-text-primary)' }}
              >
                {config.texts.heroTitle}
              </h1>
              <p
                className="mt-1.5 text-[15px] max-w-2xl leading-relaxed"
                style={{ color: 'var(--dm-text-muted)' }}
              >
                {config.texts.heroSubtitle}
              </p>
            </div>

            {config.products.length === 0 ? (
              <div
                className="mt-8 rounded-2xl border p-12 text-center"
                style={{
                  backgroundColor: 'var(--dm-card-bg)',
                  borderColor: 'var(--dm-border)',
                  color: 'var(--dm-text-muted)',
                }}
              >
                No hay productos disponibles todavía. Abre el panel Admin para agregar tortas.
              </div>
            ) : (
              <section
                aria-label="Catálogo de tortas"
                className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {config.products.map((cake) => (
                  <CakeCard
                    key={cake.id}
                    cake={cake}
                    sizes={config.sizes}
                    bcvRate={config.bcvRate}
                    customizeLabel={config.texts.customizeButtonLabel}
                    onCustomize={setSelectedCake}
                  />
                ))}
              </section>
            )}

          </div>
        )}

        {view === 'checkout' && (
          <CheckoutView
            items={cart}
            deliveryMethod={deliveryMethod}
            deliveryFeeUsd={config.deliveryFeeUsd}
            bcvRate={config.bcvRate}
            pagoMovil={config.pagoMovil}
            texts={config.texts}
            onDeliveryMethodChange={setDeliveryMethod}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onBack={handleGoCatalog}
            onSubmitOrder={handleSubmitOrder}
          />
        )}

        {view === 'confirmation' && activeOrder && (
          <OrderConfirmationView
            order={activeOrder}
            texts={config.texts}
            onNewOrder={handleGoCatalog}
          />
        )}
      </main>

      <footer
        className="w-full py-3 mt-auto text-center text-[10px] leading-tight tracking-wide opacity-75"
        style={{ color: 'var(--dm-text-muted)' }}
      >
        Desarrollado por{' '}
        <a
          href={`https://wa.me/${(() => {
            const digits = (config.pagoMovil.phone || '04126012186').replace(/\D/g, '');
            if (!digits) return '584126012186';
            return digits.startsWith('0') ? `58${digits.slice(1)}` : digits;
          })()}?text=${encodeURIComponent('Hola, quiero información para crear un sitio web.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline underline-offset-2 hover:opacity-100 transition-opacity"
          style={{ color: 'var(--dm-text-primary)' }}
        >
          APEXGOLD
        </a>
      </footer>

      {selectedCake && (
        <CustomizeModal
          cake={selectedCake}
          sizes={config.sizes}
          toppings={config.toppings}
          bcvRate={config.bcvRate}
          addToOrderLabel={config.texts.addToOrderButtonLabel}
          onClose={() => setSelectedCake(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      {showAdmin &&
        (isAuthorizedAdmin && user ? (
          <AdminPanel
            config={config}
            adminEmail={user.email ?? 'Administrador'}
            visitsCount={visitsCount}
            visitsLoading={visitsLoading}
            orders={orders}
            ordersLoading={ordersLoading}
            isDirty={isDirty}
            isSaving={isSaving}
            cloudDocExists={cloudDocExists}
            lastSavedAt={lastSavedAt}
            syncError={syncError}
            onChange={setConfig}
            onResetDefaults={() => setConfig(cloneDefaultConfig())}
            onSaveToCloud={handleSaveToCloud}
            onRefreshVisits={() => void loadVisitsCount()}
            onRefreshOrders={() => void loadCloudOrders()}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onSignOut={() => void handleSignOut()}
            onClose={() => setShowAdmin(false)}
          />
        ) : (
          <AdminAuthGate
            authReady={authReady}
            checkingRole={checkingRole}
            user={user}
            authError={authError}
            signingIn={signingIn}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onClose={() => setShowAdmin(false)}
          />
        ))}
    </div>
  );
}

import { useEffect, useState } from 'react';
import {
  CakeSlice,
  Check,
  CloudUpload,
  Cookie,
  Eye,
  Loader2,
  LogOut,
  Megaphone,
  Palette,
  RefreshCw,
  RotateCcw,
  Ruler,
  ShoppingBag,
  Type,
  X,
} from 'lucide-react';
import { StoreConfig } from '../data/catalog';
import { ThemeTab } from './admin/ThemeTab';
import { TextsTab } from './admin/TextsTab';
import { ProductsTab } from './admin/ProductsTab';
import { SizesTab, ToppingsTab } from './admin/OptionsTab';
import { CloudOrder, OrderStatus, OrdersTab } from './admin/OrdersTab';
import { MarqueeTab } from './admin/MarqueeTab';

type AdminTab = 'theme' | 'marquee' | 'texts' | 'products' | 'toppings' | 'sizes' | 'orders';

interface AdminPanelProps {
  config: StoreConfig;
  adminEmail: string;
  visitsCount: number | null;
  visitsLoading: boolean;
  orders: CloudOrder[];
  ordersLoading: boolean;
  isDirty: boolean;
  isSaving: boolean;
  cloudDocExists: boolean;
  lastSavedAt: string | null;
  syncError: string | null;
  onChange: (nextConfig: StoreConfig) => void;
  onResetDefaults: () => void;
  onSaveToCloud: () => Promise<void>;
  onRefreshVisits: () => void;
  onRefreshOrders: () => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
  onSignOut: () => void;
  onClose: () => void;
}

const TABS: { id: AdminTab; label: string; icon: typeof Palette }[] = [
  { id: 'theme', label: 'Colores', icon: Palette },
  { id: 'marquee', label: 'Barra móvil', icon: Megaphone },
  { id: 'texts', label: 'Textos', icon: Type },
  { id: 'products', label: 'Productos', icon: CakeSlice },
  { id: 'toppings', label: 'Toppings', icon: Cookie },
  { id: 'sizes', label: 'Medidas', icon: Ruler },
  { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
];

export function AdminPanel({
  config,
  adminEmail,
  visitsCount,
  visitsLoading,
  orders,
  ordersLoading,
  isDirty,
  isSaving,
  cloudDocExists,
  lastSavedAt,
  syncError,
  onChange,
  onResetDefaults,
  onSaveToCloud,
  onRefreshVisits,
  onRefreshOrders,
  onUpdateOrderStatus,
  onDeleteOrder,
  onSignOut,
  onClose,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('theme');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    onResetDefaults();
    setConfirmReset(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-panel-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[780px] max-h-[90vh] bg-white text-stone-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="admin-panel-title"
              className="text-lg font-bold text-stone-900 leading-tight truncate"
            >
              Panel administrador
            </h2>
            <p className="text-xs text-stone-500 truncate">
              {adminEmail}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-200 text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-50 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Salir</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel administrador"
              className="w-8 h-8 rounded-full border border-stone-200 text-stone-500 hover:text-stone-900 hover:bg-stone-50 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Visitor Counter & Orders Summary Strip */}
        <div className="px-5 sm:px-6 py-3 border-b border-stone-100 bg-stone-50/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white border border-stone-200/90 shadow-2xs">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Eye className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-stone-500 leading-none">
                  Visitas al sitio
                </p>
                <p className="mt-1 text-base font-bold text-stone-900 tabular-nums leading-none">
                  {visitsLoading && visitsCount === null
                    ? '...'
                    : (visitsCount ?? 0).toLocaleString('es-VE')}
                </p>
              </div>
              <button
                type="button"
                onClick={onRefreshVisits}
                disabled={visitsLoading}
                aria-label="Actualizar contador de visitas"
                className="ml-1 p-1.5 rounded-full text-stone-400 hover:text-stone-800 hover:bg-stone-100 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${visitsLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white border border-stone-200/90 hover:border-stone-300 shadow-2xs cursor-pointer transition-colors text-left"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-stone-500 leading-none">
                  Pedidos
                </p>
                <p className="mt-1 text-base font-bold text-stone-900 tabular-nums leading-none">
                  {orders.length}
                </p>
              </div>
            </button>
          </div>

          <div className="text-right">
            {syncError ? (
              <p className="text-xs font-medium text-red-600 max-w-[240px]">
                {syncError}
              </p>
            ) : isDirty || !cloudDocExists ? (
              <p className="text-xs font-semibold text-amber-700">
                {cloudDocExists
                  ? 'Cambios sin guardar en la nube'
                  : 'Pendiente de publicar en la nube'}
              </p>
            ) : lastSavedAt ? (
              <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sincronizado ({lastSavedAt})</span>
              </p>
            ) : (
              <p className="text-xs text-stone-500">Conectado a Firebase</p>
            )}
          </div>
        </div>

        <nav
          aria-label="Secciones del panel administrador"
          className="px-4 sm:px-6 py-2.5 border-b border-stone-100 bg-white flex items-center gap-1.5 overflow-x-auto shrink-0"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.id === 'orders' && orders.length > 0 && (
                  <span
                    className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {orders.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {activeTab === 'theme' && (
            <ThemeTab
              theme={config.theme}
              onChange={(theme) => onChange({ ...config, theme })}
            />
          )}
          {activeTab === 'marquee' && (
            <MarqueeTab
              marqueeText={config.texts.marqueeText}
              theme={config.theme}
              onMarqueeTextChange={(marqueeText) =>
                onChange({ ...config, texts: { ...config.texts, marqueeText } })
              }
              onThemeChange={(theme) => onChange({ ...config, theme })}
            />
          )}
          {activeTab === 'texts' && (
            <TextsTab
              texts={config.texts}
              bcvRate={config.bcvRate}
              deliveryFeeUsd={config.deliveryFeeUsd}
              pagoMovil={config.pagoMovil}
              onTextsChange={(texts) => onChange({ ...config, texts })}
              onBcvRateChange={(bcvRate) => onChange({ ...config, bcvRate })}
              onDeliveryFeeChange={(deliveryFeeUsd) =>
                onChange({ ...config, deliveryFeeUsd })
              }
              onPagoMovilChange={(pagoMovil) => onChange({ ...config, pagoMovil })}
            />
          )}
          {activeTab === 'products' && (
            <ProductsTab
              products={config.products}
              sizes={config.sizes}
              onChange={(products) => onChange({ ...config, products })}
            />
          )}
          {activeTab === 'toppings' && (
            <ToppingsTab
              toppings={config.toppings}
              onChange={(toppings) => onChange({ ...config, toppings })}
            />
          )}
          {activeTab === 'sizes' && (
            <SizesTab
              sizes={config.sizes}
              onChange={(sizes) => onChange({ ...config, sizes })}
            />
          )}
          {activeTab === 'orders' && (
            <OrdersTab
              orders={orders}
              loading={ordersLoading}
              onRefresh={onRefreshOrders}
              onUpdateStatus={onUpdateOrderStatus}
              onDeleteOrder={onDeleteOrder}
            />
          )}
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-stone-200 bg-stone-50/70 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              confirmReset
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'border border-stone-200 bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{confirmReset ? 'Confirmar restablecer' : 'Restablecer'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Ver tienda
            </button>

            <button
              type="button"
              onClick={() => void onSaveToCloud()}
              disabled={isSaving || (!isDirty && cloudDocExists)}
              className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-55 ${
                isDirty || !cloudDocExists
                  ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                  : 'bg-stone-900 hover:bg-stone-800 text-white'
              }`}
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {isSaving
                  ? 'Guardando...'
                  : cloudDocExists
                    ? 'Guardar en la nube'
                    : 'Publicar en la nube'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

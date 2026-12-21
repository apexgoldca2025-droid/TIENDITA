import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Minus,
  Plus,
  Receipt,
  ShoppingBag,
  Smartphone,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  CartItem,
  DeliveryMethod,
  PagoMovilInfo,
  StoreTexts,
} from '../data/catalog';
import {
  buildPagoMovilCopyText,
  calculateCartTotals,
  convertUsdToBs,
  formatBs,
  formatUsd,
  sanitizeReferenceDigits,
  validateCheckoutForm,
  validateReferenceDigits,
} from '../utils/pricing';

interface CheckoutViewProps {
  items: CartItem[];
  deliveryMethod: DeliveryMethod;
  deliveryFeeUsd: number;
  bcvRate: number;
  pagoMovil: PagoMovilInfo;
  texts: StoreTexts;
  onDeliveryMethodChange: (method: DeliveryMethod) => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onBack: () => void;
  onSubmitOrder: (details: {
    customerName: string;
    customerPhone: string;
    deliveryMethod: DeliveryMethod;
    address: string;
    paymentReference: string;
  }) => void;
}

export function CheckoutView({
  items,
  deliveryMethod,
  deliveryFeeUsd,
  bcvRate,
  pagoMovil,
  texts,
  onDeliveryMethodChange,
  onUpdateQuantity,
  onRemoveItem,
  onBack,
  onSubmitOrder,
}: CheckoutViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showReferenceModal, setShowReferenceModal] = useState(false);
  const [referenceDigits, setReferenceDigits] = useState('');
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const referenceInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!showReferenceModal) return;
    referenceInputRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowReferenceModal(false);
        setReferenceError(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showReferenceModal]);

  const totals = calculateCartTotals(
    items,
    deliveryMethod,
    bcvRate,
    deliveryFeeUsd,
  );

  const handleCopyPagoMovil = async () => {
    const text = buildPagoMovilCopyText(pagoMovil, totals.totalBs);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (items.length === 0) {
      setError('Agrega al menos una torta para continuar.');
      return;
    }
    const validationError = validateCheckoutForm({
      customerName,
      customerPhone,
      deliveryMethod,
      address,
    });
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    setReferenceError(null);
    setShowReferenceModal(true);
  };

  const handleSubmitReference = (event: FormEvent) => {
    event.preventDefault();
    const refValidationError = validateReferenceDigits(referenceDigits);
    if (refValidationError) {
      setReferenceError(refValidationError);
      referenceInputRef.current?.focus();
      return;
    }
    setReferenceError(null);
    setShowReferenceModal(false);
    onSubmitOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryMethod,
      address: deliveryMethod === 'delivery' ? address.trim() : '',
      paymentReference: sanitizeReferenceDigits(referenceDigits),
    });
  };

  return (
    <section className="min-h-[calc(100vh-110px)] flex flex-col justify-center max-w-[560px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium hover:opacity-80 transition-opacity cursor-pointer"
          style={{ color: 'var(--dm-text-muted)' }}
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver al catálogo</span>
        </button>

        {totals.itemCount > 0 && (
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums"
            style={{
              backgroundColor: 'var(--dm-primary-soft)',
              color: 'var(--dm-primary)',
            }}
          >
            {totals.itemCount} art.
          </span>
        )}
      </div>

      <h1
        className="mt-3 text-[26px] font-bold tracking-tight"
        style={{ color: 'var(--dm-text-primary)' }}
      >
        {texts.checkoutTitle}
      </h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--dm-text-muted)' }}>
        {texts.checkoutSubtitle}
      </p>

      {/* Ordered Summary Card */}
      <div
        className="mt-5 rounded-2xl border p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
        style={{
          backgroundColor: 'var(--dm-card-bg)',
          borderColor: 'var(--dm-border)',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="inline-flex items-center gap-2">
            <ShoppingBag
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--dm-primary)' }}
              aria-hidden="true"
            />
            <h2
              className="text-sm font-bold"
              style={{ color: 'var(--dm-text-primary)' }}
            >
              {texts.cartTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-semibold hover:opacity-80 cursor-pointer"
            style={{ color: 'var(--dm-primary)' }}
          >
            + Agregar otra
          </button>
        </div>

        {items.length === 0 ? (
          <p
            className="text-sm text-center py-4"
            style={{ color: 'var(--dm-text-muted)' }}
          >
            {texts.cartEmptyText}
          </p>
        ) : (
          <ul
            className="divide-y"
            style={{ borderColor: 'var(--dm-border)' }}
          >
            {items.map((item) => {
              const lineUsd = item.unitPriceUsd * item.quantity;
              const lineBs = convertUsdToBs(lineUsd, bcvRate);
              return (
                <li
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                  style={{ borderColor: 'var(--dm-border)' }}
                >
                  <div className="min-w-0">
                    <div
                      className="text-sm leading-snug"
                      style={{ color: 'var(--dm-text-primary)' }}
                    >
                      <span className="font-bold">{item.quantity}×</span>{' '}
                      <span className="font-semibold">{item.cakeName}</span>{' '}
                      <span
                        className="font-normal"
                        style={{ color: 'var(--dm-text-muted)' }}
                      >
                        ({item.sizeLabel})
                      </span>
                    </div>
                    {item.extras.length > 0 && (
                      <div
                        className="mt-0.5 text-xs"
                        style={{ color: 'var(--dm-text-muted)' }}
                      >
                        + {item.extras.map((extra) => extra.name).join(', ')}
                      </div>
                    )}
                    <div
                      className="mt-1 text-xs font-semibold tabular-nums"
                      style={{ color: 'var(--dm-primary)' }}
                    >
                      {formatUsd(lineUsd)} · {formatBs(lineBs)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      aria-label={`Disminuir cantidad de ${item.cakeName}`}
                      className="w-7 h-7 rounded-full border flex items-center justify-center hover:bg-black/5 cursor-pointer transition-colors"
                      style={{
                        borderColor: 'var(--dm-border)',
                        color: 'var(--dm-text-primary)',
                      }}
                    >
                      <Minus className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      aria-label={`Aumentar cantidad de ${item.cakeName}`}
                      className="w-7 h-7 rounded-full border flex items-center justify-center hover:bg-black/5 cursor-pointer transition-colors"
                      style={{
                        borderColor: 'var(--dm-border)',
                        color: 'var(--dm-text-primary)',
                      }}
                    >
                      <Plus className="w-3 h-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Eliminar ${item.cakeName}`}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Pago Móvil Details Card */}
      <div
        className="mt-4 rounded-2xl border p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
        style={{
          backgroundColor: 'var(--dm-card-bg)',
          borderColor: 'var(--dm-border)',
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div
            className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase"
            style={{ color: 'var(--dm-badge-text)' }}
          >
            <Smartphone className="w-4 h-4" aria-hidden="true" />
            <span>Pago móvil</span>
          </div>

          <button
            type="button"
            onClick={handleCopyPagoMovil}
            aria-label="Copiar datos de pago móvil"
            title="Copiar datos de pago móvil"
            className="w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-colors shrink-0 hover:bg-black/5"
            style={{
              borderColor: 'var(--dm-border)',
              color: copied ? 'var(--dm-badge-text)' : 'var(--dm-text-muted)',
            }}
          >
            {copied ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex items-baseline gap-4">
            <dt className="w-24 shrink-0 opacity-75" style={{ color: 'var(--dm-text-muted)' }}>
              Banco
            </dt>
            <dd className="font-medium" style={{ color: 'var(--dm-text-primary)' }}>
              {pagoMovil.bank}
            </dd>
          </div>
          <div className="flex items-baseline gap-4">
            <dt className="w-24 shrink-0 opacity-75" style={{ color: 'var(--dm-text-muted)' }}>
              Teléfono
            </dt>
            <dd className="font-medium tabular-nums" style={{ color: 'var(--dm-text-primary)' }}>
              {pagoMovil.phone}
            </dd>
          </div>
          <div className="flex items-baseline gap-4">
            <dt className="w-24 shrink-0 opacity-75" style={{ color: 'var(--dm-text-muted)' }}>
              Cédula/RIF
            </dt>
            <dd className="font-medium tabular-nums" style={{ color: 'var(--dm-text-primary)' }}>
              {pagoMovil.documentId}
            </dd>
          </div>
          <div className="flex items-baseline gap-4">
            <dt className="w-24 shrink-0 opacity-75" style={{ color: 'var(--dm-text-muted)' }}>
              Monto
            </dt>
            <dd className="font-bold tabular-nums" style={{ color: 'var(--dm-primary)' }}>
              {formatBs(totals.totalBs)}
            </dd>
          </div>
          <div className="flex items-baseline gap-4">
            <dt className="w-24 shrink-0 opacity-75" style={{ color: 'var(--dm-text-muted)' }}>
              Equivalente
            </dt>
            <dd className="tabular-nums" style={{ color: 'var(--dm-text-muted)' }}>
              {formatUsd(totals.totalUsd)} · tasa BCV {bcvRate.toFixed(2)}
            </dd>
          </div>
        </dl>

        <p
          className="mt-4 text-xs leading-relaxed opacity-80"
          style={{ color: 'var(--dm-text-muted)' }}
        >
          {copied
            ? 'Datos de pago móvil copiados al portapapeles.'
            : 'Al tocar el botón se copian el banco, el teléfono, la cédula y el monto en bolívares, listos para pegar en tu app bancaria.'}
        </p>
      </div>

      {/* Customer Details Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-4 rounded-2xl border p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4"
        style={{
          backgroundColor: 'var(--dm-card-bg)',
          borderColor: 'var(--dm-border)',
        }}
      >
        <div>
          <label
            htmlFor="customer-name"
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--dm-text-primary)' }}
          >
            Nombre y apellido
          </label>
          <input
            id="customer-name"
            type="text"
            value={customerName}
            onChange={(event) => {
              setCustomerName(event.target.value);
              if (error) setError(null);
            }}
            placeholder="Ej.: María Pérez"
            className="w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 transition-colors"
            style={{ borderColor: 'var(--dm-border)' }}
          />
        </div>

        <div>
          <label
            htmlFor="customer-phone"
            className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--dm-text-primary)' }}
          >
            Teléfono (WhatsApp)
          </label>
          <input
            id="customer-phone"
            type="tel"
            value={customerPhone}
            onChange={(event) => {
              setCustomerPhone(event.target.value);
              if (error) setError(null);
            }}
            placeholder="Ej.: 0414-1234567"
            className="w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 transition-colors"
            style={{ borderColor: 'var(--dm-border)' }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              onDeliveryMethodChange('delivery');
              if (error) setError(null);
            }}
            aria-pressed={deliveryMethod === 'delivery'}
            className="inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer"
            style={{
              borderColor:
                deliveryMethod === 'delivery'
                  ? 'var(--dm-primary)'
                  : 'var(--dm-border)',
              backgroundColor:
                deliveryMethod === 'delivery'
                  ? 'var(--dm-primary-soft)'
                  : 'var(--dm-card-bg)',
              color:
                deliveryMethod === 'delivery'
                  ? 'var(--dm-primary)'
                  : 'var(--dm-text-muted)',
            }}
          >
            <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">
              Delivery (+{formatUsd(deliveryFeeUsd)})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onDeliveryMethodChange('pickup');
              if (error) setError(null);
            }}
            aria-pressed={deliveryMethod === 'pickup'}
            className="inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer"
            style={{
              borderColor:
                deliveryMethod === 'pickup'
                  ? 'var(--dm-primary)'
                  : 'var(--dm-border)',
              backgroundColor:
                deliveryMethod === 'pickup'
                  ? 'var(--dm-primary-soft)'
                  : 'var(--dm-card-bg)',
              color:
                deliveryMethod === 'pickup'
                  ? 'var(--dm-primary)'
                  : 'var(--dm-text-muted)',
            }}
          >
            <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Retiro</span>
          </button>
        </div>

        {deliveryMethod === 'delivery' && (
          <div>
            <label
              htmlFor="delivery-address"
              className="block text-sm font-medium mb-1.5"
              style={{ color: 'var(--dm-text-primary)' }}
            >
              Dirección de entrega
            </label>
            <input
              id="delivery-address"
              type="text"
              value={address}
              onChange={(event) => {
                setAddress(event.target.value);
                if (error) setError(null);
              }}
              placeholder="Calle, número, referencias"
              className="w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 transition-colors"
              style={{ borderColor: 'var(--dm-border)' }}
            />
          </div>
        )}

        <div
          className="pt-3 border-t space-y-1"
          style={{ borderColor: 'var(--dm-border)' }}
        >
          <div className="flex items-baseline justify-between">
            <span
              className="text-base font-bold"
              style={{ color: 'var(--dm-text-primary)' }}
            >
              Total a pagar
            </span>
            <span
              className="text-lg font-bold tabular-nums"
              style={{ color: 'var(--dm-primary)' }}
            >
              {formatBs(totals.totalBs)}
            </span>
          </div>
          <div
            className="flex items-baseline justify-between text-xs"
            style={{ color: 'var(--dm-text-muted)' }}
          >
            <span>Equivale a</span>
            <span className="tabular-nums font-medium">
              {formatUsd(totals.totalUsd)}
            </span>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border border-red-200/80 px-3.5 py-2.5 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full py-3.5 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80 cursor-pointer"
          style={{
            backgroundColor: 'var(--dm-secondary-btn-bg)',
            color: 'var(--dm-secondary-btn-text)',
          }}
        >
          {texts.paidButtonLabel}
        </button>
      </form>

      {showReferenceModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-[2px]"
          onClick={() => {
            setShowReferenceModal(false);
            setReferenceError(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reference-modal-title"
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-[390px] rounded-3xl shadow-2xl p-6"
            style={{ backgroundColor: 'var(--dm-card-bg)' }}
          >
            <button
              type="button"
              onClick={() => {
                setShowReferenceModal(false);
                setReferenceError(null);
              }}
              aria-label="Cerrar"
              className="absolute top-4 right-4 w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-colors hover:bg-black/5"
              style={{
                borderColor: 'var(--dm-border)',
                color: 'var(--dm-text-muted)',
              }}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--dm-primary-soft)',
                color: 'var(--dm-primary)',
              }}
            >
              <Receipt className="w-5 h-5" aria-hidden="true" />
            </div>

            <h2
              id="reference-modal-title"
              className="mt-4 text-xl font-bold leading-tight"
              style={{ color: 'var(--dm-text-primary)' }}
            >
              {texts.referenceModalTitle}
            </h2>
            <p
              className="mt-1.5 text-sm leading-relaxed"
              style={{ color: 'var(--dm-text-muted)' }}
            >
              {texts.referenceModalSubtitle}{' '}
              <span
                className="font-semibold tabular-nums"
                style={{ color: 'var(--dm-primary)' }}
              >
                {formatBs(totals.totalBs)}
              </span>
            </p>

            <form
              onSubmit={handleSubmitReference}
              noValidate
              className="mt-5 space-y-4"
            >
              <div>
                <label
                  htmlFor="reference-last-four"
                  className="block text-sm font-medium mb-1.5"
                  style={{ color: 'var(--dm-text-primary)' }}
                >
                  4 últimos dígitos
                </label>
                <input
                  ref={referenceInputRef}
                  id="reference-last-four"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={4}
                  value={referenceDigits}
                  onChange={(event) => {
                    setReferenceDigits(
                      sanitizeReferenceDigits(event.target.value),
                    );
                    if (referenceError) setReferenceError(null);
                  }}
                  placeholder="0000"
                  className="w-full rounded-xl border bg-white px-4 py-3 text-center text-2xl font-bold tracking-[0.45em] text-stone-900 placeholder:text-stone-300 tabular-nums focus:outline-none focus:ring-2 transition-colors"
                  style={{ borderColor: 'var(--dm-primary)' }}
                />
              </div>

              {referenceError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200/80 px-3.5 py-2.5 text-sm font-medium text-red-700"
                >
                  {referenceError}
                </div>
              )}

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowReferenceModal(false);
                    setReferenceError(null);
                  }}
                  className="flex-1 py-3 rounded-full border text-sm font-semibold transition-colors cursor-pointer hover:bg-black/5"
                  style={{
                    borderColor: 'var(--dm-border)',
                    color: 'var(--dm-text-primary)',
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full text-white text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer"
                  style={{ backgroundColor: 'var(--dm-primary)' }}
                >
                  Enviar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

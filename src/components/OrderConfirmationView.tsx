import { Clock, MessageCircle, Store, Truck } from 'lucide-react';
import { OrderRecord, StoreTexts } from '../data/catalog';
import { convertUsdToBs, formatBs, formatUsd } from '../utils/pricing';

interface OrderConfirmationViewProps {
  order: OrderRecord;
  texts: StoreTexts;
  onNewOrder: () => void;
}

export function OrderConfirmationView({
  order,
  texts,
  onNewOrder,
}: OrderConfirmationViewProps) {
  return (
    <section className="min-h-[calc(100vh-110px)] flex flex-col justify-center max-w-[540px] mx-auto px-4 sm:px-6 py-8">
      <div
        className="rounded-2xl border p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-center"
        style={{
          backgroundColor: 'var(--dm-card-bg)',
          borderColor: 'var(--dm-border)',
        }}
      >
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center mx-auto"
          style={{
            backgroundColor: 'var(--dm-primary-soft)',
            color: 'var(--dm-primary)',
          }}
        >
          <Clock className="w-6 h-6" aria-hidden="true" />
        </div>

        <h1
          className="mt-4 text-2xl font-bold tracking-tight"
          style={{ color: 'var(--dm-text-primary)' }}
        >
          {texts.validatingTitle}
        </h1>
        <p
          className="mt-2 text-[15px] font-medium inline-flex items-center justify-center gap-1.5"
          style={{ color: 'var(--dm-badge-text)' }}
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{texts.validatingMessage}</span>
        </p>
        <p
          className="mt-2 text-xs tabular-nums"
          style={{ color: 'var(--dm-text-muted)' }}
        >
          Pedido{' '}
          <span
            className="font-semibold"
            style={{ color: 'var(--dm-text-primary)' }}
          >
            {order.orderCode}
          </span>
          {order.paymentReference && (
            <>
              {' '}· Referencia terminada en{' '}
              <span
                className="font-semibold"
                style={{ color: 'var(--dm-text-primary)' }}
              >
                {order.paymentReference}
              </span>
            </>
          )}
        </p>

        <div
          className="mt-6 text-left rounded-xl border p-4 space-y-2 text-sm"
          style={{
            backgroundColor: 'var(--dm-page-bg)',
            borderColor: 'var(--dm-border)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span style={{ color: 'var(--dm-text-muted)' }}>Cliente</span>
            <span
              className="font-medium"
              style={{ color: 'var(--dm-text-primary)' }}
            >
              {order.customerName}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span style={{ color: 'var(--dm-text-muted)' }}>WhatsApp</span>
            <span
              className="font-medium tabular-nums"
              style={{ color: 'var(--dm-text-primary)' }}
            >
              {order.customerPhone}
            </span>
          </div>
          {order.paymentReference && (
            <div className="flex items-center justify-between gap-3">
              <span style={{ color: 'var(--dm-text-muted)' }}>Referencia</span>
              <span
                className="font-semibold tabular-nums"
                style={{ color: 'var(--dm-primary)' }}
              >
                •••• {order.paymentReference}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <span style={{ color: 'var(--dm-text-muted)' }}>Entrega</span>
            <span
              className="inline-flex items-center gap-1.5 font-medium"
              style={{ color: 'var(--dm-text-primary)' }}
            >
              {order.deliveryMethod === 'delivery' ? (
                <>
                  <Truck
                    className="w-3.5 h-3.5"
                    style={{ color: 'var(--dm-primary)' }}
                    aria-hidden="true"
                  />
                  <span>Delivery</span>
                </>
              ) : (
                <>
                  <Store
                    className="w-3.5 h-3.5"
                    style={{ color: 'var(--dm-primary)' }}
                    aria-hidden="true"
                  />
                  <span>Retiro en tienda</span>
                </>
              )}
            </span>
          </div>
          {order.deliveryMethod === 'delivery' && order.address && (
            <div className="flex items-start justify-between gap-3">
              <span
                className="shrink-0"
                style={{ color: 'var(--dm-text-muted)' }}
              >
                Dirección
              </span>
              <span
                className="font-medium text-right"
                style={{ color: 'var(--dm-text-primary)' }}
              >
                {order.address}
              </span>
            </div>
          )}
        </div>

        <ul
          className="mt-5 text-left divide-y text-sm"
          style={{ borderColor: 'var(--dm-border)' }}
        >
          {order.items.map((item) => {
            const lineUsd = item.unitPriceUsd * item.quantity;
            const lineBs = convertUsdToBs(lineUsd, order.bcvRate);
            return (
              <li
                key={item.id}
                className="py-2.5 flex items-start justify-between gap-3"
                style={{ borderColor: 'var(--dm-border)' }}
              >
                <div>
                  <div
                    className="font-medium"
                    style={{ color: 'var(--dm-text-primary)' }}
                  >
                    {item.quantity}× {item.cakeName} ({item.sizeLabel})
                  </div>
                  {item.extras.length > 0 && (
                    <div
                      className="text-xs"
                      style={{ color: 'var(--dm-text-muted)' }}
                    >
                      + {item.extras.map((extra) => extra.name).join(', ')}
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div
                    className="font-semibold tabular-nums"
                    style={{ color: 'var(--dm-text-primary)' }}
                  >
                    {formatUsd(lineUsd)}
                  </div>
                  <div
                    className="text-[11px] tabular-nums opacity-75"
                    style={{ color: 'var(--dm-text-muted)' }}
                  >
                    {formatBs(lineBs)}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {order.deliveryFeeUsd > 0 && (
          <div
            className="py-2 flex items-center justify-between text-sm border-t"
            style={{
              borderColor: 'var(--dm-border)',
              color: 'var(--dm-text-muted)',
            }}
          >
            <span>Delivery</span>
            <span
              className="tabular-nums font-medium"
              style={{ color: 'var(--dm-text-primary)' }}
            >
              {formatUsd(order.deliveryFeeUsd)}
            </span>
          </div>
        )}

        <div
          className="mt-2 pt-3 border-t flex items-baseline justify-between text-left"
          style={{ borderColor: 'var(--dm-border)' }}
        >
          <span
            className="font-bold"
            style={{ color: 'var(--dm-text-primary)' }}
          >
            Total enviado
          </span>
          <div className="text-right">
            <div
              className="text-lg font-bold tabular-nums"
              style={{ color: 'var(--dm-primary)' }}
            >
              {formatBs(order.totalBs)}
            </div>
            <div
              className="text-xs tabular-nums opacity-75"
              style={{ color: 'var(--dm-text-muted)' }}
            >
              {formatUsd(order.totalUsd)} · tasa BCV {order.bcvRate.toFixed(2)}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onNewOrder}
          className="mt-6 w-full py-3 rounded-full text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer"
          style={{
            backgroundColor: 'var(--dm-secondary-btn-bg)',
            color: 'var(--dm-secondary-btn-text)',
          }}
        >
          Hacer otro pedido
        </button>
      </div>
    </section>
  );
}

import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { OrderRecord } from '../../data/catalog';
import { formatBs, formatUsd } from '../../utils/pricing';

export type OrderStatus = 'pending_validation' | 'validated' | 'cancelled';

export interface CloudOrder extends OrderRecord {
  id: string;
  status: OrderStatus;
}

interface OrdersTabProps {
  orders: CloudOrder[];
  loading: boolean;
  onRefresh: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
}

function getWhatsAppUrl(
  phone: string,
  orderCode: string,
  status: OrderStatus,
): string {
  const digits = phone.replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `58${digits.slice(1)}` : digits;
  const paymentLine =
    status === 'validated'
      ? 'Ya se validó tu pago.'
      : 'Estamos validando tu pago.';
  const text = encodeURIComponent(
    `Hola, recibimos tu pedido ${orderCode} en Dulce Momento. ${paymentLine}`,
  );
  return `https://wa.me/${intl}?text=${text}`;
}

export function OrdersTab({
  orders,
  loading,
  onRefresh,
  onUpdateStatus,
  onDeleteOrder,
}: OrdersTabProps) {
  const statusMeta: Record<
    OrderStatus,
    { label: string; badgeClass: string; icon: typeof Clock }
  > = {
    pending_validation: {
      label: 'Validando pago',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Clock,
    },
    validated: {
      label: 'Validado',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
    },
    cancelled: {
      label: 'Cancelado',
      badgeClass: 'bg-stone-100 text-stone-600 border-stone-200',
      icon: XCircle,
    },
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-stone-900">Pedidos en la nube</h3>
          <p className="text-xs text-stone-500">
            Solo tú como administrador puedes ver los datos de contacto y referencias.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer disabled:opacity-60 transition-colors shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Actualizar</span>
        </button>
      </div>

      {loading && orders.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-10 text-center text-sm text-stone-500 flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-stone-400" aria-hidden="true" />
          <span>Cargando pedidos desde Firebase...</span>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-10 text-center text-sm text-stone-500">
          Todavía no hay pedidos registrados en la nube.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const meta = statusMeta[order.status] ?? statusMeta.pending_validation;
            const StatusIcon = meta.icon;
            const dateLabel = order.createdAt
              ? new Date(order.createdAt).toLocaleString('es-VE', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '';

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-stone-900 tabular-nums">
                        {order.orderCode}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${meta.badgeClass}`}
                      >
                        <StatusIcon className="w-3 h-3" aria-hidden="true" />
                        {meta.label}
                      </span>
                      {order.paymentReference && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-stone-900 text-white text-[11px] font-semibold tabular-nums">
                          Ref: ****{order.paymentReference}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {order.customerName} · {order.customerPhone}
                      {dateLabel ? ` · ${dateLabel}` : ''}
                    </p>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="text-sm font-bold text-stone-900">
                      {formatBs(order.totalBs)}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {formatUsd(order.totalUsd)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-stone-50 px-3 py-2 text-xs text-stone-700 space-y-1">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-2">
                      <span>
                        {item.quantity}x {item.cakeName} ({item.sizeLabel})
                        {item.extras.length > 0
                          ? ` + ${item.extras.map((e) => e.name).join(', ')}`
                          : ''}
                      </span>
                      <span className="font-semibold tabular-nums shrink-0">
                        {formatUsd(item.unitPriceUsd * item.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="pt-1 border-t border-stone-200/80 text-[11px] text-stone-500">
                    {order.deliveryMethod === 'delivery'
                      ? `Delivery: ${order.address || 'Sin dirección'}`
                      : 'Retiro en tienda'}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {order.status !== 'validated' && (
                      <button
                        type="button"
                        onClick={() => void onUpdateStatus(order.id, 'validated')}
                        className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Marcar validado
                      </button>
                    )}
                    {order.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => void onUpdateStatus(order.id, 'cancelled')}
                        className="px-3 py-1.5 rounded-full border border-stone-200 hover:bg-stone-100 text-stone-700 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Cancelar
                      </button>
                    )}
                    {order.status !== 'pending_validation' && (
                      <button
                        type="button"
                        onClick={() =>
                          void onUpdateStatus(order.id, 'pending_validation')
                        }
                        className="px-3 py-1.5 rounded-full border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Reabrir
                      </button>
                    )}
                    <a
                      href={getWhatsAppUrl(
                        order.customerPhone,
                        order.orderCode,
                        order.status,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors"
                    >
                      <span>WhatsApp</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => void onDeleteOrder(order.id)}
                    aria-label={`Eliminar pedido ${order.orderCode}`}
                    className="p-1.5 rounded-full text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

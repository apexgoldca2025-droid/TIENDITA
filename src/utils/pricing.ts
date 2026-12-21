import {
  CartItem,
  DELIVERY_FEE_USD,
  DeliveryMethod,
  ExtraTopping,
} from '../data/catalog';

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateSizePriceUsd(basePriceUsd: number, multiplier: number): number {
  return roundToTwo(basePriceUsd * multiplier);
}

export function calculateItemUnitPriceUsd(
  basePriceUsd: number,
  sizeMultiplier: number,
  extras: Pick<ExtraTopping, 'priceUsd'>[],
): number {
  const sizePrice = calculateSizePriceUsd(basePriceUsd, sizeMultiplier);
  const extrasTotal = extras.reduce((sum, extra) => sum + extra.priceUsd, 0);
  return roundToTwo(sizePrice + extrasTotal);
}

export function calculateItemTotalUsd(unitPriceUsd: number, quantity: number): number {
  return roundToTwo(unitPriceUsd * Math.max(0, quantity));
}

export function convertUsdToBs(amountUsd: number, bcvRate: number): number {
  return roundToTwo(amountUsd * bcvRate);
}

export function formatUsd(amountUsd: number): string {
  return `$${roundToTwo(amountUsd).toFixed(2)}`;
}

export function formatBs(amountBs: number): string {
  const rounded = roundToTwo(amountBs);
  const [integerPart, decimalPart] = rounded.toFixed(2).split('.');
  const withDots = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Bs. ${withDots},${decimalPart}`;
}

export interface CartTotals {
  itemCount: number;
  subtotalUsd: number;
  deliveryFeeUsd: number;
  totalUsd: number;
  totalBs: number;
}

export function calculateCartTotals(
  items: Pick<CartItem, 'unitPriceUsd' | 'quantity'>[],
  deliveryMethod: DeliveryMethod,
  bcvRate: number,
  deliveryFeeConfigUsd: number = DELIVERY_FEE_USD,
): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalUsd = roundToTwo(
    items.reduce((sum, item) => sum + item.unitPriceUsd * item.quantity, 0),
  );
  const deliveryFeeUsd =
    itemCount > 0 && deliveryMethod === 'delivery'
      ? roundToTwo(Math.max(0, deliveryFeeConfigUsd))
      : 0;
  const totalUsd = roundToTwo(subtotalUsd + deliveryFeeUsd);
  const totalBs = convertUsdToBs(totalUsd, bcvRate);

  return {
    itemCount,
    subtotalUsd,
    deliveryFeeUsd,
    totalUsd,
    totalBs,
  };
}

export function buildCartItemKey(
  cakeId: string,
  sizeId: string,
  extraIds: string[],
): string {
  const sortedExtras = [...extraIds].sort().join(',');
  return `${cakeId}__${sizeId}__${sortedExtras}`;
}

export function buildPagoMovilCopyText(
  info: { bank: string; phone: string; documentId: string },
  totalBs: number,
): string {
  const plainAmount = roundToTwo(totalBs).toFixed(2).replace('.', ',');
  return [
    `Banco: ${info.bank}`,
    `Teléfono: ${info.phone}`,
    `Cédula/RIF: ${info.documentId}`,
    `Monto: ${plainAmount}`,
  ].join('\n');
}

export interface CheckoutFormValues {
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  address: string;
}

export function validateCheckoutForm(values: CheckoutFormValues): string | null {
  if (!values.customerName.trim()) {
    return 'Escribe tu nombre y apellido.';
  }
  if (values.customerName.trim().length < 3) {
    return 'El nombre debe tener al menos 3 caracteres.';
  }
  const phoneDigits = values.customerPhone.replace(/\D/g, '');
  if (!phoneDigits) {
    return 'Escribe tu número de teléfono.';
  }
  if (phoneDigits.length < 7) {
    return 'Escribe un número de teléfono válido.';
  }
  if (values.deliveryMethod === 'delivery' && !values.address.trim()) {
    return 'Escribe la dirección de entrega.';
  }
  return null;
}

export function sanitizeReferenceDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, 4);
}

export function validateReferenceDigits(value: string): string | null {
  const digits = sanitizeReferenceDigits(value);
  if (!digits) {
    return 'Ingresa los 4 últimos dígitos de referencia.';
  }
  if (digits.length !== 4) {
    return 'Debes ingresar exactamente 4 dígitos numéricos.';
  }
  return null;
}

export function generateOrderCode(nowMs: number = Date.now()): string {
  const suffix = String(nowMs).slice(-4);
  return `DM-${suffix}`;
}

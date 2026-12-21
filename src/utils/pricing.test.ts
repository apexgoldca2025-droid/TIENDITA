import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCartItemKey,
  buildPagoMovilCopyText,
  calculateCartTotals,
  calculateItemUnitPriceUsd,
  calculateSizePriceUsd,
  convertUsdToBs,
  formatBs,
  formatUsd,
  sanitizeReferenceDigits,
  validateCheckoutForm,
  validateReferenceDigits,
} from './pricing';

const RATE = 947.4;

test('size pricing matches reference multipliers for Torta de Chocolate ($24.50)', () => {
  assert.equal(calculateSizePriceUsd(24.5, 0.6), 14.7);
  assert.equal(calculateSizePriceUsd(24.5, 1.0), 24.5);
  assert.equal(calculateSizePriceUsd(24.5, 1.8), 44.1);
});

test('unit price adds selected extra toppings accurately', () => {
  const price = calculateItemUnitPriceUsd(24.5, 0.6, [
    { priceUsd: 1.0 },
    { priceUsd: 1.25 },
  ]);
  assert.equal(price, 16.95);
});

test('currency formatters match reference USD and Venezuelan Bs formatting', () => {
  assert.equal(formatUsd(24.5), '$24.50');
  assert.equal(formatBs(convertUsdToBs(24.5, RATE)), 'Bs. 23.211,30');
  assert.equal(formatBs(14874.22), 'Bs. 14.874,22');
  assert.equal(formatBs(0), 'Bs. 0,00');
});

test('cart totals apply delivery fee only for delivery method with items', () => {
  const items = [{ unitPriceUsd: 15.7, quantity: 1 }];
  const pickup = calculateCartTotals(items, 'pickup', RATE);
  assert.equal(pickup.itemCount, 1);
  assert.equal(pickup.subtotalUsd, 15.7);
  assert.equal(pickup.deliveryFeeUsd, 0);
  assert.equal(pickup.totalUsd, 15.7);

  const delivery = calculateCartTotals(items, 'delivery', RATE);
  assert.equal(delivery.deliveryFeeUsd, 1.5);
  assert.equal(delivery.totalUsd, 17.2);

  const emptyDelivery = calculateCartTotals([], 'delivery', RATE);
  assert.equal(emptyDelivery.deliveryFeeUsd, 0);
  assert.equal(emptyDelivery.totalUsd, 0);
});

test('cart item key ignores topping selection order', () => {
  assert.equal(
    buildCartItemKey('torta-chocolate', '5oz', ['nueces', 'fresa']),
    buildCartItemKey('torta-chocolate', '5oz', ['fresa', 'nueces']),
  );
});

test('pago movil copy text includes bank, phone, documentId, and Bs amount', () => {
  const text = buildPagoMovilCopyText(
    {
      bank: 'Banco Mercantil Santa Cruz',
      phone: '04126012186',
      documentId: 'J-40123456',
    },
    15347.93,
  );
  assert.match(text, /Banco Mercantil Santa Cruz/);
  assert.match(text, /04126012186/);
  assert.match(text, /J-40123456/);
  assert.match(text, /15347,93/);
});

test('checkout validation enforces name, phone, and delivery address when needed', () => {
  assert.equal(
    validateCheckoutForm({
      customerName: '',
      customerPhone: '0414-1234567',
      deliveryMethod: 'pickup',
      address: '',
    }),
    'Escribe tu nombre y apellido.',
  );

  assert.equal(
    validateCheckoutForm({
      customerName: 'María Pérez',
      customerPhone: '',
      deliveryMethod: 'pickup',
      address: '',
    }),
    'Escribe tu número de teléfono.',
  );

  assert.equal(
    validateCheckoutForm({
      customerName: 'María Pérez',
      customerPhone: '0414-1234567',
      deliveryMethod: 'delivery',
      address: '   ',
    }),
    'Escribe la dirección de entrega.',
  );

  assert.equal(
    validateCheckoutForm({
      customerName: 'María Pérez',
      customerPhone: '0414-1234567',
      deliveryMethod: 'delivery',
      address: 'Av. Principal, Edif. Sol',
    }),
    null,
  );

  assert.equal(
    validateCheckoutForm({
      customerName: 'María Pérez',
      customerPhone: '0414-1234567',
      deliveryMethod: 'pickup',
      address: '',
    }),
    null,
  );
});

test('reference digit helpers sanitize and require exactly 4 digits', () => {
  assert.equal(sanitizeReferenceDigits('ab12-3456'), '1234');
  assert.equal(sanitizeReferenceDigits('9876'), '9876');
  assert.equal(
    validateReferenceDigits(''),
    'Ingresa los 4 últimos dígitos de referencia.',
  );
  assert.equal(
    validateReferenceDigits('123'),
    'Debes ingresar exactamente 4 dígitos numéricos.',
  );
  assert.equal(validateReferenceDigits('4821'), null);
});

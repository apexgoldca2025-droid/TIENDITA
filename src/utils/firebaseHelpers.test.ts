import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_STORE_CONFIG, OrderRecord, StoreConfig } from '../data/catalog.ts';
import {
  isBootstrappedAdminEmail,
  normalizeHexColor,
  sanitizeOrderPayload,
  sanitizeStoreConfigPayload,
  serializeStoreConfigForDiff,
} from './firebaseHelpers.ts';

test('isBootstrappedAdminEmail accepts only verified primary admin email', () => {
  assert.equal(isBootstrappedAdminEmail('belandrialfredo@gmail.com', true), true);
  assert.equal(isBootstrappedAdminEmail('BELANDRIALFREDO@GMAIL.COM', true), true);
  assert.equal(isBootstrappedAdminEmail('belandrialfredo@gmail.com', false), false);
  assert.equal(isBootstrappedAdminEmail('belandrialfredo@gmail.com', null), false);
  assert.equal(isBootstrappedAdminEmail('other@gmail.com', true), false);
  assert.equal(isBootstrappedAdminEmail(null, true), false);
});

test('normalizeHexColor keeps valid hex colors and falls back on invalid values', () => {
  assert.equal(normalizeHexColor('#fff5f7', '#000000'), '#fff5f7');
  assert.equal(normalizeHexColor('#abc', '#000000'), '#abc');
  assert.equal(normalizeHexColor('rgb(255,0,0)', '#d97706'), '#d97706');
  assert.equal(normalizeHexColor('not-a-color', '#d97706'), '#d97706');
});

test('sanitizeStoreConfigPayload strips undefined keys and enforces bounds', () => {
  const input: StoreConfig = {
    ...DEFAULT_STORE_CONFIG,
    theme: {
      ...DEFAULT_STORE_CONFIG.theme,
      pageBg: 'invalid',
    },
    texts: {
      ...DEFAULT_STORE_CONFIG.texts,
      brandName: 'A'.repeat(200),
    },
    products: [
      {
        id: 'torta test!',
        name: 'Torta Test',
        description: 'Desc',
        basePriceUsd: 20,
        imageUrl: 'https://example.com/1.jpg',
        imageUrls: ['https://example.com/1.jpg', '', '  https://example.com/2.jpg  '],
        sizePrices: undefined,
      },
    ],
    sizes: [
      {
        id: '10oz',
        label: '10 onzas',
        priceMode: 'multiplier',
        multiplier: 1,
        fixedPriceUsd: undefined,
      },
    ],
  };

  const result = sanitizeStoreConfigPayload(input);
  assert.equal(result.theme.pageBg, DEFAULT_STORE_CONFIG.theme.pageBg);
  assert.equal(result.texts.brandName.length, 80);
  assert.equal('fixedPriceUsd' in result.sizes[0], false);
  assert.equal('sizePrices' in result.products[0], false);
  assert.deepEqual(result.products[0].imageUrls, [
    'https://example.com/1.jpg',
    'https://example.com/2.jpg',
  ]);
  assert.equal(result.products[0].id, 'torta-test-');
});

test('sanitizeOrderPayload enforces pending_validation status and 4-digit reference', () => {
  const order: OrderRecord = {
    orderCode: 'DM-123456',
    createdAt: new Date().toISOString(),
    customerName: '  Ana Pérez  ',
    customerPhone: '04121234567',
    deliveryMethod: 'delivery',
    address: 'Av. Principal',
    items: [
      {
        id: 'k1',
        cakeId: 'torta-chocolate',
        cakeName: 'Torta de Chocolate',
        imageUrl: '/src/assets/images/torta_chocolate_1797874024688.jpg',
        sizeId: '10oz',
        sizeLabel: '10 onzas',
        sizeMultiplier: 1,
        basePriceUsd: 24.5,
        extras: [{ id: 'fresa', name: 'Fresa', priceUsd: 1 }],
        quantity: 2,
        unitPriceUsd: 25.5,
      },
    ],
    subtotalUsd: 51,
    deliveryFeeUsd: 1.5,
    totalUsd: 52.5,
    totalBs: 49738.5,
    bcvRate: 947.4,
    paymentReference: '9876',
  };

  const payload = sanitizeOrderPayload(order);
  assert.equal(payload.status, 'pending_validation');
  assert.equal(payload.customerName, 'Ana Pérez');
  assert.equal(payload.paymentReference, '9876');
  assert.equal(payload.items.length, 1);
});

test('serializeStoreConfigForDiff detects changes cleanly', () => {
  const a = serializeStoreConfigForDiff(DEFAULT_STORE_CONFIG);
  const b = serializeStoreConfigForDiff({
    ...DEFAULT_STORE_CONFIG,
    bcvRate: DEFAULT_STORE_CONFIG.bcvRate + 10,
  });
  assert.notEqual(a, b);
});

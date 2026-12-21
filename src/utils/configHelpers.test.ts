import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateConfiguredUnitPriceUsd,
  createSlugId,
  getEffectiveSizePriceUsd,
  getNextSlideIndex,
  getProductImageUrls,
  isValidImageUrl,
  mergeStoreConfig,
  shouldAdvanceSwipe,
  themeToCssVars,
} from './configHelpers';
import { DEFAULT_STORE_CONFIG } from '../data/catalog';

test('getEffectiveSizePriceUsd honors product override, fixed size price, and multiplier', () => {
  const cake = { basePriceUsd: 24.5, sizePrices: { custom: 31.25 } };
  assert.equal(
    getEffectiveSizePriceUsd(cake, {
      id: '5oz',
      priceMode: 'multiplier',
      multiplier: 0.6,
    }),
    14.7,
  );
  assert.equal(
    getEffectiveSizePriceUsd(cake, {
      id: 'fixed-xl',
      priceMode: 'fixed',
      multiplier: 1,
      fixedPriceUsd: 55.0,
    }),
    55,
  );
  assert.equal(
    getEffectiveSizePriceUsd(cake, {
      id: 'custom',
      priceMode: 'fixed',
      multiplier: 1,
      fixedPriceUsd: 40,
    }),
    31.25,
  );
});

test('calculateConfiguredUnitPriceUsd combines effective size price and toppings', () => {
  const total = calculateConfiguredUnitPriceUsd(
    { basePriceUsd: 25, sizePrices: { '10oz': 28 } },
    { id: '10oz', priceMode: 'multiplier', multiplier: 1 },
    [{ priceUsd: 1.5 }, { priceUsd: 0.75 }],
  );
  assert.equal(total, 30.25);
});

test('mergeStoreConfig fills missing fields from defaults safely', () => {
  const merged = mergeStoreConfig({
    bcvRate: 1000,
    texts: { brandName: 'Pastelería Luna' },
  });
  assert.equal(merged.bcvRate, 1000);
  assert.equal(merged.texts.brandName, 'Pastelería Luna');
  assert.equal(merged.texts.heroTitle, DEFAULT_STORE_CONFIG.texts.heroTitle);
  assert.equal(merged.sizes.length, DEFAULT_STORE_CONFIG.sizes.length);
  assert.equal(merged.products.length, DEFAULT_STORE_CONFIG.products.length);
});

test('themeToCssVars exposes complete theme variable set', () => {
  const vars = themeToCssVars(DEFAULT_STORE_CONFIG.theme);
  assert.equal(vars['--dm-primary'], DEFAULT_STORE_CONFIG.theme.primaryColor);
  assert.equal(vars['--dm-page-bg'], DEFAULT_STORE_CONFIG.theme.pageBg);
  assert.equal(vars['--dm-marquee-bg'], DEFAULT_STORE_CONFIG.theme.marqueeBg);
});

test('createSlugId creates unique URL-safe identifiers', () => {
  assert.equal(createSlugId('prod', 'Torta de Piña', []), 'prod-torta-de-pina');
  assert.equal(
    createSlugId('prod', 'Torta de Piña', ['prod-torta-de-pina']),
    'prod-torta-de-pina-2',
  );
});

test('isValidImageUrl accepts empty, relative, http, and https URLs only', () => {
  assert.equal(isValidImageUrl(''), true);
  assert.equal(isValidImageUrl('/src/assets/images/cake.jpg'), true);
  assert.equal(isValidImageUrl('https://example.com/cake.jpg'), true);
  assert.equal(isValidImageUrl('javascript:alert(1)'), false);
  assert.equal(isValidImageUrl('not-a-url'), false);
});

test('getProductImageUrls resolves multiple URLs and falls back cleanly', () => {
  assert.deepEqual(
    getProductImageUrls({ imageUrl: '/a.jpg' }),
    ['/a.jpg'],
  );
  assert.deepEqual(
    getProductImageUrls({
      imageUrl: '/a.jpg',
      imageUrls: [' https://x.com/1.jpg ', '', 'https://x.com/2.jpg'],
    }),
    ['https://x.com/1.jpg', 'https://x.com/2.jpg'],
  );
  assert.deepEqual(
    getProductImageUrls({ imageUrl: '/a.jpg', imageUrls: [] }),
    [],
  );
});

test('getNextSlideIndex wraps around cleanly in both directions', () => {
  assert.equal(getNextSlideIndex(0, 3, 1), 1);
  assert.equal(getNextSlideIndex(2, 3, 1), 0);
  assert.equal(getNextSlideIndex(0, 3, -1), 2);
  assert.equal(getNextSlideIndex(0, 1, 1), 0);
});

test('shouldAdvanceSwipe detects left and right drag thresholds', () => {
  assert.equal(shouldAdvanceSwipe(-50, 40), 1);
  assert.equal(shouldAdvanceSwipe(50, 40), -1);
  assert.equal(shouldAdvanceSwipe(20, 40), 0);
  assert.equal(shouldAdvanceSwipe(-20, 40), 0);
});

import {
  CakeItem,
  ColorTheme,
  DEFAULT_STORE_CONFIG,
  SizeOption,
  StoreConfig,
} from '../data/catalog';

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getEffectiveSizePriceUsd(
  cake: Pick<CakeItem, 'basePriceUsd' | 'sizePrices'>,
  size: Pick<SizeOption, 'id' | 'priceMode' | 'multiplier' | 'fixedPriceUsd'>,
): number {
  const override = cake.sizePrices?.[size.id];
  if (typeof override === 'number' && Number.isFinite(override) && override >= 0) {
    return roundToTwo(override);
  }
  if (
    size.priceMode === 'fixed' &&
    typeof size.fixedPriceUsd === 'number' &&
    Number.isFinite(size.fixedPriceUsd) &&
    size.fixedPriceUsd >= 0
  ) {
    return roundToTwo(size.fixedPriceUsd);
  }
  return roundToTwo(cake.basePriceUsd * size.multiplier);
}

export function calculateConfiguredUnitPriceUsd(
  cake: Pick<CakeItem, 'basePriceUsd' | 'sizePrices'>,
  size: Pick<SizeOption, 'id' | 'priceMode' | 'multiplier' | 'fixedPriceUsd'>,
  extras: { priceUsd: number }[],
): number {
  const sizePrice = getEffectiveSizePriceUsd(cake, size);
  const extrasTotal = extras.reduce((sum, extra) => sum + extra.priceUsd, 0);
  return roundToTwo(sizePrice + extrasTotal);
}

export function mergeStoreConfig(raw: unknown): StoreConfig {
  if (!raw || typeof raw !== 'object') {
    return cloneDefaultConfig();
  }
  const input = raw as Partial<StoreConfig>;
  return {
    theme: {
      ...DEFAULT_STORE_CONFIG.theme,
      ...(input.theme && typeof input.theme === 'object' ? input.theme : {}),
    },
    texts: {
      ...DEFAULT_STORE_CONFIG.texts,
      ...(input.texts && typeof input.texts === 'object' ? input.texts : {}),
    },
    bcvRate:
      typeof input.bcvRate === 'number' && Number.isFinite(input.bcvRate) && input.bcvRate > 0
        ? input.bcvRate
        : DEFAULT_STORE_CONFIG.bcvRate,
    deliveryFeeUsd:
      typeof input.deliveryFeeUsd === 'number' &&
      Number.isFinite(input.deliveryFeeUsd) &&
      input.deliveryFeeUsd >= 0
        ? input.deliveryFeeUsd
        : DEFAULT_STORE_CONFIG.deliveryFeeUsd,
    pagoMovil: {
      ...DEFAULT_STORE_CONFIG.pagoMovil,
      ...(input.pagoMovil && typeof input.pagoMovil === 'object'
        ? input.pagoMovil
        : {}),
    },
    sizes:
      Array.isArray(input.sizes) && input.sizes.length > 0
        ? input.sizes
        : DEFAULT_STORE_CONFIG.sizes.map((size) => ({ ...size })),
    toppings: Array.isArray(input.toppings)
      ? input.toppings
      : DEFAULT_STORE_CONFIG.toppings.map((topping) => ({ ...topping })),
    products: Array.isArray(input.products)
      ? input.products
      : DEFAULT_STORE_CONFIG.products.map((product) => ({ ...product })),
  };
}

export function cloneDefaultConfig(): StoreConfig {
  return {
    theme: { ...DEFAULT_STORE_CONFIG.theme },
    texts: { ...DEFAULT_STORE_CONFIG.texts },
    bcvRate: DEFAULT_STORE_CONFIG.bcvRate,
    deliveryFeeUsd: DEFAULT_STORE_CONFIG.deliveryFeeUsd,
    pagoMovil: { ...DEFAULT_STORE_CONFIG.pagoMovil },
    sizes: DEFAULT_STORE_CONFIG.sizes.map((size) => ({ ...size })),
    toppings: DEFAULT_STORE_CONFIG.toppings.map((topping) => ({ ...topping })),
    products: DEFAULT_STORE_CONFIG.products.map((product) => ({
      ...product,
      sizePrices: product.sizePrices ? { ...product.sizePrices } : undefined,
    })),
  };
}

export function themeToCssVars(theme: ColorTheme): Record<string, string> {
  return {
    '--dm-page-bg': theme.pageBg,
    '--dm-card-bg': theme.cardBg,
    '--dm-header-bg': theme.headerBg,
    '--dm-marquee-bg': theme.marqueeBg,
    '--dm-marquee-text': theme.marqueeText,
    '--dm-primary': theme.primaryColor,
    '--dm-primary-soft': theme.primarySoftBg,
    '--dm-secondary-btn-bg': theme.secondaryBtnBg,
    '--dm-secondary-btn-text': theme.secondaryBtnText,
    '--dm-text-primary': theme.textPrimary,
    '--dm-text-muted': theme.textMuted,
    '--dm-border': theme.borderColor,
    '--dm-badge-bg': theme.badgeBg,
    '--dm-badge-text': theme.badgeText,
  };
}

export function createSlugId(prefix: string, name: string, existingIds: string[]): string {
  const base =
    name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || prefix;
  let candidate = `${prefix}-${base}`;
  let counter = 2;
  while (existingIds.includes(candidate)) {
    candidate = `${prefix}-${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') || trimmed.startsWith('./')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getProductImageUrls(
  product: Pick<CakeItem, 'imageUrl' | 'imageUrls'>,
): string[] {
  if (Array.isArray(product.imageUrls)) {
    return product.imageUrls.map((url) => url.trim()).filter(Boolean);
  }
  const single = product.imageUrl.trim();
  return single ? [single] : [];
}

export function getEditableProductImages(
  product: Pick<CakeItem, 'imageUrl' | 'imageUrls'>,
): string[] {
  if (Array.isArray(product.imageUrls)) {
    return product.imageUrls;
  }
  return product.imageUrl ? [product.imageUrl] : [];
}

export function getNextSlideIndex(
  currentIndex: number,
  total: number,
  delta: number,
): number {
  if (total <= 1) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export function shouldAdvanceSwipe(
  deltaX: number,
  threshold: number = 40,
): -1 | 0 | 1 {
  if (deltaX <= -threshold) return 1;
  if (deltaX >= threshold) return -1;
  return 0;
}

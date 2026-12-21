import {
  CakeItem,
  ColorTheme,
  DEFAULT_STORE_CONFIG,
  ExtraTopping,
  OrderRecord,
  PagoMovilInfo,
  SizeOption,
  StoreConfig,
  StoreTexts,
} from '../data/catalog';

export const PRIMARY_ADMIN_EMAIL = 'belandrialfredo@gmail.com';

export const TEXT_MAX_LENGTHS: Record<keyof StoreTexts, number> = {
  brandName: 80,
  marqueeText: 300,
  heroTitle: 120,
  heroSubtitle: 400,
  customizeButtonLabel: 60,
  addToOrderButtonLabel: 60,
  cartTitle: 60,
  cartEmptyText: 240,
  checkoutTitle: 100,
  checkoutSubtitle: 300,
  paidButtonLabel: 60,
  referenceModalTitle: 120,
  referenceModalSubtitle: 300,
  validatingTitle: 100,
  validatingMessage: 300,
  footerText: 300,
};

export const STORE_LIMITS = {
  maxSizes: 30,
  maxToppings: 60,
  maxProducts: 100,
  maxImagesPerProduct: 12,
  maxOrderItems: 30,
  maxBankLen: 120,
  maxPhoneLen: 40,
  maxDocIdLen: 40,
  maxCustomerNameLen: 120,
  maxCustomerPhoneLen: 30,
  maxAddressLen: 300,
};

const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;
const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;
const ORDER_REF_RE = /^[0-9]{4}$/;

export function isBootstrappedAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined,
): boolean {
  if (emailVerified !== true || typeof email !== 'string') return false;
  return email.trim().toLowerCase() === PRIMARY_ADMIN_EMAIL;
}

export function normalizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (HEX_COLOR_RE.test(trimmed)) return trimmed;
  return fallback;
}

export function truncateString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLen);
}

export function sanitizeId(value: string, fallback: string): string {
  const cleaned = value.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  if (cleaned && VALID_ID_RE.test(cleaned)) return cleaned;
  return fallback;
}

export interface SanitizedStoreConfigPayload {
  theme: ColorTheme;
  texts: StoreTexts;
  bcvRate: number;
  deliveryFeeUsd: number;
  pagoMovil: PagoMovilInfo;
  sizes: SizeOption[];
  toppings: ExtraTopping[];
  products: CakeItem[];
}

export function sanitizeStoreConfigPayload(config: StoreConfig): SanitizedStoreConfigPayload {
  const defaultTheme = DEFAULT_STORE_CONFIG.theme;
  const theme: ColorTheme = {
    pageBg: normalizeHexColor(config.theme?.pageBg, defaultTheme.pageBg),
    cardBg: normalizeHexColor(config.theme?.cardBg, defaultTheme.cardBg),
    headerBg: normalizeHexColor(config.theme?.headerBg, defaultTheme.headerBg),
    marqueeBg: normalizeHexColor(config.theme?.marqueeBg, defaultTheme.marqueeBg),
    marqueeText: normalizeHexColor(config.theme?.marqueeText, defaultTheme.marqueeText),
    primaryColor: normalizeHexColor(config.theme?.primaryColor, defaultTheme.primaryColor),
    primarySoftBg: normalizeHexColor(config.theme?.primarySoftBg, defaultTheme.primarySoftBg),
    secondaryBtnBg: normalizeHexColor(config.theme?.secondaryBtnBg, defaultTheme.secondaryBtnBg),
    secondaryBtnText: normalizeHexColor(config.theme?.secondaryBtnText, defaultTheme.secondaryBtnText),
    textPrimary: normalizeHexColor(config.theme?.textPrimary, defaultTheme.textPrimary),
    textMuted: normalizeHexColor(config.theme?.textMuted, defaultTheme.textMuted),
    borderColor: normalizeHexColor(config.theme?.borderColor, defaultTheme.borderColor),
    badgeBg: normalizeHexColor(config.theme?.badgeBg, defaultTheme.badgeBg),
    badgeText: normalizeHexColor(config.theme?.badgeText, defaultTheme.badgeText),
  };

  const texts: StoreTexts = {
    brandName: truncateString(config.texts?.brandName, TEXT_MAX_LENGTHS.brandName),
    marqueeText: truncateString(config.texts?.marqueeText, TEXT_MAX_LENGTHS.marqueeText),
    heroTitle: truncateString(config.texts?.heroTitle, TEXT_MAX_LENGTHS.heroTitle),
    heroSubtitle: truncateString(config.texts?.heroSubtitle, TEXT_MAX_LENGTHS.heroSubtitle),
    customizeButtonLabel: truncateString(config.texts?.customizeButtonLabel, TEXT_MAX_LENGTHS.customizeButtonLabel),
    addToOrderButtonLabel: truncateString(config.texts?.addToOrderButtonLabel, TEXT_MAX_LENGTHS.addToOrderButtonLabel),
    cartTitle: truncateString(config.texts?.cartTitle, TEXT_MAX_LENGTHS.cartTitle),
    cartEmptyText: truncateString(config.texts?.cartEmptyText, TEXT_MAX_LENGTHS.cartEmptyText),
    checkoutTitle: truncateString(config.texts?.checkoutTitle, TEXT_MAX_LENGTHS.checkoutTitle),
    checkoutSubtitle: truncateString(config.texts?.checkoutSubtitle, TEXT_MAX_LENGTHS.checkoutSubtitle),
    paidButtonLabel: truncateString(config.texts?.paidButtonLabel, TEXT_MAX_LENGTHS.paidButtonLabel),
    referenceModalTitle: truncateString(config.texts?.referenceModalTitle, TEXT_MAX_LENGTHS.referenceModalTitle),
    referenceModalSubtitle: truncateString(config.texts?.referenceModalSubtitle, TEXT_MAX_LENGTHS.referenceModalSubtitle),
    validatingTitle: truncateString(config.texts?.validatingTitle, TEXT_MAX_LENGTHS.validatingTitle),
    validatingMessage: truncateString(config.texts?.validatingMessage, TEXT_MAX_LENGTHS.validatingMessage),
    footerText: truncateString(config.texts?.footerText, TEXT_MAX_LENGTHS.footerText),
  };

  const bcvRate =
    typeof config.bcvRate === 'number' && Number.isFinite(config.bcvRate) && config.bcvRate > 0
      ? Math.min(config.bcvRate, 1_000_000)
      : DEFAULT_STORE_CONFIG.bcvRate;

  const deliveryFeeUsd =
    typeof config.deliveryFeeUsd === 'number' &&
    Number.isFinite(config.deliveryFeeUsd) &&
    config.deliveryFeeUsd >= 0
      ? Math.min(config.deliveryFeeUsd, 10_000)
      : DEFAULT_STORE_CONFIG.deliveryFeeUsd;

  const pagoMovil: PagoMovilInfo = {
    bank: truncateString(config.pagoMovil?.bank, STORE_LIMITS.maxBankLen),
    phone: truncateString(config.pagoMovil?.phone, STORE_LIMITS.maxPhoneLen),
    documentId: truncateString(config.pagoMovil?.documentId, STORE_LIMITS.maxDocIdLen),
  };

  const rawSizes =
    Array.isArray(config.sizes) && config.sizes.length > 0
      ? config.sizes
      : DEFAULT_STORE_CONFIG.sizes;

  const sizes: SizeOption[] = rawSizes.slice(0, STORE_LIMITS.maxSizes).map((size, idx) => {
    const clean: SizeOption = {
      id: sanitizeId(size.id || '', `size-${idx + 1}`),
      label: truncateString(size.label, 80),
      priceMode: size.priceMode === 'fixed' ? 'fixed' : 'multiplier',
      multiplier:
        typeof size.multiplier === 'number' && Number.isFinite(size.multiplier) && size.multiplier >= 0
          ? size.multiplier
          : 1,
    };
    if (
      typeof size.fixedPriceUsd === 'number' &&
      Number.isFinite(size.fixedPriceUsd) &&
      size.fixedPriceUsd >= 0
    ) {
      clean.fixedPriceUsd = size.fixedPriceUsd;
    }
    return clean;
  });

  const toppings: ExtraTopping[] = (Array.isArray(config.toppings) ? config.toppings : [])
    .slice(0, STORE_LIMITS.maxToppings)
    .map((topping, idx) => ({
      id: sanitizeId(topping.id || '', `topping-${idx + 1}`),
      name: truncateString(topping.name, 80),
      priceUsd:
        typeof topping.priceUsd === 'number' && Number.isFinite(topping.priceUsd) && topping.priceUsd >= 0
          ? topping.priceUsd
          : 0,
    }));

  const products: CakeItem[] = (Array.isArray(config.products) ? config.products : [])
    .slice(0, STORE_LIMITS.maxProducts)
    .map((product, idx) => {
      const normalizedUrls = (
        Array.isArray(product.imageUrls)
          ? product.imageUrls
          : product.imageUrl
            ? [product.imageUrl]
            : []
      )
        .map((url) => truncateString(url, 1000).trim())
        .filter(Boolean)
        .slice(0, STORE_LIMITS.maxImagesPerProduct);

      const clean: CakeItem = {
        id: sanitizeId(product.id || '', `cake-${idx + 1}`),
        name: truncateString(product.name, 120),
        description: truncateString(product.description, 400),
        basePriceUsd:
          typeof product.basePriceUsd === 'number' &&
          Number.isFinite(product.basePriceUsd) &&
          product.basePriceUsd >= 0
            ? product.basePriceUsd
            : 0,
        imageUrl: normalizedUrls[0] ?? truncateString(product.imageUrl, 1000).trim(),
      };

      if (normalizedUrls.length > 0) {
        clean.imageUrls = normalizedUrls;
      }

      if (product.sizePrices && typeof product.sizePrices === 'object') {
        const cleanOverrides: Record<string, number> = {};
        for (const [sizeKey, price] of Object.entries(product.sizePrices)) {
          if (typeof price === 'number' && Number.isFinite(price) && price >= 0) {
            cleanOverrides[sanitizeId(sizeKey, sizeKey)] = price;
          }
        }
        if (Object.keys(cleanOverrides).length > 0) {
          clean.sizePrices = cleanOverrides;
        }
      }

      return clean;
    });

  return {
    theme,
    texts,
    bcvRate,
    deliveryFeeUsd,
    pagoMovil,
    sizes,
    toppings,
    products,
  };
}

export function sanitizeOrderPayload(order: OrderRecord) {
  const orderCode = sanitizeId(order.orderCode, 'DM-0000').slice(0, 32);
  const rawRef = (order.paymentReference ?? '').replace(/\D/g, '').slice(-4);
  const paymentReference = ORDER_REF_RE.test(rawRef) ? rawRef : '0000';

  const items = order.items.slice(0, STORE_LIMITS.maxOrderItems).map((item) => ({
    id: truncateString(item.id, 180),
    cakeId: truncateString(item.cakeId, 100),
    cakeName: truncateString(item.cakeName, 120),
    imageUrl: truncateString(item.imageUrl, 1000),
    sizeId: truncateString(item.sizeId, 80),
    sizeLabel: truncateString(item.sizeLabel, 80),
    sizeMultiplier: Number.isFinite(item.sizeMultiplier) ? item.sizeMultiplier : 1,
    basePriceUsd: Number.isFinite(item.basePriceUsd) ? item.basePriceUsd : 0,
    extras: (item.extras ?? []).slice(0, 20).map((extra) => ({
      id: truncateString(extra.id, 80),
      name: truncateString(extra.name, 80),
      priceUsd: Number.isFinite(extra.priceUsd) ? extra.priceUsd : 0,
    })),
    quantity: Math.max(1, Math.min(99, Math.round(item.quantity || 1))),
    unitPriceUsd: Number.isFinite(item.unitPriceUsd) ? item.unitPriceUsd : 0,
  }));

  return {
    orderCode,
    status: 'pending_validation' as const,
    customerName: truncateString(order.customerName.trim(), STORE_LIMITS.maxCustomerNameLen),
    customerPhone: truncateString(order.customerPhone.trim(), STORE_LIMITS.maxCustomerPhoneLen),
    deliveryMethod: order.deliveryMethod === 'delivery' ? ('delivery' as const) : ('pickup' as const),
    address: truncateString((order.address ?? '').trim(), STORE_LIMITS.maxAddressLen),
    paymentReference,
    items,
    subtotalUsd: Math.max(0, Math.min(100_000, Number(order.subtotalUsd.toFixed(2)))),
    deliveryFeeUsd: Math.max(0, Math.min(10_000, Number(order.deliveryFeeUsd.toFixed(2)))),
    totalUsd: Math.max(0, Math.min(110_000, Number(order.totalUsd.toFixed(2)))),
    totalBs: Math.max(0, Math.min(1_000_000_000, Number(order.totalBs.toFixed(2)))),
    bcvRate: Math.max(0.01, Math.min(1_000_000, Number(order.bcvRate.toFixed(4)))),
  };
}

export function serializeStoreConfigForDiff(config: StoreConfig): string {
  return JSON.stringify(sanitizeStoreConfigPayload(config));
}

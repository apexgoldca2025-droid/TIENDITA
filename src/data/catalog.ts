export type DeliveryMethod = 'delivery' | 'pickup';

export interface SizeOption {
  id: string;
  label: string;
  priceMode: 'multiplier' | 'fixed';
  multiplier: number;
  fixedPriceUsd?: number;
}

export interface ExtraTopping {
  id: string;
  name: string;
  priceUsd: number;
}

export interface CakeItem {
  id: string;
  name: string;
  description: string;
  basePriceUsd: number;
  imageUrl: string;
  /** Multiple image URLs for product carousel (keeps imageUrl synced with the first valid URL) */
  imageUrls?: string[];
  /** Optional custom price overrides per sizeId for this specific product */
  sizePrices?: Record<string, number>;
}

export interface ColorTheme {
  pageBg: string;
  cardBg: string;
  headerBg: string;
  marqueeBg: string;
  marqueeText: string;
  primaryColor: string;
  primarySoftBg: string;
  secondaryBtnBg: string;
  secondaryBtnText: string;
  textPrimary: string;
  textMuted: string;
  borderColor: string;
  badgeBg: string;
  badgeText: string;
}

export interface StoreTexts {
  brandName: string;
  marqueeText: string;
  heroTitle: string;
  heroSubtitle: string;
  customizeButtonLabel: string;
  addToOrderButtonLabel: string;
  cartTitle: string;
  cartEmptyText: string;
  checkoutTitle: string;
  checkoutSubtitle: string;
  paidButtonLabel: string;
  referenceModalTitle: string;
  referenceModalSubtitle: string;
  validatingTitle: string;
  validatingMessage: string;
  footerText: string;
}

export interface PagoMovilInfo {
  bank: string;
  phone: string;
  documentId: string;
}

export interface StoreConfig {
  theme: ColorTheme;
  texts: StoreTexts;
  bcvRate: number;
  deliveryFeeUsd: number;
  pagoMovil: PagoMovilInfo;
  sizes: SizeOption[];
  toppings: ExtraTopping[];
  products: CakeItem[];
}

export interface CartItem {
  id: string;
  cakeId: string;
  cakeName: string;
  imageUrl: string;
  sizeId: string;
  sizeLabel: string;
  sizeMultiplier: number;
  basePriceUsd: number;
  extras: ExtraTopping[];
  quantity: number;
  unitPriceUsd: number;
}

export interface OrderRecord {
  orderCode: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  address: string;
  items: CartItem[];
  subtotalUsd: number;
  deliveryFeeUsd: number;
  totalUsd: number;
  totalBs: number;
  bcvRate: number;
  paymentReference?: string;
}

export const BCV_RATE = 947.4;
export const DELIVERY_FEE_USD = 1.5;

export const PAGO_MOVIL_INFO: PagoMovilInfo = {
  bank: 'Banco Mercantil Santa Cruz',
  phone: '04126012186',
  documentId: 'J-40123456',
};

export const MARQUEE_TEXT =
  'Tortas artesanales frescas cada dia - Personaliza tu pedido y elige tamano en onzas';

export const SIZE_OPTIONS: SizeOption[] = [
  { id: '5oz', label: '5 onzas', priceMode: 'multiplier', multiplier: 0.6 },
  { id: '10oz', label: '10 onzas', priceMode: 'multiplier', multiplier: 1.0 },
  { id: '20oz', label: '20 onzas', priceMode: 'multiplier', multiplier: 1.8 },
];

export const EXTRA_TOPPINGS: ExtraTopping[] = [
  { id: 'fresa', name: 'Fresa', priceUsd: 1.0 },
  { id: 'chispas', name: 'Chispas de chocolate', priceUsd: 0.75 },
  { id: 'nueces', name: 'Nueces', priceUsd: 1.25 },
  { id: 'cacahuate', name: 'Crema de cacahuate', priceUsd: 1.5 },
];

export const CAKES: CakeItem[] = [
  {
    id: 'torta-chocolate',
    name: 'Torta de Chocolate',
    description: 'Esponjosa torta de chocolate con crema de cacao y virutas',
    basePriceUsd: 24.5,
    imageUrl: './src/assets/images/torta_chocolate_1797874024688.jpg',
  },
  {
    id: 'torta-fresa',
    name: 'Torta de Fresa',
    description: 'Torta ligera de vainilla con fresas frescas y crema batida',
    basePriceUsd: 26.0,
    imageUrl: './src/assets/images/torta_fresa_1797874025879.jpg',
  },
  {
    id: 'cheesecake-frutos-rojos',
    name: 'Cheesecake de Frutos Rojos',
    description: 'Clásico cheesecake con mermelada de frutos del bosque',
    basePriceUsd: 28.0,
    imageUrl: './src/assets/images/cheesecake_frutos_rojos_1797874025817.jpg',
  },
  {
    id: 'torta-tres-leches',
    name: 'Torta de Tres Leches',
    description: 'Tradicional tres leches con merengue y canela',
    basePriceUsd: 27.5,
    imageUrl: './src/assets/images/torta_tres_leches_1797874026055.jpg',
  },
  {
    id: 'red-velvet',
    name: 'Red Velvet',
    description: 'Torta aterciopelada roja con frosting de queso crema',
    basePriceUsd: 29.0,
    imageUrl: './src/assets/images/red_velvet_1797874026186.jpg',
  },
  {
    id: 'carrot-cake',
    name: 'Carrot Cake',
    description: 'Torta de zanahoria con nueces y frosting de queso',
    basePriceUsd: 25.0,
    imageUrl: './src/assets/images/carrot_cake_1797874027356.jpg',
  },
];

export interface PastelPreset {
  id: string;
  name: string;
  theme: ColorTheme;
}

export const PASTEL_PRESETS: PastelPreset[] = [
  {
    id: 'ambar',
    name: 'Ámbar clásico',
    theme: {
      pageBg: '#fafaf9',
      cardBg: '#ffffff',
      headerBg: '#ffffff',
      marqueeBg: '#1c1917',
      marqueeText: '#fef3c7',
      primaryColor: '#d97706',
      primarySoftBg: '#fffbeb',
      secondaryBtnBg: '#1c1917',
      secondaryBtnText: '#ffffff',
      textPrimary: '#1c1917',
      textMuted: '#78716c',
      borderColor: '#e7e5e4',
      badgeBg: '#ecfdf5',
      badgeText: '#047857',
    },
  },
  {
    id: 'rosa',
    name: 'Rosa pastel',
    theme: {
      pageBg: '#fff5f7',
      cardBg: '#ffffff',
      headerBg: '#fffafb',
      marqueeBg: '#be5b79',
      marqueeText: '#fff1f5',
      primaryColor: '#db5b83',
      primarySoftBg: '#ffe8ef',
      secondaryBtnBg: '#83334c',
      secondaryBtnText: '#ffffff',
      textPrimary: '#4a2330',
      textMuted: '#8a6270',
      borderColor: '#f7d6e0',
      badgeBg: '#fce7ef',
      badgeText: '#9d2d53',
    },
  },
  {
    id: 'lavanda',
    name: 'Lavanda pastel',
    theme: {
      pageBg: '#f6f3ff',
      cardBg: '#ffffff',
      headerBg: '#fcfbff',
      marqueeBg: '#6d5aa3',
      marqueeText: '#f5f2ff',
      primaryColor: '#8168c9',
      primarySoftBg: '#efeaff',
      secondaryBtnBg: '#4c3b7a',
      secondaryBtnText: '#ffffff',
      textPrimary: '#2f244d',
      textMuted: '#726591',
      borderColor: '#e2d9f8',
      badgeBg: '#ede9fe',
      badgeText: '#5b3fa6',
    },
  },
  {
    id: 'menta',
    name: 'Menta pastel',
    theme: {
      pageBg: '#f1faf7',
      cardBg: '#ffffff',
      headerBg: '#f9fefc',
      marqueeBg: '#3a7d6d',
      marqueeText: '#ebfff8',
      primaryColor: '#3f9c86',
      primarySoftBg: '#e2f7f1',
      secondaryBtnBg: '#245247',
      secondaryBtnText: '#ffffff',
      textPrimary: '#1d3b34',
      textMuted: '#5b7d75',
      borderColor: '#cdeae1',
      badgeBg: '#dcfce7',
      badgeText: '#166534',
    },
  },
  {
    id: 'durazno',
    name: 'Durazno pastel',
    theme: {
      pageBg: '#fff7f0',
      cardBg: '#ffffff',
      headerBg: '#fffcfa',
      marqueeBg: '#b86c4b',
      marqueeText: '#fff3e8',
      primaryColor: '#e07a4f',
      primarySoftBg: '#ffefe3',
      secondaryBtnBg: '#7a4028',
      secondaryBtnText: '#ffffff',
      textPrimary: '#452618',
      textMuted: '#8c6a5a',
      borderColor: '#f5dac7',
      badgeBg: '#fef3c7',
      badgeText: '#92400e',
    },
  },
  {
    id: 'cielo',
    name: 'Cielo pastel',
    theme: {
      pageBg: '#f2f8fd',
      cardBg: '#ffffff',
      headerBg: '#fafdff',
      marqueeBg: '#3f769e',
      marqueeText: '#eef7ff',
      primaryColor: '#4893c7',
      primarySoftBg: '#e4f2fc',
      secondaryBtnBg: '#244b68',
      secondaryBtnText: '#ffffff',
      textPrimary: '#1b3549',
      textMuted: '#5c768b',
      borderColor: '#cfe3f3',
      badgeBg: '#e0f2fe',
      badgeText: '#075985',
    },
  },
];

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  theme: { ...PASTEL_PRESETS[0].theme },
  texts: {
    brandName: 'Dulce Momento',
    marqueeText: MARQUEE_TEXT,
    heroTitle: 'Nuestras tortas',
    heroSubtitle:
      'Personaliza cada torta con tus ingredientes favoritos y elige el tamaño en onzas. Precios en dólares y bolívares a tasa BCV.',
    customizeButtonLabel: 'Personalizar',
    addToOrderButtonLabel: 'Agregar al pedido',
    cartTitle: 'Tu pedido',
    cartEmptyText: 'Tu carrito está vacío. Elige una torta del catálogo.',
    checkoutTitle: 'Pagar tu pedido',
    checkoutSubtitle:
      'Paga por pago móvil con estos datos y guarda tu comprobante.',
    paidButtonLabel: 'Ya pagué',
    referenceModalTitle: 'Últimos 4 dígitos de referencia',
    referenceModalSubtitle:
      'Ingresa los 4 últimos dígitos del comprobante de tu pago móvil.',
    validatingTitle: 'Validando pago',
    validatingMessage: 'En breve le escribiremos por WhatsApp.',
    footerText: 'Montos en bolívares referenciales para pago móvil.',
  },
  bcvRate: BCV_RATE,
  deliveryFeeUsd: DELIVERY_FEE_USD,
  pagoMovil: { ...PAGO_MOVIL_INFO },
  sizes: SIZE_OPTIONS.map((size) => ({ ...size })),
  toppings: EXTRA_TOPPINGS.map((topping) => ({ ...topping })),
  products: CAKES.map((cake) => ({ ...cake })),
};

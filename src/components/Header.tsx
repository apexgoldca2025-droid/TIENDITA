import { Settings2, ShoppingBag, TrendingUp } from 'lucide-react';

interface HeaderProps {
  brandName: string;
  bcvRate: number;
  cartCount: number;
  onLogoClick: () => void;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
}

function getBrandFontSize(brandName: string): string {
  const len = brandName.trim().length;
  if (len <= 10) return 'clamp(28px, 7.6vw, 50px)';
  if (len <= 16) return 'clamp(26px, 6.8vw, 46px)';
  if (len <= 24) return 'clamp(20px, 4.8vw, 38px)';
  if (len <= 32) return 'clamp(16px, 3.8vw, 30px)';
  return 'clamp(14px, 3vw, 24px)';
}

export function Header({
  brandName,
  bcvRate,
  cartCount,
  onLogoClick,
  onOpenCart,
  onOpenAdmin,
}: HeaderProps) {
  const brandFontSize = getBrandFontSize(brandName);

  return (
    <header
      className="w-full border-b"
      style={{
        backgroundColor: 'var(--dm-header-bg)',
        borderColor: 'var(--dm-border)',
      }}
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-[68px] sm:h-[82px] grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-3">
        {/* Left slot: BCV badge on desktop, spacer on mobile */}
        <div className="flex items-center justify-start min-w-0">
          <div
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 border"
            style={{
              backgroundColor: 'var(--dm-badge-bg)',
              color: 'var(--dm-badge-text)',
              borderColor: 'var(--dm-border)',
            }}
          >
            <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>BCV {bcvRate.toFixed(2)} Bs/USD</span>
          </div>
        </div>

        {/* Center slot: Larger adaptive single-line cursive brand name */}
        <button
          type="button"
          onClick={onLogoClick}
          className="inline-flex items-center justify-center cursor-pointer whitespace-nowrap min-w-0 max-w-full rounded-xl px-1.5 sm:px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          <span
            className="font-bold leading-[1.1] tracking-normal whitespace-nowrap block"
            style={{
              color: 'var(--dm-text-primary)',
              fontFamily: 'var(--font-script)',
              fontSize: brandFontSize,
            }}
          >
            {brandName}
          </span>
        </button>

        {/* Right slot: Cart shortcut & Admin */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0">
          {cartCount > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Ver mi pedido (${cartCount})`}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--dm-secondary-btn-bg)',
                color: 'var(--dm-secondary-btn-text)',
              }}
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">{cartCount}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Abrir panel administrador"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'var(--dm-card-bg)',
              borderColor: 'var(--dm-border)',
              color: 'var(--dm-text-primary)',
            }}
          >
            <Settings2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
}

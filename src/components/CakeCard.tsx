import { CakeItem, SizeOption } from '../data/catalog';
import { convertUsdToBs, formatBs, formatUsd } from '../utils/pricing';
import {
  getEffectiveSizePriceUsd,
  getProductImageUrls,
} from '../utils/configHelpers';
import { ImageCarousel } from './ImageCarousel';

interface CakeCardProps {
  cake: CakeItem;
  sizes: SizeOption[];
  bcvRate: number;
  customizeLabel: string;
  onCustomize: (cake: CakeItem) => void;
}

export function CakeCard({
  cake,
  sizes,
  bcvRate,
  customizeLabel,
  onCustomize,
}: CakeCardProps) {
  const images = getProductImageUrls(cake);
  const displayPriceUsd =
    sizes.length > 0
      ? getEffectiveSizePriceUsd(cake, sizes[Math.min(1, sizes.length - 1)])
      : cake.basePriceUsd;
  const priceBs = convertUsdToBs(displayPriceUsd, bcvRate);

  return (
    <article
      className="group rounded-2xl border overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-md"
      style={{
        backgroundColor: 'var(--dm-card-bg)',
        borderColor: 'var(--dm-border)',
      }}
    >
      <ImageCarousel
        images={images}
        alt={cake.name}
        className="aspect-[4/3] w-full"
        zoomOnHover
      />

      <div className="p-5 flex flex-col flex-1">
        <h3
          className="text-[17px] font-bold leading-snug"
          style={{ color: 'var(--dm-text-primary)' }}
        >
          {cake.name}
        </h3>
        <p
          className="mt-1.5 text-sm leading-relaxed line-clamp-2"
          style={{ color: 'var(--dm-text-muted)' }}
        >
          {cake.description}
        </p>

        {sizes.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
            {sizes.map((size) => (
              <span
                key={size.id}
                className="px-2.5 py-0.5 rounded-full whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--dm-primary-soft)',
                  color: 'var(--dm-text-muted)',
                }}
              >
                {size.label}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div
              className="text-lg font-bold tabular-nums leading-tight"
              style={{ color: 'var(--dm-primary)' }}
            >
              {formatUsd(displayPriceUsd)}
            </div>
            <div
              className="mt-0.5 text-xs tabular-nums opacity-75"
              style={{ color: 'var(--dm-text-muted)' }}
            >
              {formatBs(priceBs)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCustomize(cake)}
            aria-label={`${customizeLabel} ${cake.name}`}
            className="px-5 py-2.5 rounded-full text-white text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{ backgroundColor: 'var(--dm-primary)' }}
          >
            {customizeLabel}
          </button>
        </div>
      </div>
    </article>
  );
}

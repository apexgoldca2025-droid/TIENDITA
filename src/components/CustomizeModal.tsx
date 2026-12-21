import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { CakeItem, ExtraTopping, SizeOption } from '../data/catalog';
import {
  calculateItemTotalUsd,
  convertUsdToBs,
  formatBs,
  formatUsd,
} from '../utils/pricing';
import {
  calculateConfiguredUnitPriceUsd,
  getEffectiveSizePriceUsd,
  getProductImageUrls,
} from '../utils/configHelpers';
import { ImageCarousel } from './ImageCarousel';

interface CustomizeModalProps {
  cake: CakeItem;
  sizes: SizeOption[];
  toppings: ExtraTopping[];
  bcvRate: number;
  addToOrderLabel: string;
  onClose: () => void;
  onAddToCart: (params: {
    cake: CakeItem;
    size: SizeOption;
    extras: ExtraTopping[];
    quantity: number;
    unitPriceUsd: number;
  }) => void;
}

export function CustomizeModal({
  cake,
  sizes,
  toppings,
  bcvRate,
  addToOrderLabel,
  onClose,
  onAddToCart,
}: CustomizeModalProps) {
  const [selectedSizeId, setSelectedSizeId] = useState<string>(sizes[0]?.id ?? '');
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState<number>(1);
  const images = getProductImageUrls(cake);

  const selectedSize =
    sizes.find((size) => size.id === selectedSizeId) ?? sizes[0];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const toggleExtra = (extraId: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(extraId)
        ? prev.filter((id) => id !== extraId)
        : [...prev, extraId],
    );
  };

  const selectedExtras = toppings.filter((extra) =>
    selectedExtraIds.includes(extra.id),
  );
  const unitPriceUsd = selectedSize
    ? calculateConfiguredUnitPriceUsd(cake, selectedSize, selectedExtras)
    : cake.basePriceUsd;
  const totalUsd = calculateItemTotalUsd(unitPriceUsd, quantity);
  const totalBs = convertUsdToBs(totalUsd, bcvRate);

  const handleAdd = () => {
    if (!selectedSize) return;
    onAddToCart({
      cake,
      size: selectedSize,
      extras: selectedExtras,
      quantity,
      unitPriceUsd,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customize-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-[440px] max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        style={{ backgroundColor: 'var(--dm-card-bg)' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full shadow-sm border flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
          style={{
            backgroundColor: 'var(--dm-card-bg)',
            borderColor: 'var(--dm-border)',
            color: 'var(--dm-text-muted)',
          }}
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="overflow-y-auto p-5 space-y-4">
          <ImageCarousel
            images={images}
            alt={cake.name}
            className="aspect-[2/1] max-h-[168px] w-full rounded-2xl"
          />

          <div>
            <h2
              id="customize-modal-title"
              className="text-xl font-bold leading-tight"
              style={{ color: 'var(--dm-text-primary)' }}
            >
              {cake.name}
            </h2>
            <p
              className="mt-0.5 text-sm leading-snug"
              style={{ color: 'var(--dm-text-muted)' }}
            >
              {cake.description}
            </p>
          </div>

          {sizes.length > 0 && (
            <div>
              <h3
                className="text-sm font-bold"
                style={{ color: 'var(--dm-text-primary)' }}
              >
                Tamaño
              </h3>
              <p className="text-xs" style={{ color: 'var(--dm-text-muted)' }}>
                Elige el tamaño o medida
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                {sizes.map((size) => {
                  const sizeUsd = getEffectiveSizePriceUsd(cake, size);
                  const sizeBs = convertUsdToBs(sizeUsd, bcvRate);
                  const isSelected = selectedSize?.id === size.id;
                  return (
                    <button
                      key={size.id}
                      type="button"
                      onClick={() => setSelectedSizeId(size.id)}
                      aria-pressed={isSelected}
                      className="rounded-xl px-2 py-2.5 text-center border transition-all cursor-pointer"
                      style={{
                        borderColor: isSelected
                          ? 'var(--dm-primary)'
                          : 'var(--dm-border)',
                        backgroundColor: isSelected
                          ? 'var(--dm-primary-soft)'
                          : 'var(--dm-card-bg)',
                        boxShadow: isSelected
                          ? '0 0 0 1px var(--dm-primary)'
                          : 'none',
                      }}
                    >
                      <div
                        className="text-[13px] font-bold whitespace-nowrap truncate"
                        style={{ color: 'var(--dm-text-primary)' }}
                      >
                        {size.label}
                      </div>
                      <div
                        className="mt-0.5 text-xs font-semibold tabular-nums"
                        style={{ color: 'var(--dm-primary)' }}
                      >
                        {formatUsd(sizeUsd)}
                      </div>
                      <div
                        className="mt-0.5 text-[10px] tabular-nums truncate opacity-70"
                        style={{ color: 'var(--dm-text-muted)' }}
                      >
                        {formatBs(sizeBs)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {toppings.length > 0 && (
            <div>
              <h3
                className="text-sm font-bold"
                style={{ color: 'var(--dm-text-primary)' }}
              >
                Ingredientes extra
              </h3>
              <p className="text-xs" style={{ color: 'var(--dm-text-muted)' }}>
                Opcional: elige los que quieras
              </p>
              <div className="mt-2 space-y-1.5">
                {toppings.map((extra) => {
                  const checked = selectedExtraIds.includes(extra.id);
                  return (
                    <label
                      key={extra.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border cursor-pointer transition-colors"
                      style={{
                        borderColor: checked
                          ? 'var(--dm-primary)'
                          : 'var(--dm-border)',
                        backgroundColor: checked
                          ? 'var(--dm-primary-soft)'
                          : 'var(--dm-card-bg)',
                      }}
                    >
                      <span className="inline-flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExtra(extra.id)}
                          className="sr-only"
                        />
                        <span
                          className="w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 transition-colors"
                          style={{
                            backgroundColor: checked
                              ? 'var(--dm-primary)'
                              : 'var(--dm-card-bg)',
                            borderColor: checked
                              ? 'var(--dm-primary)'
                              : 'var(--dm-border)',
                            color: '#ffffff',
                          }}
                          aria-hidden="true"
                        >
                          {checked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span
                          className="text-sm font-medium truncate"
                          style={{ color: 'var(--dm-text-primary)' }}
                        >
                          {extra.name}
                        </span>
                      </span>
                      <span
                        className="text-sm font-semibold tabular-nums whitespace-nowrap shrink-0"
                        style={{ color: 'var(--dm-primary)' }}
                      >
                        +{formatUsd(extra.priceUsd)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div
          className="border-t px-5 py-4 space-y-3"
          style={{
            borderColor: 'var(--dm-border)',
            backgroundColor: 'var(--dm-card-bg)',
          }}
        >
          <div className="flex items-center justify-between gap-4">
            <div
              className="inline-flex items-center gap-2 rounded-full border p-1"
              style={{ borderColor: 'var(--dm-border)' }}
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Disminuir cantidad"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                style={{ color: 'var(--dm-text-primary)' }}
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span
                className="min-w-[1.5rem] text-center text-sm font-bold tabular-nums"
                style={{ color: 'var(--dm-text-primary)' }}
                aria-live="polite"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Aumentar cantidad"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 cursor-pointer transition-colors"
                style={{ color: 'var(--dm-text-primary)' }}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="text-right">
              <div
                className="text-lg font-bold tabular-nums leading-tight"
                style={{ color: 'var(--dm-text-primary)' }}
              >
                {formatUsd(totalUsd)}
              </div>
              <div
                className="text-xs tabular-nums opacity-75"
                style={{ color: 'var(--dm-text-muted)' }}
              >
                {formatBs(totalBs)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="w-full py-3 rounded-full text-white text-sm font-semibold transition-opacity hover:opacity-90 active:opacity-80 cursor-pointer"
            style={{ backgroundColor: 'var(--dm-primary)' }}
          >
            {addToOrderLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

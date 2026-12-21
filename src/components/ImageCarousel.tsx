import { PointerEvent, useEffect, useRef, useState } from 'react';
import { CakeSlice, ChevronLeft, ChevronRight } from 'lucide-react';
import { getNextSlideIndex, shouldAdvanceSwipe } from '../utils/configHelpers';

interface ImageCarouselProps {
  images: string[];
  alt: string;
  className?: string;
  zoomOnHover?: boolean;
}

export function ImageCarousel({
  images,
  alt,
  className = 'aspect-[4/3] w-full',
  zoomOnHover = false,
}: ImageCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pointerStartXRef = useRef<number | null>(null);

  const imageKey = images.join('|');

  useEffect(() => {
    setActiveIndex((prev) => (prev >= images.length ? 0 : prev));
    setFailedUrls({});
  }, [imageKey, images.length]);

  const total = images.length;
  const hasMultiple = total > 1;

  const goStep = (delta: number) => {
    setActiveIndex((prev) => getNextSlideIndex(prev, total, delta));
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    if ((event.target as HTMLElement).closest('button')) return;
    pointerStartXRef.current = event.clientX;
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || pointerStartXRef.current === null) return;
    setDragOffsetPx(event.clientX - pointerStartXRef.current);
  };

  const finishDrag = () => {
    if (!isDragging) return;
    const direction = shouldAdvanceSwipe(dragOffsetPx, 40);
    if (direction !== 0) {
      goStep(direction);
    }
    pointerStartXRef.current = null;
    setIsDragging(false);
    setDragOffsetPx(0);
  };

  if (total === 0) {
    return (
      <div
        className={`relative overflow-hidden flex flex-col items-center justify-center gap-2 px-4 text-center ${className}`}
        style={{
          backgroundColor: 'var(--dm-primary-soft)',
          color: 'var(--dm-primary)',
        }}
      >
        <CakeSlice className="w-10 h-10 opacity-75" aria-hidden="true" />
        <span className="text-sm font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-stone-100 select-none ${
        hasMultiple ? 'cursor-grab active:cursor-grabbing' : ''
      } ${className}`}
      style={{ touchAction: hasMultiple ? 'pan-y' : 'auto' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerLeave={finishDrag}
      role={hasMultiple ? 'region' : undefined}
      aria-roledescription={hasMultiple ? 'carrusel' : undefined}
      aria-label={hasMultiple ? `Galería de ${alt}` : undefined}
    >
      <div
        className={`flex h-full w-full ${
          isDragging ? '' : 'transition-transform duration-300 ease-out'
        }`}
        style={{
          transform: `translateX(calc(-${activeIndex * 100}% + ${dragOffsetPx}px))`,
        }}
      >
        {images.map((url, index) => {
          const failed = failedUrls[url];
          return (
            <div key={`${url}-${index}`} className="w-full h-full shrink-0">
              {!failed ? (
                <img
                  src={url}
                  alt={total > 1 ? `${alt} — imagen ${index + 1}` : alt}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedUrls((prev) => ({ ...prev, [url]: true }))
                  }
                  className={`w-full h-full object-cover ${
                    zoomOnHover
                      ? 'transition-transform duration-300 group-hover:scale-[1.03]'
                      : ''
                  }`}
                />
              ) : (
                <div
                  className="w-full h-full flex flex-col items-center justify-center gap-2 px-4 text-center"
                  style={{
                    backgroundColor: 'var(--dm-primary-soft)',
                    color: 'var(--dm-primary)',
                  }}
                >
                  <CakeSlice className="w-10 h-10 opacity-75" aria-hidden="true" />
                  <span className="text-sm font-medium">{alt}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goStep(-1);
            }}
            aria-label={`Imagen anterior de ${alt}`}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-sm border border-black/5 flex items-center justify-center cursor-pointer transition-opacity sm:opacity-85 sm:group-hover:opacity-100 focus-visible:outline-none focus-visible:opacity-100"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goStep(1);
            }}
            aria-label={`Siguiente imagen de ${alt}`}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-stone-800 shadow-sm border border-black/5 flex items-center justify-center cursor-pointer transition-opacity sm:opacity-85 sm:group-hover:opacity-100 focus-visible:outline-none focus-visible:opacity-100"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-950/40 backdrop-blur-[2px]">
            {images.map((_, dotIndex) => {
              const isCurrent = dotIndex === activeIndex;
              return (
                <button
                  key={dotIndex}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setActiveIndex(dotIndex);
                  }}
                  aria-label={`Ver imagen ${dotIndex + 1} de ${total} de ${alt}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    isCurrent ? 'w-4 bg-white' : 'w-1.5 bg-white/60 hover:bg-white/85'
                  }`}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

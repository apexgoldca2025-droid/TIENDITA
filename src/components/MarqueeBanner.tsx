import { Sparkles } from 'lucide-react';

interface MarqueeBannerProps {
  text: string;
}

const REPEATED_ITEMS = Array.from({ length: 6 }, (_, index) => index);

export function MarqueeBanner({ text }: MarqueeBannerProps) {
  return (
    <div
      className="w-full overflow-hidden py-2 select-none"
      style={{
        backgroundColor: 'var(--dm-marquee-bg)',
        color: 'var(--dm-marquee-text)',
      }}
      aria-label="Anuncio"
    >
      <div className="animate-marquee flex items-center">
        {[0, 1].map((track) => (
          <div key={track} className="flex items-center shrink-0" aria-hidden={track === 1}>
            {REPEATED_ITEMS.map((item) => (
              <span
                key={`${track}-${item}`}
                className="inline-flex items-center gap-2.5 px-6 text-[13px] font-medium tracking-wide whitespace-nowrap shrink-0"
              >
                <Sparkles
                  className="w-3.5 h-3.5 shrink-0 opacity-85"
                  style={{ color: 'var(--dm-marquee-text)' }}
                  aria-hidden="true"
                />
                <span>{text}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

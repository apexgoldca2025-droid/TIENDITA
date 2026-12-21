import { Sparkles } from 'lucide-react';
import { ColorTheme } from '../../data/catalog';
import { TEXT_MAX_LENGTHS } from '../../utils/firebaseHelpers';

interface MarqueeTabProps {
  marqueeText: string;
  theme: ColorTheme;
  onMarqueeTextChange: (nextText: string) => void;
  onThemeChange: (nextTheme: ColorTheme) => void;
}

const MARQUEE_PRESETS: { name: string; bg: string; text: string }[] = [
  { name: 'Oscuro clásico', bg: '#1c1917', text: '#fef3c7' },
  { name: 'Rosa pastel', bg: '#be5b79', text: '#fff1f5' },
  { name: 'Lavanda', bg: '#6d5aa3', text: '#f5f2ff' },
  { name: 'Menta', bg: '#3a7d6d', text: '#ebfff8' },
  { name: 'Durazno', bg: '#b86c4b', text: '#fff3e8' },
  { name: 'Cielo', bg: '#3f769e', text: '#eef7ff' },
];

export function MarqueeTab({
  marqueeText,
  theme,
  onMarqueeTextChange,
  onThemeChange,
}: MarqueeTabProps) {
  const maxLen = TEXT_MAX_LENGTHS.marqueeText;
  const previewText = marqueeText.trim() || 'Escribe el texto de tu barra móvil aquí...';

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-stone-900">Vista previa en vivo</h3>
        <p className="text-xs text-stone-500 mt-0.5">
          Esta barra y el título superior permanecen fijos cuando el cliente baja a ver más productos.
        </p>
        <div
          className="mt-3 w-full overflow-hidden rounded-xl py-2.5 select-none border border-black/5"
          style={{
            backgroundColor: theme.marqueeBg,
            color: theme.marqueeText,
          }}
        >
          <div className="animate-marquee flex items-center">
            {[0, 1].map((track) => (
              <div key={track} className="flex items-center shrink-0" aria-hidden={track === 1}>
                {[0, 1, 2, 3].map((item) => (
                  <span
                    key={`${track}-${item}`}
                    className="inline-flex items-center gap-2 px-5 text-[13px] font-medium tracking-wide whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0 opacity-85" aria-hidden="true" />
                    <span>{previewText}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="admin-marquee-text"
            className="text-xs font-semibold text-stone-800"
          >
            Texto de la barra móvil
          </label>
          <span className="text-[11px] text-stone-400 tabular-nums">
            {marqueeText.length}/{maxLen}
          </span>
        </div>
        <textarea
          id="admin-marquee-text"
          rows={3}
          maxLength={maxLen}
          value={marqueeText}
          onChange={(event) => onMarqueeTextChange(event.target.value)}
          placeholder="Ej: Tortas artesanales frescas cada día · Delivery en toda la ciudad"
          className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-y"
        />
        <p className="text-[11px] text-stone-500">
          Al terminar, pulsa <span className="font-semibold text-stone-700">Guardar en la nube</span> para que se actualice en todos los teléfonos.
        </p>
      </div>

      <div className="pt-4 border-t border-stone-200 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-stone-900">Colores de la barra móvil</h3>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-3 py-2.5 cursor-pointer hover:border-stone-300 transition-colors">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-stone-800">Color de fondo</div>
                <div className="text-[11px] text-stone-400 uppercase">{theme.marqueeBg}</div>
              </div>
              <input
                type="color"
                value={theme.marqueeBg}
                onChange={(event) =>
                  onThemeChange({ ...theme, marqueeBg: event.target.value })
                }
                aria-label="Color de fondo de la barra móvil"
                className="w-9 h-9 rounded-lg border border-stone-200 cursor-pointer shrink-0 bg-transparent p-0.5"
              />
            </label>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-3 py-2.5 cursor-pointer hover:border-stone-300 transition-colors">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-stone-800">Color del texto</div>
                <div className="text-[11px] text-stone-400 uppercase">{theme.marqueeText}</div>
              </div>
              <input
                type="color"
                value={theme.marqueeText}
                onChange={(event) =>
                  onThemeChange({ ...theme, marqueeText: event.target.value })
                }
                aria-label="Color del texto de la barra móvil"
                className="w-9 h-9 rounded-lg border border-stone-200 cursor-pointer shrink-0 bg-transparent p-0.5"
              />
            </label>
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold text-stone-700 block mb-2">
            Combinaciones rápidas
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {MARQUEE_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() =>
                  onThemeChange({
                    ...theme,
                    marqueeBg: preset.bg,
                    marqueeText: preset.text,
                  })
                }
                className="rounded-xl border border-stone-200 px-3 py-2 text-xs font-semibold transition-transform hover:scale-[1.01] cursor-pointer truncate"
                style={{ backgroundColor: preset.bg, color: preset.text }}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

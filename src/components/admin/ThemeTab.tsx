import { ColorTheme, PASTEL_PRESETS } from '../../data/catalog';

interface ThemeTabProps {
  theme: ColorTheme;
  onChange: (nextTheme: ColorTheme) => void;
}

const COLOR_FIELDS: { key: keyof ColorTheme; label: string; hint: string }[] = [
  { key: 'pageBg', label: 'Fondo general de la página', hint: 'Color pastel de fondo' },
  { key: 'cardBg', label: 'Fondo de tarjetas y modales', hint: 'Superficie principal' },
  { key: 'headerBg', label: 'Fondo del encabezado', hint: 'Barra superior' },
  { key: 'marqueeBg', label: 'Fondo del banner móvil', hint: 'Cinta animada' },
  { key: 'marqueeText', label: 'Texto del banner móvil', hint: 'Letras en movimiento' },
  { key: 'primaryColor', label: 'Color principal (botones y precios)', hint: 'Acento principal' },
  { key: 'primarySoftBg', label: 'Fondo suave de selección', hint: 'Tono pastel al elegir' },
  { key: 'secondaryBtnBg', label: 'Fondo de botones oscuros', hint: 'Pedir / Ya pagué' },
  { key: 'secondaryBtnText', label: 'Texto de botones oscuros', hint: 'Contraste botón' },
  { key: 'textPrimary', label: 'Títulos y texto principal', hint: 'Encabezados' },
  { key: 'textMuted', label: 'Textos secundarios', hint: 'Descripciones' },
  { key: 'borderColor', label: 'Bordes de tarjetas e inputs', hint: 'Líneas suaves' },
  { key: 'badgeBg', label: 'Fondo insignia BCV y WhatsApp', hint: 'Etiqueta destacada' },
  { key: 'badgeText', label: 'Texto insignia BCV y WhatsApp', hint: 'Contraste etiqueta' },
];

export function ThemeTab({ theme, onChange }: ThemeTabProps) {
  const updateKey = (key: keyof ColorTheme, value: string) => {
    onChange({ ...theme, [key]: value });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-bold text-stone-900">Paletas pasteles listas</h3>
        <p className="text-xs text-stone-500 mt-0.5">
          Elige una combinación completa y luego ajústala si deseas.
        </p>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {PASTEL_PRESETS.map((preset) => {
            const isActive =
              preset.theme.primaryColor.toLowerCase() === theme.primaryColor.toLowerCase() &&
              preset.theme.pageBg.toLowerCase() === theme.pageBg.toLowerCase();
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ ...preset.theme })}
                aria-pressed={isActive}
                className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'border-stone-900 ring-1 ring-stone-900 bg-stone-50'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  {[
                    preset.theme.pageBg,
                    preset.theme.marqueeBg,
                    preset.theme.primaryColor,
                    preset.theme.primarySoftBg,
                    preset.theme.badgeBg,
                  ].map((swatch, idx) => (
                    <span
                      key={idx}
                      className="w-5 h-5 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: swatch }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <span className="text-xs font-semibold text-stone-800 block">
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-stone-200">
        <h3 className="text-sm font-bold text-stone-900">Personalizar cada color</h3>
        <p className="text-xs text-stone-500 mt-0.5">
          Los cambios se aplican al instante en toda la tienda.
        </p>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COLOR_FIELDS.map((field) => (
            <label
              key={field.key}
              className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-3 py-2.5 cursor-pointer hover:border-stone-300 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-stone-800 truncate">
                  {field.label}
                </div>
                <div className="text-[11px] text-stone-400 truncate">
                  {field.hint} · <span className="uppercase">{theme[field.key]}</span>
                </div>
              </div>
              <input
                type="color"
                value={theme[field.key]}
                onChange={(event) => updateKey(field.key, event.target.value)}
                aria-label={field.label}
                className="w-9 h-9 rounded-lg border border-stone-200 cursor-pointer shrink-0 bg-transparent p-0.5"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

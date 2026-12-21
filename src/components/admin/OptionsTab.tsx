import { FormEvent, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ExtraTopping, SizeOption } from '../../data/catalog';
import { createSlugId } from '../../utils/configHelpers';

interface ToppingsTabProps {
  toppings: ExtraTopping[];
  onChange: (toppings: ExtraTopping[]) => void;
}

export function ToppingsTab({ toppings, onChange }: ToppingsTabProps) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('1.00');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Escribe el nombre del topping.');
      return;
    }
    const parsed = parseFloat(price);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setError('Escribe un precio válido.');
      return;
    }
    setError(null);
    onChange([
      ...toppings,
      {
        id: createSlugId(
          'top',
          name,
          toppings.map((t) => t.id),
        ),
        name: name.trim(),
        priceUsd: Math.round(parsed * 100) / 100,
      },
    ]);
    setName('');
    setPrice('1.00');
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-3"
      >
        <h3 className="text-sm font-bold text-stone-900">Agregar topping / extra</h3>
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_130px] gap-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Ej.: Nutella, Oreo, Almendras"
            aria-label="Nombre del nuevo topping"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          <input
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Precio USD"
            aria-label="Precio del nuevo topping"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
        {error && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Agregar topping</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-stone-900">
          Toppings actuales ({toppings.length})
        </h3>
        {toppings.map((topping) => (
          <div
            key={topping.id}
            className="flex items-center gap-2.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={topping.name}
              onChange={(e) =>
                onChange(
                  toppings.map((t) =>
                    t.id === topping.id ? { ...t, name: e.target.value } : t,
                  ),
                )
              }
              aria-label={`Nombre de topping ${topping.name}`}
              className="flex-1 min-w-0 rounded-lg border border-stone-200 px-2.5 py-1.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-xs font-semibold text-stone-400">+$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={topping.priceUsd}
                onChange={(e) => {
                  const parsed = parseFloat(e.target.value);
                  if (Number.isFinite(parsed) && parsed >= 0) {
                    onChange(
                      toppings.map((t) =>
                        t.id === topping.id ? { ...t, priceUsd: parsed } : t,
                      ),
                    );
                  }
                }}
                aria-label={`Precio de topping ${topping.name}`}
                className="w-20 rounded-lg border border-stone-200 px-2 py-1.5 text-sm font-semibold text-amber-700 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
            </div>
            <button
              type="button"
              onClick={() => onChange(toppings.filter((t) => t.id !== topping.id))}
              aria-label={`Eliminar topping ${topping.name}`}
              className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0 transition-colors"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SizesTabProps {
  sizes: SizeOption[];
  onChange: (sizes: SizeOption[]) => void;
}

export function SizesTab({ sizes, onChange }: SizesTabProps) {
  const [label, setLabel] = useState('');
  const [priceMode, setPriceMode] = useState<'fixed' | 'multiplier'>('fixed');
  const [value, setValue] = useState('35.00');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    if (!label.trim()) {
      setError('Escribe el nombre de la medida o tamaño.');
      return;
    }
    const parsed = parseFloat(value);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setError('Escribe un valor válido.');
      return;
    }
    setError(null);
    const created: SizeOption =
      priceMode === 'fixed'
        ? {
            id: createSlugId(
              'size',
              label,
              sizes.map((s) => s.id),
            ),
            label: label.trim(),
            priceMode: 'fixed',
            multiplier: 1,
            fixedPriceUsd: Math.round(parsed * 100) / 100,
          }
        : {
            id: createSlugId(
              'size',
              label,
              sizes.map((s) => s.id),
            ),
            label: label.trim(),
            priceMode: 'multiplier',
            multiplier: parsed,
          };
    onChange([...sizes, created]);
    setLabel('');
    setValue(priceMode === 'fixed' ? '35.00' : '1.4');
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-3"
      >
        <h3 className="text-sm font-bold text-stone-900">
          Agregar tamaño / medida
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Ej.: 15 onzas o 1 kg"
            aria-label="Nombre de la nueva medida"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          <select
            value={priceMode}
            onChange={(e) => {
              const mode = e.target.value as 'fixed' | 'multiplier';
              setPriceMode(mode);
              setValue(mode === 'fixed' ? '35.00' : '1.4');
            }}
            aria-label="Tipo de precio para la medida"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          >
            <option value="fixed">Precio fijo ($ USD)</option>
            <option value="multiplier">Multiplicador (× base)</option>
          </select>
          <input
            type="number"
            step="0.01"
            min="0"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={priceMode === 'fixed' ? '35.00' : '1.4'}
            aria-label="Precio o multiplicador de la nueva medida"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
        {error && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Agregar medida</span>
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-stone-900">
          Medidas actuales ({sizes.length})
        </h3>
        {sizes.map((size) => (
          <div
            key={size.id}
            className="grid grid-cols-1 sm:grid-cols-[1fr_150px_100px_36px] gap-2 items-center rounded-xl border border-stone-200 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={size.label}
              onChange={(e) =>
                onChange(
                  sizes.map((s) =>
                    s.id === size.id ? { ...s, label: e.target.value } : s,
                  ),
                )
              }
              aria-label={`Nombre de medida ${size.label}`}
              className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-sm font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />

            <select
              value={size.priceMode}
              onChange={(e) => {
                const mode = e.target.value as 'fixed' | 'multiplier';
                onChange(
                  sizes.map((s) =>
                    s.id === size.id
                      ? {
                          ...s,
                          priceMode: mode,
                          fixedPriceUsd:
                            mode === 'fixed' ? (s.fixedPriceUsd ?? 25) : s.fixedPriceUsd,
                        }
                      : s,
                  ),
                );
              }}
              aria-label={`Modo de precio de ${size.label}`}
              className="rounded-lg border border-stone-200 px-2 py-1.5 text-xs text-stone-700 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            >
              <option value="multiplier">Multiplicador (×)</option>
              <option value="fixed">Precio fijo ($)</option>
            </select>

            <input
              type="number"
              step="0.01"
              min="0"
              value={
                size.priceMode === 'fixed'
                  ? (size.fixedPriceUsd ?? 0)
                  : size.multiplier
              }
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                if (!Number.isFinite(parsed) || parsed < 0) return;
                onChange(
                  sizes.map((s) =>
                    s.id === size.id
                      ? s.priceMode === 'fixed'
                        ? { ...s, fixedPriceUsd: parsed }
                        : { ...s, multiplier: parsed }
                      : s,
                  ),
                );
              }}
              aria-label={`Valor de precio de ${size.label}`}
              className="rounded-lg border border-stone-200 px-2 py-1.5 text-sm font-semibold text-amber-700 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />

            <button
              type="button"
              disabled={sizes.length <= 1}
              onClick={() => onChange(sizes.filter((s) => s.id !== size.id))}
              title={sizes.length <= 1 ? 'Debe existir al menos una medida' : 'Eliminar medida'}
              aria-label={`Eliminar medida ${size.label}`}
              className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

import { PagoMovilInfo, StoreTexts } from '../../data/catalog';

interface TextsTabProps {
  texts: StoreTexts;
  bcvRate: number;
  deliveryFeeUsd: number;
  pagoMovil: PagoMovilInfo;
  onTextsChange: (texts: StoreTexts) => void;
  onBcvRateChange: (rate: number) => void;
  onDeliveryFeeChange: (fee: number) => void;
  onPagoMovilChange: (info: PagoMovilInfo) => void;
}

const TEXT_SECTIONS: {
  title: string;
  fields: { key: keyof StoreTexts; label: string; multiline?: boolean }[];
}[] = [
  {
    title: 'Identidad y banner móvil',
    fields: [
      { key: 'brandName', label: 'Nombre de la página' },
      { key: 'marqueeText', label: 'Texto del banner móvil animado', multiline: true },
      { key: 'heroTitle', label: 'Título principal del catálogo' },
      { key: 'heroSubtitle', label: 'Subtítulo del catálogo', multiline: true },
    ],
  },
  {
    title: 'Botones y carrito',
    fields: [
      { key: 'customizeButtonLabel', label: 'Texto botón de cada producto' },
      { key: 'addToOrderButtonLabel', label: 'Texto botón del modal de producto' },
      { key: 'cartTitle', label: 'Título del carrito' },
      { key: 'cartEmptyText', label: 'Mensaje cuando el carrito está vacío' },
    ],
  },
  {
    title: 'Pantalla de pago y WhatsApp',
    fields: [
      { key: 'checkoutTitle', label: 'Título de la pantalla de pago' },
      { key: 'checkoutSubtitle', label: 'Subtítulo de la pantalla de pago' },
      { key: 'paidButtonLabel', label: 'Texto botón de pago realizado' },
      { key: 'referenceModalTitle', label: 'Título ventana 4 últimos dígitos' },
      { key: 'referenceModalSubtitle', label: 'Texto ayuda 4 últimos dígitos' },
      { key: 'validatingTitle', label: 'Título pantalla de validación' },
      { key: 'validatingMessage', label: 'Mensaje de contacto por WhatsApp' },
    ],
  },
];

export function TextsTab({
  texts,
  bcvRate,
  deliveryFeeUsd,
  pagoMovil,
  onTextsChange,
  onBcvRateChange,
  onDeliveryFeeChange,
  onPagoMovilChange,
}: TextsTabProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-4">
        <h3 className="text-sm font-bold text-stone-900">Tasa BCV, delivery y Pago Móvil</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-xs font-semibold text-stone-700">Tasa BCV (Bs/USD)</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={bcvRate}
              onChange={(event) => {
                const parsed = parseFloat(event.target.value);
                if (Number.isFinite(parsed) && parsed > 0) {
                  onBcvRateChange(parsed);
                }
              }}
              className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-stone-700">Costo Delivery ($ USD)</span>
            <input
              type="number"
              step="0.1"
              min="0"
              value={deliveryFeeUsd}
              onChange={(event) => {
                const parsed = parseFloat(event.target.value);
                if (Number.isFinite(parsed) && parsed >= 0) {
                  onDeliveryFeeChange(parsed);
                }
              }}
              className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block">
            <span className="text-xs font-semibold text-stone-700">Banco</span>
            <input
              type="text"
              value={pagoMovil.bank}
              onChange={(event) =>
                onPagoMovilChange({ ...pagoMovil, bank: event.target.value })
              }
              className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-stone-700">Teléfono Pago Móvil</span>
            <input
              type="text"
              value={pagoMovil.phone}
              onChange={(event) =>
                onPagoMovilChange({ ...pagoMovil, phone: event.target.value })
              }
              className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-stone-700">Cédula / RIF</span>
            <input
              type="text"
              value={pagoMovil.documentId}
              onChange={(event) =>
                onPagoMovilChange({ ...pagoMovil, documentId: event.target.value })
              }
              className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </label>
        </div>
      </div>

      {TEXT_SECTIONS.map((section) => (
        <div key={section.title} className="space-y-3 pt-2 border-t border-stone-200 first:border-t-0">
          <h3 className="text-sm font-bold text-stone-900">{section.title}</h3>
          <div className="grid grid-cols-1 gap-3">
            {section.fields.map((field) => (
              <label key={field.key} className="block">
                <span className="text-xs font-semibold text-stone-700">
                  {field.label}
                </span>
                {field.multiline ? (
                  <textarea
                    rows={2}
                    value={texts[field.key]}
                    onChange={(event) =>
                      onTextsChange({ ...texts, [field.key]: event.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-y"
                  />
                ) : (
                  <input
                    type="text"
                    value={texts[field.key]}
                    onChange={(event) =>
                      onTextsChange({ ...texts, [field.key]: event.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                )}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

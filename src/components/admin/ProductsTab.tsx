import { ChangeEvent, FormEvent, useCallback, useRef, useState } from 'react';
import {
  AlertCircle,
  CakeSlice,
  Images,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { CakeItem, SizeOption } from '../../data/catalog';
import {
  createSlugId,
  getEditableProductImages,
  getEffectiveSizePriceUsd,
  isValidImageUrl,
} from '../../utils/configHelpers';
import { uploadGalleryImageWithAI } from '../../utils/imageUpload';
import {
  isLikelyWebpageShareUrl,
  normalizeDirectImageUrl,
} from '../../utils/mediaUrl';
import { ResolvedImg } from '../ResolvedImg';

interface ProductsTabProps {
  products: CakeItem[];
  sizes: SizeOption[];
  onChange: (products: CakeItem[]) => void;
}

export function ProductsTab({ products, sizes, onChange }: ProductsTabProps) {
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('25.00');
  const [newImageUrls, setNewImageUrls] = useState<string[]>(['']);
  const [formError, setFormError] = useState<string | null>(null);
  const [formStatus, setFormStatus] = useState<string | null>(null);
  const [uploadingNew, setUploadingNew] = useState(false);
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null);
  const [productMessages, setProductMessages] = useState<
    Record<string, { type: 'ok' | 'error'; text: string }>
  >({});
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  const newFileInputRef = useRef<HTMLInputElement | null>(null);
  const productFileInputs = useRef<Record<string, HTMLInputElement | null>>({});

  const handlePreviewStatus = useCallback(
    (url: string, status: 'loading' | 'loaded' | 'error') => {
      const key = url.trim();
      if (!key) return;
      setBrokenUrls((prev) => {
        const nextBroken = status === 'error';
        if (Boolean(prev[key]) === nextBroken) return prev;
        if (!nextBroken) {
          const copy = { ...prev };
          delete copy[key];
          return copy;
        }
        return { ...prev, [key]: true };
      });
    },
    [],
  );

  const handleUploadForNewProduct = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadingNew(true);
    setFormError(null);
    setFormStatus('IA procesando imagen y generando enlace URL...');

    try {
      const result = await uploadGalleryImageWithAI(file);
      setNewImageUrls((prev) => {
        const cleaned = prev.filter((u) => u.trim().length > 0);
        return [...cleaned, result.url];
      });
      if (!newName.trim() && result.suggestedName) {
        setNewName(result.suggestedName);
      }
      if (!newDesc.trim() && result.suggestedDescription) {
        setNewDesc(result.suggestedDescription);
      }
      setFormStatus(
        result.aiUsed
          ? 'Imagen subida con IA y convertida en enlace URL listo para publicar.'
          : result.aiWarning
            ? `Imagen convertida en enlace URL. (${result.aiWarning})`
            : 'Imagen subida y convertida en enlace URL.',
      );
    } catch (error) {
      setFormStatus(null);
      setFormError(
        error instanceof Error
          ? error.message
          : 'No se pudo subir la imagen desde la galería.',
      );
    } finally {
      setUploadingNew(false);
    }
  };

  const handleUploadForExistingProduct = async (
    product: CakeItem,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadingProductId(product.id);
    setProductMessages((prev) => ({
      ...prev,
      [product.id]: {
        type: 'ok',
        text: 'IA creando enlace URL de tu imagen...',
      },
    }));

    try {
      const result = await uploadGalleryImageWithAI(file);
      const currentImages = getEditableProductImages(product).filter(
        (u) => u.trim().length > 0,
      );
      const nextList = [...currentImages, result.url];
      updateProductImageList(product, nextList);

      setProductMessages((prev) => ({
        ...prev,
        [product.id]: {
          type: 'ok',
          text: result.aiUsed
            ? 'Foto convertida en URL con IA. Pulsa "Guardar en la nube" para publicarla.'
            : 'Foto convertida en URL. Pulsa "Guardar en la nube" para publicarla.',
        },
      }));
    } catch (error) {
      setProductMessages((prev) => ({
        ...prev,
        [product.id]: {
          type: 'error',
          text:
            error instanceof Error
              ? error.message
              : 'No se pudo subir la imagen desde la galería.',
        },
      }));
    } finally {
      setUploadingProductId(null);
    }
  };

  const handleAddProduct = (event: FormEvent) => {
    event.preventDefault();
    if (!newName.trim()) {
      setFormError('Escribe el nombre del producto.');
      return;
    }
    const price = parseFloat(newPrice);
    if (!Number.isFinite(price) || price < 0) {
      setFormError('Escribe un precio base válido.');
      return;
    }
    const invalidUrl = newImageUrls.find((url) => !isValidImageUrl(url));
    if (invalidUrl !== undefined) {
      setFormError(
        'Cada URL de imagen debe iniciar con https://, http:// o /.',
      );
      return;
    }
    const cleanedUrls = newImageUrls
      .map((url) => normalizeDirectImageUrl(url))
      .filter(Boolean);
    setFormError(null);
    setFormStatus(null);
    const created: CakeItem = {
      id: createSlugId(
        'prod',
        newName,
        products.map((p) => p.id),
      ),
      name: newName.trim(),
      description: newDesc.trim() || 'Torta artesanal fresca hecha por encargo.',
      basePriceUsd: Math.round(price * 100) / 100,
      imageUrl: cleanedUrls[0] ?? '',
      imageUrls: cleanedUrls,
    };
    onChange([created, ...products]);
    setNewName('');
    setNewDesc('');
    setNewPrice('25.00');
    setNewImageUrls(['']);
  };

  const updateProduct = (id: string, patch: Partial<CakeItem>) => {
    onChange(products.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const updateProductImageList = (product: CakeItem, nextList: string[]) => {
    const normalizedList = nextList.map((u) => normalizeDirectImageUrl(u));
    const firstNonEmpty = normalizedList.find(Boolean) ?? '';
    updateProduct(product.id, {
      imageUrl: firstNonEmpty,
      imageUrls: nextList,
    });
  };

  const updateSizeOverride = (
    product: CakeItem,
    sizeId: string,
    rawValue: string,
  ) => {
    const nextOverrides = { ...(product.sizePrices ?? {}) };
    if (rawValue.trim() === '') {
      delete nextOverrides[sizeId];
    } else {
      const parsed = parseFloat(rawValue);
      if (Number.isFinite(parsed) && parsed >= 0) {
        nextOverrides[sizeId] = Math.round(parsed * 100) / 100;
      }
    }
    updateProduct(product.id, { sizePrices: nextOverrides });
  };

  const removeProduct = (id: string) => {
    onChange(products.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAddProduct}
        className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-stone-900">
            Agregar nuevo producto
          </h3>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>Galería → URL con IA</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="Nombre (o se sugiere al subir foto)"
            aria-label="Nombre del nuevo producto"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          <input
            type="number"
            step="0.01"
            min="0"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="Precio base ($ USD)"
            aria-label="Precio base del nuevo producto"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
        <input
          type="text"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          placeholder="Descripción breve (o se genera con IA al subir la foto)"
          aria-label="Descripción del nuevo producto"
          className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
        />

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
              <Images className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
              <span>Imágenes del producto (galería o URLs)</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                ref={newFileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handleUploadForNewProduct(e)}
                className="hidden"
                aria-label="Seleccionar imagen desde la galería para nuevo producto"
              />
              <button
                type="button"
                onClick={() => newFileInputRef.current?.click()}
                disabled={uploadingNew}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-[11px] font-semibold cursor-pointer transition-colors"
              >
                {uploadingNew ? (
                  <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{uploadingNew ? 'Procesando IA...' : 'Subir de galería'}</span>
              </button>
              <button
                type="button"
                onClick={() => setNewImageUrls((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-stone-200 bg-white hover:bg-stone-100 text-[11px] font-semibold text-stone-700 cursor-pointer transition-colors"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                <span>Otra URL</span>
              </button>
            </div>
          </div>

          {newImageUrls.map((url, idx) => {
            const trimmedUrl = url.trim();
            const showBrokenHint =
              Boolean(trimmedUrl) &&
              (brokenUrls[trimmedUrl] || isLikelyWebpageShareUrl(trimmedUrl));
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center gap-2">
                  {trimmedUrl && (
                    <div className="w-10 h-8 rounded-lg overflow-hidden bg-stone-100 border border-stone-200/70 shrink-0 flex items-center justify-center">
                      <ResolvedImg
                        src={trimmedUrl}
                        alt={`Vista previa ${idx + 1}`}
                        onStatusChange={(status) =>
                          handlePreviewStatus(trimmedUrl, status)
                        }
                        fallback={
                          <AlertCircle
                            className="w-4 h-4 text-amber-600"
                            aria-hidden="true"
                          />
                        }
                      />
                    </div>
                  )}
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => {
                      const next = [...newImageUrls];
                      next[idx] = e.target.value;
                      setNewImageUrls(next);
                      if (formError) setFormError(null);
                    }}
                    onBlur={(e) => {
                      const normalized = normalizeDirectImageUrl(e.target.value);
                      if (normalized !== e.target.value) {
                        const next = [...newImageUrls];
                        next[idx] = normalized;
                        setNewImageUrls(next);
                      }
                    }}
                    placeholder={`URL imagen ${idx + 1} (o sube una foto desde tu galería)`}
                    aria-label={`URL de imagen ${idx + 1} del nuevo producto`}
                    className="flex-1 min-w-0 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                  {newImageUrls.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setNewImageUrls((prev) =>
                          prev.filter((_, i) => i !== idx),
                        )
                      }
                      aria-label={`Quitar URL ${idx + 1} del nuevo producto`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {showBrokenHint && (
                  <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1">
                    Este enlace no carga una imagen directa (parece ser una página web). Usa el botón «Subir de galería» o copia el enlace directo de la imagen (.jpg, .png o .webp).
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {formStatus && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 rounded-xl">
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{formStatus}</span>
          </p>
        )}

        {formError && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {formError}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold cursor-pointer transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Agregar producto</span>
        </button>
      </form>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-stone-900">
          Productos actuales ({products.length})
        </h3>
        {products.length === 0 && (
          <p className="text-sm text-stone-400 text-center py-6">
            No hay productos en el catálogo. Agrega uno arriba.
          </p>
        )}
        {products.map((product) => {
          const editableImages = getEditableProductImages(product);
          const previewUrl =
            editableImages.map((u) => u.trim()).find(Boolean) ?? '';
          const activeCount = editableImages.filter((u) => u.trim()).length;
          const isUploadingThis = uploadingProductId === product.id;
          const msg = productMessages[product.id];

          return (
            <div
              key={product.id}
              className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="relative w-20 h-16 rounded-xl overflow-hidden bg-stone-100 shrink-0 flex items-center justify-center border border-stone-200/70">
                  {previewUrl ? (
                    <ResolvedImg
                      src={previewUrl}
                      alt={product.name}
                      fallback={
                        <CakeSlice
                          className="w-6 h-6 text-stone-400"
                          aria-hidden="true"
                        />
                      }
                    />
                  ) : (
                    <CakeSlice
                      className="w-6 h-6 text-stone-400"
                      aria-hidden="true"
                    />
                  )}
                  {activeCount > 1 && (
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-stone-950/70 text-[10px] font-bold text-white tabular-nums">
                      {activeCount}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-2">
                  <input
                    type="text"
                    value={product.name}
                    onChange={(e) =>
                      updateProduct(product.id, { name: e.target.value })
                    }
                    aria-label={`Nombre de ${product.name}`}
                    className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-sm font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={product.basePriceUsd}
                    onChange={(e) => {
                      const parsed = parseFloat(e.target.value);
                      if (Number.isFinite(parsed) && parsed >= 0) {
                        updateProduct(product.id, { basePriceUsd: parsed });
                      }
                    }}
                    aria-label={`Precio base de ${product.name}`}
                    className="rounded-lg border border-stone-200 px-2.5 py-1.5 text-sm font-semibold text-amber-700 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeProduct(product.id)}
                  aria-label={`Eliminar ${product.name}`}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0 transition-colors"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <input
                type="text"
                value={product.description}
                onChange={(e) =>
                  updateProduct(product.id, { description: e.target.value })
                }
                placeholder="Descripción"
                aria-label={`Descripción de ${product.name}`}
                className="w-full rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />

              {/* Multi-image gallery uploader + URL list editor */}
              <div className="pt-2 border-t border-stone-100 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-stone-600">
                    <Images className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Galería de imágenes ({activeCount})</span>
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      ref={(el) => {
                        productFileInputs.current[product.id] = el;
                      }}
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handleUploadForExistingProduct(product, e)}
                      className="hidden"
                      aria-label={`Subir imagen desde galería para ${product.name}`}
                    />
                    <button
                      type="button"
                      onClick={() => productFileInputs.current[product.id]?.click()}
                      disabled={isUploadingThis}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      {isUploadingThis ? (
                        <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                      ) : (
                        <Upload className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{isUploadingThis ? 'Subiendo...' : 'Subir de galería'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateProductImageList(product, [...editableImages, ''])
                      }
                      aria-label={`Agregar imagen a ${product.name}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-stone-200 bg-stone-50 hover:bg-stone-100 text-[11px] font-semibold text-stone-700 cursor-pointer transition-colors"
                    >
                      <Plus className="w-3 h-3" aria-hidden="true" />
                      <span>Agregar URL</span>
                    </button>
                  </div>
                </div>

                {msg && (
                  <p
                    className={`text-[11px] font-medium px-2.5 py-1 rounded-lg ${
                      msg.type === 'error'
                        ? 'text-red-600 bg-red-50'
                        : 'text-emerald-700 bg-emerald-50'
                    }`}
                  >
                    {msg.text}
                  </p>
                )}

                {editableImages.length === 0 ? (
                  <p className="text-xs text-stone-400 italic">
                    Sin imágenes. Sube una foto desde tu galería o pega una URL.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {editableImages.map((url, idx) => {
                      const trimmedUrl = url.trim();
                      const showBrokenHint =
                        Boolean(trimmedUrl) &&
                        (brokenUrls[trimmedUrl] ||
                          isLikelyWebpageShareUrl(trimmedUrl));
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-8 rounded-lg overflow-hidden bg-stone-100 border border-stone-200/70 shrink-0 flex items-center justify-center">
                              {trimmedUrl ? (
                                <ResolvedImg
                                  src={trimmedUrl}
                                  alt={`${product.name} ${idx + 1}`}
                                  onStatusChange={(status) =>
                                    handlePreviewStatus(trimmedUrl, status)
                                  }
                                  fallback={
                                    <AlertCircle
                                      className="w-3.5 h-3.5 text-amber-600"
                                      aria-hidden="true"
                                    />
                                  }
                                />
                              ) : (
                                <CakeSlice
                                  className="w-3.5 h-3.5 text-stone-400"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <input
                              type="text"
                              value={url}
                              onChange={(e) => {
                                const next = [...editableImages];
                                next[idx] = e.target.value;
                                updateProductImageList(product, next);
                              }}
                              onBlur={(e) => {
                                const normalized = normalizeDirectImageUrl(
                                  e.target.value,
                                );
                                if (normalized !== e.target.value) {
                                  const next = [...editableImages];
                                  next[idx] = normalized;
                                  updateProductImageList(product, next);
                                }
                              }}
                              placeholder={`URL de imagen ${idx + 1} (https://...)`}
                              aria-label={`URL de imagen ${idx + 1} de ${product.name}`}
                              className="flex-1 min-w-0 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs text-stone-700 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateProductImageList(
                                  product,
                                  editableImages.filter((_, i) => i !== idx),
                                )
                              }
                              title={`Eliminar imagen ${idx + 1}`}
                              aria-label={`Eliminar imagen ${idx + 1} de ${product.name}`}
                              className="w-7 h-7 rounded-full flex items-center justify-center text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          {showBrokenHint && (
                            <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1">
                              Este enlace no es una imagen directa (parece ser una página web). Usa «Subir de galería» o pega el enlace directo que termine en .jpg, .png o .webp.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {sizes.length > 0 && (
                <div className="pt-2 border-t border-stone-100">
                  <p className="text-[11px] font-medium text-stone-500 mb-1.5">
                    Precios por medida ($ USD — deja vacío para usar el cálculo
                    automático)
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {sizes.map((size) => {
                      const customValue = product.sizePrices?.[size.id];
                      const autoValue = getEffectiveSizePriceUsd(
                        { basePriceUsd: product.basePriceUsd },
                        size,
                      );
                      return (
                        <label key={size.id} className="block">
                          <span className="text-[11px] text-stone-600 truncate block">
                            {size.label}
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={customValue ?? ''}
                            placeholder={`Auto $${autoValue.toFixed(2)}`}
                            onChange={(e) =>
                              updateSizeOverride(
                                product,
                                size.id,
                                e.target.value,
                              )
                            }
                            aria-label={`Precio de ${product.name} en ${size.label}`}
                            className="mt-0.5 w-full rounded-lg border border-stone-200 px-2 py-1 text-xs text-stone-900 placeholder:text-stone-400 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

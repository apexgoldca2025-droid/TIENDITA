import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, PRODUCT_MEDIA_COLLECTION } from '../firebase';

export type SupportedImageMime = 'image/jpeg' | 'image/webp' | 'image/png';

const MAX_DIMENSION = 960;
const MAX_BASE64_BYTES = 340_000;

export function slugifyFilename(input: string): string {
  const base = input.replace(/\.[^.]+$/, '');
  const cleaned = base
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  return cleaned || 'torta';
}

export function mimeTypeToExt(mimeType: SupportedImageMime): string {
  if (mimeType === 'image/webp') return 'webp';
  if (mimeType === 'image/png') return 'png';
  return 'jpg';
}

export function buildMediaId(slug: string, uniqueSuffix?: string): string {
  const safeSlug = slugifyFilename(slug);
  const suffix =
    uniqueSuffix ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const safeSuffix = suffix.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
  return `${safeSlug}-${safeSuffix}`.slice(0, 100);
}

export function buildMediaUrl(mediaId: string, mimeType: SupportedImageMime): string {
  return `/api/media/${mediaId}.${mimeTypeToExt(mimeType)}`;
}

async function loadImageElement(file: File): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      img.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function compressImageForCloud(file: File): Promise<{
  mimeType: SupportedImageMime;
  dataBase64: string;
}> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecciona un archivo de imagen válido (JPG, PNG o WebP).');
  }

  const img = await loadImageElement(file);
  let targetW = img.naturalWidth || img.width;
  let targetH = img.naturalHeight || img.height;
  if (targetW <= 0 || targetH <= 0) {
    throw new Error('La imagen no tiene dimensiones válidas.');
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(targetW, targetH));
  targetW = Math.max(1, Math.round(targetW * scale));
  targetH = Math.max(1, Math.round(targetH * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('El navegador no pudo procesar la imagen.');
  }

  let quality = 0.82;
  let mimeType: SupportedImageMime = 'image/jpeg';

  // Iteratively compress/downscale if needed so Firestore doc stays compact (< 340 KB base64)
  for (let attempt = 0; attempt < 5; attempt++) {
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const dataUrl = canvas.toDataURL(mimeType, quality);
    const commaIdx = dataUrl.indexOf(',');
    const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
    if (base64.length >= 32 && base64.length <= MAX_BASE64_BYTES) {
      return { mimeType, dataBase64: base64 };
    }

    quality = Math.max(0.45, quality - 0.12);
    targetW = Math.max(320, Math.round(targetW * 0.82));
    targetH = Math.max(320, Math.round(targetH * 0.82));
  }

  throw new Error('La imagen es demasiado pesada. Intenta con una foto más pequeña.');
}

export interface UploadedImageResult {
  url: string;
  mediaId: string;
  suggestedName: string;
  suggestedDescription: string;
  aiUsed: boolean;
  aiWarning?: string;
}

export async function uploadGalleryImageWithAI(file: File): Promise<UploadedImageResult> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Debes iniciar sesión como administrador para subir imágenes.');
  }

  // 1. Compress image client-side so it loads fast and stays compact in Firebase
  const { mimeType, dataBase64 } = await compressImageForCloud(file);

  // 2. Ask server-side Gemini AI to inspect the cake photo & generate a clean URL slug + name + description
  let slug = slugifyFilename(file.name);
  let suggestedName = '';
  let suggestedDescription = '';
  let aiUsed = false;
  let aiWarning: string | undefined;

  try {
    const aiRes = await fetch('/api/ai/analyze-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mimeType, dataBase64 }),
    });
    const aiJson = (await aiRes.json().catch(() => ({}))) as {
      slug?: string;
      suggestedName?: string;
      suggestedDescription?: string;
      error?: string;
    };

    if (aiRes.ok && aiJson.slug) {
      slug = slugifyFilename(aiJson.slug);
      suggestedName = typeof aiJson.suggestedName === 'string' ? aiJson.suggestedName : '';
      suggestedDescription =
        typeof aiJson.suggestedDescription === 'string' ? aiJson.suggestedDescription : '';
      aiUsed = true;
    } else if (aiRes.status !== 404 && aiRes.status !== 405 && aiJson.error) {
      aiWarning = aiJson.error;
    }
  } catch {
    // On static hosts without the Express server, continue uploading straight to Firestore
  }

  // 3. Persist compressed image in Firestore /productMedia/{mediaId} (immutable, admin-only create)
  const mediaId = buildMediaId(slug);
  await setDoc(doc(db, PRODUCT_MEDIA_COLLECTION, mediaId), {
    mimeType,
    dataBase64,
    slug,
    createdAt: serverTimestamp(),
    createdBy: currentUser.uid,
  });

  // 4. Return portable real HTTP image URL served by /api/media/:filename
  const url = buildMediaUrl(mediaId, mimeType);
  return {
    url,
    mediaId,
    suggestedName,
    suggestedDescription,
    aiUsed,
    aiWarning,
  };
}

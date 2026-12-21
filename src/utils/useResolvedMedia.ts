import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db, PRODUCT_MEDIA_COLLECTION } from '../firebase';
import { extractMediaIdFromUrl, normalizeDirectImageUrl } from './mediaUrl';

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/webp', 'image/png']);
const resolvedDataUrlCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string | null>>();

export function fetchMediaDataUrl(mediaId: string): Promise<string | null> {
  const cached = resolvedDataUrlCache.get(mediaId);
  if (cached) return Promise.resolve(cached);

  const existing = inFlightRequests.get(mediaId);
  if (existing) return existing;

  const task = getDoc(doc(db, PRODUCT_MEDIA_COLLECTION, mediaId))
    .then((snap) => {
      if (!snap.exists()) return null;
      const data = snap.data();
      const mimeType = typeof data.mimeType === 'string' ? data.mimeType : '';
      const dataBase64 = typeof data.dataBase64 === 'string' ? data.dataBase64 : '';
      if (!ALLOWED_MIMES.has(mimeType) || !dataBase64) return null;
      const dataUrl = `data:${mimeType};base64,${dataBase64}`;
      resolvedDataUrlCache.set(mediaId, dataUrl);
      return dataUrl;
    })
    .catch((error) => {
      console.error('Error loading cloud media:', mediaId, error);
      return null;
    })
    .finally(() => {
      inFlightRequests.delete(mediaId);
    });

  inFlightRequests.set(mediaId, task);
  return task;
}

export interface ResolvedMediaState {
  src: string | null;
  loading: boolean;
  notFound: boolean;
}

export function useResolvedMedia(rawUrl: string): ResolvedMediaState {
  const trimmed = rawUrl.trim();
  const mediaId = extractMediaIdFromUrl(trimmed);
  const directUrl = mediaId ? null : normalizeDirectImageUrl(trimmed);

  const [state, setState] = useState<ResolvedMediaState>(() => {
    if (!trimmed) return { src: null, loading: false, notFound: false };
    if (!mediaId) return { src: directUrl, loading: false, notFound: false };
    const cached = resolvedDataUrlCache.get(mediaId);
    if (cached) return { src: cached, loading: false, notFound: false };
    return { src: null, loading: true, notFound: false };
  });

  useEffect(() => {
    if (!trimmed) {
      setState({ src: null, loading: false, notFound: false });
      return;
    }

    if (!mediaId) {
      setState({ src: directUrl, loading: false, notFound: false });
      return;
    }

    const cached = resolvedDataUrlCache.get(mediaId);
    if (cached) {
      setState({ src: cached, loading: false, notFound: false });
      return;
    }

    let cancelled = false;
    setState({ src: null, loading: true, notFound: false });

    void fetchMediaDataUrl(mediaId).then((dataUrl) => {
      if (cancelled) return;
      if (dataUrl) {
        setState({ src: dataUrl, loading: false, notFound: false });
      } else {
        // Fallback to raw URL in case the app is served by a custom backend proxy
        setState({ src: null, loading: false, notFound: true });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [trimmed, mediaId, directUrl]);

  return state;
}

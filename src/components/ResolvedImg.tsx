import { useEffect, useState } from 'react';
import { useResolvedMedia } from '../utils/useResolvedMedia';

interface ResolvedImgProps {
  src: string;
  alt: string;
  className?: string;
  draggable?: boolean;
  onStatusChange?: (status: 'loading' | 'loaded' | 'error') => void;
  fallback: React.ReactNode;
}

export function ResolvedImg({
  src,
  alt,
  className = 'w-full h-full object-cover',
  draggable = false,
  onStatusChange,
  fallback,
}: ResolvedImgProps) {
  const { src: resolvedSrc, loading, notFound } = useResolvedMedia(src);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc, src]);

  useEffect(() => {
    if (!onStatusChange) return;
    if (loading) {
      onStatusChange('loading');
    } else if (notFound || imgFailed || !resolvedSrc) {
      onStatusChange('error');
    }
  }, [loading, notFound, imgFailed, resolvedSrc, onStatusChange]);

  if (loading) {
    return (
      <div
        className="w-full h-full animate-pulse"
        style={{ backgroundColor: 'var(--dm-primary-soft, #f5f5f4)' }}
        aria-label={`Cargando ${alt}`}
      />
    );
  }

  if (notFound || imgFailed || !resolvedSrc) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onLoad={() => onStatusChange?.('loaded')}
      onError={() => {
        setImgFailed(true);
        onStatusChange?.('error');
      }}
      className={className}
    />
  );
}

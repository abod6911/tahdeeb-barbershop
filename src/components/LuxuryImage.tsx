import React, { useEffect, useRef, useState } from 'react';
import { Scissors } from 'lucide-react';
import { resolveAssetUrl } from '../utils/assetUrl';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
  width?: number;
  height?: number;
  decorative?: boolean;
}

export const LuxuryImage: React.FC<LuxuryImageProps> = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  priority = false,
  width = 800,
  height = 1066,
  decorative = false,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Small thumbnails & avatars load eagerly so tab switches never show blank boxes
  const shouldEagerLoad = priority || width <= 300;

  const resolvedSrc = resolveAssetUrl(src);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [resolvedSrc]);

  if (failed || !src) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#1E1E22] via-[#121214] to-[#2B0E0A] ${containerClassName} ${className}`}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : alt}
        aria-hidden={decorative ? true : undefined}
      >
        <Scissors className="relative h-7 w-7 text-white/25" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[var(--bg-subtle)] ${containerClassName}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[var(--bg-surface)] via-[var(--bg-elevated)] to-[var(--bg-subtle)]"
        />
      )}
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={decorative ? '' : alt}
        aria-hidden={decorative ? true : undefined}
        width={width}
        height={height}
        loading={shouldEagerLoad ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
};

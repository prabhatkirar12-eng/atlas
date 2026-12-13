import { useEffect, useState } from 'react';
import { Globe2 } from 'lucide-react';
import { fetchWikimediaImageInfo, WikimediaMediaMeta } from '../utils/wikimediaService';

interface ResilientGeoImageProps {
  fallbackSrc: string;
  wikimediaFileTitle?: string;
  alt: string;
  className?: string;
  onMetaLoaded?: (meta: WikimediaMediaMeta) => void;
}

export function ResilientGeoImage({
  fallbackSrc,
  wikimediaFileTitle,
  alt,
  className = 'w-full h-full object-cover',
  onMetaLoaded,
}: ResilientGeoImageProps) {
  const [src, setSrc] = useState<string>(fallbackSrc);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setSrc(fallbackSrc);
    setLoaded(false);
    setFailed(false);

    if (wikimediaFileTitle) {
      fetchWikimediaImageInfo(wikimediaFileTitle).then((meta) => {
        if (!active || !meta?.imageUrl) return;
        setSrc(meta.imageUrl);
        onMetaLoaded?.(meta);
      });
    }

    return () => {
      active = false;
    };
  }, [fallbackSrc, wikimediaFileTitle]);

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center clay-tint-lavender text-[#645C58] dark:text-[#A9A29B]">
        <Globe2 className="w-7 h-7 mb-2 opacity-65 text-[#9E5964] dark:text-[#D9929D]" />
        <span className="text-xs leading-snug max-w-[24ch]">{alt}</span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#EFE8DE] dark:bg-[#1E1F25] animate-pulse"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`${className} transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (src !== fallbackSrc) {
            setSrc(fallbackSrc);
          } else {
            setFailed(true);
          }
        }}
      />
    </div>
  );
}

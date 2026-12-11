import { useState } from 'react';
import { Shirt } from 'lucide-react';
import type { SwatchToneClass } from '../types/store';

interface ProductImageProps {
  src: string;
  alt: string;
  label?: string;
  className?: string;
  toneClass?: SwatchToneClass;
  backdropClassName?: string;
}

export function ProductImage({
  src,
  alt,
  label,
  className = 'object-cover object-center',
  toneClass = 'tone-obsidian',
  backdropClassName = 'studio-backdrop',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center ${backdropClassName}`}
      >
        <Shirt className="h-9 w-9 text-white/40" strokeWidth={1.25} aria-hidden="true" />
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/70">
          {label ?? alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden ${backdropClassName}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full transition-[transform,filter] duration-300 ease-out ${className} ${toneClass}`}
      />
    </div>
  );
}

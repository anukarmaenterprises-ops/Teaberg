import { useState } from 'react';
import { Coffee } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
  caption?: string;
  showCaption?: boolean;
  darkSurface?: boolean;
}

export function SmartImage({
  src,
  alt,
  className = '',
  aspectClass = '',
  priority = false,
  caption,
  showCaption = false,
  darkSurface = false,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  const isFullHeight = aspectClass.includes('h-full');

  return (
    <figure className={isFullHeight ? 'flex flex-col w-full h-full' : 'w-full'}>
      <div className={`relative overflow-hidden ${isFullHeight ? 'flex-1 ' : ''}${aspectClass}`}>
        {!failed ? (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out ${className}`}
          />
        ) : (
          <div
            className="w-full h-full min-h-[220px] flex flex-col items-center justify-center p-6 text-center bg-[#173B2D] text-[#F8F3E7]"
            role="img"
            aria-label={alt}
          >
            <Coffee className="w-7 h-7 text-[#E7B85E] mb-3" aria-hidden="true" />
            <p className="font-serif text-lg tracking-tight">TeaBerg</p>
            <p className="text-xs text-[#A7B5A1] mt-1 max-w-xs">{alt}</p>
          </div>
        )}
      </div>
      {showCaption && caption && (
        <figcaption
          className={`mt-2 text-xs leading-relaxed ${
            darkSurface ? 'text-[#A7B5A1]' : 'text-[#4A5A50]'
          }`}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

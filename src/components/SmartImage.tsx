import { useState } from 'react';
import { ImageIcon } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  /** Relación de aspecto para el placeholder skeleton, p.ej. 'aspect-square'. */
  aspect?: string;
}

/**
 * Imagen con skeleton mientras carga, lazy loading nativo y placeholder
 * elegante si el recurso no existe o falla.
 */
export function SmartImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  eager = false,
  aspect = 'aspect-square',
}: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-surface-100 ${aspect} ${className}`}>
      {!loaded && !errored && <div className={`skeleton absolute inset-0 ${aspect}`} />}

      {errored ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-100 text-surface-400">
          <ImageIcon className="h-8 w-8" strokeWidth={1.5} />
          <span className="text-[11px] font-medium">Imagen no disponible</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`h-full w-full object-cover transition-all duration-700 ${
            loaded ? 'scale-100 opacity-100 blur-0' : 'scale-105 opacity-0 blur-md'
          } ${imgClassName}`}
        />
      )}
    </div>
  );
}

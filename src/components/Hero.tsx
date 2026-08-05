import { useEffect, useRef, useState } from 'react';
import { Clock, MapPin, CreditCard } from 'lucide-react';
import type { Store } from '@/models/catalog';
import { heroVideoUrl, storeImageUrl } from '@/services/catalog';
import { formatScheduleRange, isOpenNow, todaySchedule } from '@/utils/format';

interface HeroProps {
  store: Store;
  onOpenLocation?: () => void;
}

/**
 * Hero con video de fondo (hero_optimizado.mp4) y respaldo en la imagen
 * del negocio si el video no existe o falla. Sin botones dentro del Hero.
 */
export function Hero({ store, onOpenLocation }: HeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoOk, setVideoOk] = useState(true);
  const open = isOpenNow(store);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const play = () => v.play().catch(() => setVideoOk(false));
    if (v.readyState >= 2) play();
    else v.addEventListener('loadeddata', play, { once: true });
    return () => v.removeEventListener('loadeddata', play);
  }, []);

  return (
    <section className="relative h-[51dvh] min-h-[340px] w-full overflow-hidden bg-surface-900">
      {videoOk ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          poster={storeImageUrl(store.store_id)}
          onError={() => setVideoOk(false)}
          className="absolute inset-0 h-full w-full object-contain"
        >
          <source src={heroVideoUrl()} type="video/mp4" />
        </video>
      ) : (
        <img
          src={storeImageUrl(store.store_id)}
          alt={store.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Overlay oscuro suave para legibilidad del texto */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/20" />

      {/* Contenido */}
      <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-6 pt-16 sm:px-8 sm:pb-8">
        <div className="animate-fadeInUp">
          <span
            className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur ${
              open ? 'bg-accent-500/90 text-white' : 'bg-surface-800/80 text-surface-100'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${open ? 'bg-white' : 'bg-surface-400'}`} />
            {open ? 'Abierto ahora' : 'Cerrado'}
          </span>

          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight text-white drop-shadow-lg sm:text-4xl lg:text-5xl">
            {store.name}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/90 sm:text-base">
            {store.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/90">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {formatScheduleRange(todaySchedule(store))}
            </span>
            {store.payment_methods && (
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="h-4 w-4" />
                {store.payment_methods}
              </span>
            )}
            {store.google_maps && (
              <button
                onClick={onOpenLocation}
                className="inline-flex items-center gap-1.5 underline-offset-2 hover:underline"
              >
                <MapPin className="h-4 w-4" />
                Cómo llegar
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

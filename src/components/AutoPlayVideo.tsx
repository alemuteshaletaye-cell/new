import { useEffect, useRef, type VideoHTMLAttributes } from 'react';

interface AutoPlayVideoProps extends VideoHTMLAttributes<HTMLVideoElement> {
  src: string;
  poster?: string;
}

/**
 * Reliable cross-browser autoplay <video> wrapper.
 * Works around React 19's initial DOM `muted` attribute quirk on Safari/Chrome/iOS
 * and retries muted playback on `canplay` and first user interaction.
 */
export function AutoPlayVideo({
  src,
  poster,
  className = '',
  loop = true,
  controls = false,
  ...rest
}: AutoPlayVideoProps) {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.defaultMuted = true;
    el.muted = true;
    el.playsInline = true;
    el.setAttribute('muted', '');
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');

    const tryPlay = () => {
      if (!el.paused) return;
      el.muted = true;
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Wait for canplay or user gesture
        });
      }
    };

    tryPlay();
    el.addEventListener('loadeddata', tryPlay);
    el.addEventListener('canplay', tryPlay);

    const onFirstGesture = () => {
      tryPlay();
      window.removeEventListener('pointerdown', onFirstGesture);
    };
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });

    return () => {
      el.removeEventListener('loadeddata', tryPlay);
      el.removeEventListener('canplay', tryPlay);
      window.removeEventListener('pointerdown', onFirstGesture);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      poster={poster}
      autoPlay
      muted
      loop={loop}
      playsInline
      controls={controls}
      preload="metadata"
      className={className}
      {...rest}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}

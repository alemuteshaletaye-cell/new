import { useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface SpatialCursorProps {
  enabled: boolean;
}

export function SpatialCursor({ enabled }: SpatialCursorProps) {
  const { t } = useLanguage();
  const curRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return;

    const el = curRef.current;
    if (!el) return;

    let tx = window.innerWidth * 0.5;
    let ty = window.innerHeight * 0.5;
    let x = tx;
    let y = ty;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };

    const onDown = () => {
      el.dataset.down = '1';
    };

    const onUp = () => {
      el.dataset.down = '0';
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const insideHero = Boolean(target.closest('[data-hero-spatial]'));
      if (
        !insideHero ||
        target.closest('[data-drawer-surface]') ||
        target.closest('[data-site-nav]')
      ) {
        el.style.opacity = '0';
        el.dataset.mode = '';
        return;
      }
      el.style.opacity = '1';

      if (target.closest('button, a, input, select')) {
        el.dataset.mode = 'btn';
      } else if (target.closest('[data-arc-card]')) {
        el.dataset.mode = 'try';
      } else if (target.closest('[data-stage]')) {
        el.dataset.mode = 'drag';
      } else {
        el.dataset.mode = '';
      }
    };

    const tick = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseover', onOver, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseover', onOver);
      cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  return (
    <div
      ref={curRef}
      className={`cur ${enabled ? 'enabled' : ''}`}
      data-mode=""
      data-down="0"
      aria-hidden="true"
    >
      <div className="cur-ring" />
      <div className="cur-dot" />
      <span className="cur-label cur-try">{t('TRY ON', 'ይሞክሩ')}</span>
      <span className="cur-label cur-drag">{t('DRAG', 'ያንሸራትቱ')}</span>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  SHOWROOM_BACKDROP,
  WANAW_INTRO_POSTER,
  WANAW_INTRO_VIDEO,
  WANAW_KITS,
  WANAW_POSTER_KITS,
} from '../data/wanawKits';
import { WanawLogo } from './WanawLogo';

interface IntroMatchPreloaderProps {
  onComplete: () => void;
  reducedMotion?: boolean;
}

const MATCH_CHAPTERS = [
  { id: 'kickoff', label: 'Kickoff', labelAm: 'መጀመሪያ', startSec: 0, endSec: 3.0 },
  { id: 'pass', label: 'Playmaker', labelAm: 'ቅብብል', startSec: 3.0, endSec: 5.5 },
  { id: 'strike', label: 'Goal Strike', labelAm: 'ጎል ምት', startSec: 5.5, endSec: 9.0 },
  { id: 'celebrate', label: 'Celebration', labelAm: 'ደስታ', startSec: 9.0, endSec: 20.04 },
] as const;

const TOTAL_VIDEO_SEC = 20.032;

export function IntroMatchPreloader({
  onComplete,
  reducedMotion = false,
}: IntroMatchPreloaderProps) {
  const { lang, t } = useLanguage();
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [chapterProgress, setChapterProgress] = useState(0);
  const [overallPct, setOverallPct] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);
  const [exiting, setExiting] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const finishedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setOverallPct(100);
    setExiting(true);
    window.setTimeout(onComplete, 520);
  }, [onComplete]);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !v.muted;
    v.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && v.paused) {
      v.play().catch(() => {});
    }
  };

  useEffect(() => {
    if (reducedMotion) {
      const timer = window.setTimeout(() => onComplete(), 450);
      return () => window.clearTimeout(timer);
    }

    let disposed = false;

    let preloadStarted = false;
    let preloadTimer = 0;
    const warmStudioAssets = () => {
      if (disposed || preloadStarted) return;
      preloadStarted = true;
      const priorityUrls = Array.from(
        new Set([
          './assets/aistudio/logo_2a8966dd.png',
          SHOWROOM_BACKDROP,
          ...WANAW_KITS.map((k) => k.modelImage).filter((u): u is string => Boolean(u)),
          ...WANAW_KITS.map((k) => k.image),
          ...WANAW_KITS.map((k) => k.modelBackImage).filter((u): u is string => Boolean(u)),
          ...WANAW_POSTER_KITS.map((k) => k.image),
        ]),
      );
      priorityUrls.forEach((src) => {
        const img = new Image();
        img.src = src;
      });
    };

    const videoEl = videoRef.current;
    const tryPlay = () => {
      if (!videoEl || disposed || finishedRef.current) return;
      videoEl.defaultMuted = true;
      videoEl.muted = true;
      videoEl.playsInline = true;
      videoEl.setAttribute('muted', '');
      videoEl.setAttribute('playsinline', '');
      videoEl.setAttribute('webkit-playsinline', '');
      const playPromise = videoEl.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (!disposed) setNeedsTapToPlay(false);
          })
          .catch(() => {
            if (!disposed) setNeedsTapToPlay(true);
          });
      }
    };

    if (videoEl) {
      tryPlay();
      videoEl.addEventListener('loadeddata', tryPlay);
      videoEl.addEventListener('canplay', tryPlay);
      videoEl.addEventListener('playing', warmStudioAssets, { once: true });
    }
    preloadTimer = window.setTimeout(warmStudioAssets, 1000);

    let rafId = 0;
    const syncFrame = () => {
      if (disposed || finishedRef.current) return;

      const v = videoRef.current;
      if (v) {
        const dur =
          Number.isFinite(v.duration) && v.duration > 0
            ? v.duration
            : TOTAL_VIDEO_SEC;
        const cur = v.currentTime || 0;
        const frac = Math.max(0, Math.min(1, cur / dur));

        setOverallPct(Math.min(100, Math.round(frac * 100)));

        const idx = MATCH_CHAPTERS.findIndex(
          (c, i) =>
            cur >= c.startSec &&
            (cur < c.endSec || i === MATCH_CHAPTERS.length - 1),
        );
        const safeIdx = idx >= 0 ? idx : 0;
        setActiveChapterIdx(safeIdx);

        const ch = MATCH_CHAPTERS[safeIdx];
        const chEnd =
          safeIdx === MATCH_CHAPTERS.length - 1 ? dur : ch.endSec;
        const chSpan = Math.max(0.1, chEnd - ch.startSec);
        const chFrac = Math.max(0, Math.min(1, (cur - ch.startSec) / chSpan));
        setChapterProgress(chFrac * 100);

        if (v.ended || cur >= dur - 0.1) {
          finishIntro();
          return;
        }
      }

      rafId = requestAnimationFrame(syncFrame);
    };

    rafId = requestAnimationFrame(syncFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(preloadTimer);
      if (videoEl) {
        videoEl.removeEventListener('loadeddata', tryPlay);
        videoEl.removeEventListener('canplay', tryPlay);
        videoEl.removeEventListener('playing', warmStudioAssets);
      }
    };
  }, [finishIntro, onComplete, reducedMotion]);

  return (
    <div
      role="status"
      aria-label={t('Wanaw Sport Matchday Intro Video', 'የዋናው ስፖርት የጨዋታ መግቢያ ቪዲዮ')}
      className={`fixed inset-0 z-[200] bg-[#07090B] text-white overflow-hidden transition-all duration-500 ${
        exiting
          ? 'opacity-0 scale-[1.02] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      <div className="absolute inset-0 overflow-hidden bg-[#07090B]">
        <video
          ref={videoRef}
          poster={WANAW_INTRO_POSTER}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={finishIntro}
          onPlay={() => setNeedsTapToPlay(false)}
          onError={finishIntro}
          className="w-full h-full object-cover"
        >
          <source src={WANAW_INTRO_VIDEO} type="video/mp4" />
        </video>

        {needsTapToPlay && (
          <button
            type="button"
            onClick={() => {
              const v = videoRef.current;
              if (!v) return;
              v.muted = false;
              setIsMuted(false);
              v.play().then(() => setNeedsTapToPlay(false)).catch(() => {
                v.muted = true;
                setIsMuted(true);
                v.play().then(() => setNeedsTapToPlay(false)).catch(() => {});
              });
            }}
            className="absolute inset-0 m-auto z-30 w-16 h-16 rounded-full bg-white/90 hover:bg-white text-[#111315] shadow-2xl flex items-center justify-center cursor-pointer transition-transform hover:scale-105"
            aria-label={t('Play intro video', 'የመግቢያ ቪዲዮውን አጫውት')}
          >
            <Play className="w-7 h-7 fill-current ml-0.5" />
          </button>
        )}

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(6,8,11,0.72) 0%, rgba(6,8,11,0.06) 26%, rgba(6,8,11,0.06) 70%, rgba(6,8,11,0.84) 100%)',
          }}
        />
      </div>

      <div className="relative z-20 pt-7 sm:pt-9 px-4 flex flex-col items-center text-center pointer-events-none">
        <WanawLogo variant="dark" className="h-14 sm:h-16 w-auto drop-shadow-lg" />
        <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85 drop-shadow">
          {t(
            'ዋናው የስፖርት አልባሳት · Built in Africa, Designed to Move the World',
            'ዋናው የስፖርት አልባሳት · በአፍሪካ የተሠራ፣ ዓለምን ለማንቀሳቀስ የተዘጋጀ',
          )}
        </p>
      </div>

      <div className="absolute bottom-7 sm:bottom-9 inset-x-5 sm:inset-x-10 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="w-full sm:max-w-sm space-y-2.5">
          <div className="grid grid-cols-4 gap-1.5">
            {MATCH_CHAPTERS.map((ch, idx) => {
              const fillWidth =
                idx < activeChapterIdx
                  ? 100
                  : idx === activeChapterIdx
                    ? chapterProgress
                    : 0;
              return (
                <div key={ch.id} className="space-y-1">
                  <div className="h-1 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className={`h-full transition-none ${
                        idx < activeChapterIdx ? 'bg-[#E2B95B]' : 'bg-white'
                      }`}
                      style={{ width: `${fillWidth.toFixed(1)}%` }}
                    />
                  </div>
                  <span
                    className={`block text-[10px] font-semibold uppercase tracking-[0.08em] ${
                      idx === activeChapterIdx ? 'text-white' : 'text-white/55'
                    }`}
                  >
                    {lang === 'am' ? ch.labelAm : ch.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em] text-white/85">
            <span>
              {t(
                'Wanaw Matchday · Entering Kit Studio',
                'ዋናው የጨዋታ ቀን · ወደ ስቱዲዮው በመግባት ላይ',
              )}
            </span>
            <span
              className="tabular-nums text-[#E2B95B]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {overallPct}%
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end shrink-0">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={t(
              isMuted ? 'Unmute stadium audio' : 'Mute stadium audio',
              isMuted ? 'ድምጽ ክፈት' : 'ድምጽ ዝጋ',
            )}
            className="px-3.5 py-2 rounded-lg bg-white/12 hover:bg-white/22 border border-white/25 text-xs font-semibold text-white backdrop-blur-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>{t('Sound', 'ድምጽ')}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#E2B95B]" />
                <span>{t('Sound On', 'ድምጽ ክፍት')}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={finishIntro}
            className="px-4 py-2 rounded-lg bg-white/16 hover:bg-white/26 border border-white/30 text-xs font-semibold text-white backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('Skip Intro', 'መግቢያውን እለፍ')}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Move3d, Pause, Play, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { STUDIO_TRYON_KITS } from '../data/wanawKits';
import {
  getBaseImageData,
  loadImageCached,
  prewarmDyedBaseCanvas,
  renderRecoloredAthleteCanvas,
} from '../utils/jerseyRecolor';
import { WanawLogo } from './WanawLogo';

export type SublimationPattern = 'solid' | 'tibeb' | 'chevron' | 'pinstripe';
export type BadgePlacement = 'left-chest' | 'center-chest' | 'right-chest';
export type SponsorPlacement =
  | 'center-chest'
  | 'upper-chest'
  | 'lower-hem'
  | 'right-sleeve';

export type TurnTableAngle = 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;

export interface SublimationPreviewConfig {
  viewSide: 'front' | 'back';
  onChangeViewSide: (side: 'front' | 'back') => void;
  collarType: 'V-Neck' | 'O-Neck';
  sleeveType: 'Short Sleeve' | 'Full Sleeve';
  primaryHex: string;
  trimHex: string;
  pattern: SublimationPattern;
  badgeMode: 'wanaw' | 'custom' | 'none';
  customBadgeUrl: string | null;
  badgePlacement: BadgePlacement;
  sponsorText: string;
  customSponsorUrl: string | null;
  sponsorPlacement: SponsorPlacement;
  sponsorScale: number;
  previewName: string;
  previewNumber: string;
  selectedTemplateIdx?: number;
  onChangeTemplateIdx?: (idx: number) => void;
  applyCustomStyling?: boolean;
  onToggleCustomStyling?: (enabled: boolean) => void;
}

export function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

const WANAW_LOGO_URL = './assets/aistudio/logo_2a8966dd.png';

/**
 * Photorealistic blank studio frames of the exact same Ethiopian footballer
 * across 8 continuous 360-degree angles × V-Neck / O-Neck × Short / Full Sleeve.
 */
const CUSTOM_FRAMES = {
  short: {
    vneckFront: './src/assets/images/wanaw_custom_vneck_short_1797688290617.jpg',
    oneckFront: './src/assets/images/wanaw_custom_oneck_short_1797688289634.jpg',
    quarterFrontLeft:
      './src/assets/images/wanaw_custom_quarter_front_short_clean_1797688545973.jpg',
    sideRight:
      './src/assets/images/wanaw_custom_side_right_short_clean_1797688455537.jpg',
    quarterBackRight:
      './src/assets/images/wanaw_custom_quarter_back_short_clean_1797688456209.jpg',
    back: './src/assets/images/wanaw_custom_back_short_1797688387299.jpg',
  },
  long: {
    vneckFront: './src/assets/images/wanaw_custom_vneck_long_1797688290043.jpg',
    oneckFront: './src/assets/images/wanaw_custom_oneck_long_1797688289482.jpg',
    quarterFrontLeft:
      './src/assets/images/wanaw_custom_quarter_front_long_1797688453992.jpg',
    sideRight:
      './src/assets/images/wanaw_custom_side_right_long_1797688453686.jpg',
    quarterBackRight:
      './src/assets/images/wanaw_custom_quarter_back_long_1797688454360.jpg',
    back: './src/assets/images/wanaw_custom_back_long_1797688387492.jpg',
  },
} as const;

const ANGLE_BUCKETS: TurnTableAngle[] = [0, 45, 90, 135, 180, 225, 270, 315];

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function nearestBucket(deg: number): { bucket: TurnTableAngle; delta: number } {
  const n = normalizeDeg(deg);
  let best: TurnTableAngle = 0;
  let bestDelta = 999;
  for (const b of ANGLE_BUCKETS) {
    let diff = n - b;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    if (Math.abs(diff) < Math.abs(bestDelta)) {
      bestDelta = diff;
      best = b;
    }
  }
  return { bucket: best, delta: bestDelta };
}

function frameForAngle(
  bucket: TurnTableAngle,
  collarType: 'V-Neck' | 'O-Neck',
  sleeveType: 'Short Sleeve' | 'Full Sleeve',
): { url: string; mirrorX: boolean } {
  const set = sleeveType === 'Full Sleeve' ? CUSTOM_FRAMES.long : CUSTOM_FRAMES.short;
  switch (bucket) {
    case 0:
      return {
        url: collarType === 'V-Neck' ? set.vneckFront : set.oneckFront,
        mirrorX: false,
      };
    case 45:
      return { url: set.quarterFrontLeft, mirrorX: true };
    case 90:
      return { url: set.sideRight, mirrorX: false };
    case 135:
      return { url: set.quarterBackRight, mirrorX: false };
    case 180:
      return { url: set.back, mirrorX: false };
    case 225:
      return { url: set.quarterBackRight, mirrorX: true };
    case 270:
      return { url: set.sideRight, mirrorX: true };
    case 315:
      return { url: set.quarterFrontLeft, mirrorX: false };
  }
}

interface KitInkProfile {
  isFrontLight: boolean;
  isBackLight: boolean;
  backInk: string;
  backShadow: string;
  frontInk: string;
  frontChipBg: string;
  frontChipBorder: string;
}

const KIT_INK_PROFILES: Record<string, KitInkProfile> = {
  'sky-horizon-kit': {
    isFrontLight: true,
    isBackLight: true,
    backInk: '#0B2436',
    backShadow: '0 1px 0 rgba(255,255,255,0.45)',
    frontInk: '#0B2436',
    frontChipBg: 'rgba(255,255,255,0.82)',
    frontChipBorder: 'rgba(11,36,54,0.28)',
  },
  'addis-volt-bolt': {
    isFrontLight: false,
    isBackLight: false,
    backInk: '#F6D32D',
    backShadow: '0 2px 10px rgba(0,0,0,0.55)',
    frontInk: '#111315',
    frontChipBg: 'rgba(250,204,21,0.92)',
    frontChipBorder: 'rgba(17,19,21,0.35)',
  },
  'emerald-flank-pro': {
    isFrontLight: true,
    isBackLight: true,
    backInk: '#0F4C35',
    backShadow: '0 1px 0 rgba(255,255,255,0.65)',
    frontInk: '#0F4C35',
    frontChipBg: 'rgba(255,255,255,0.88)',
    frontChipBorder: 'rgba(15,76,53,0.3)',
  },
  'obsidian-chevron-green': {
    isFrontLight: false,
    isBackLight: false,
    backInk: '#FAF8F4',
    backShadow: '0 2px 10px rgba(0,0,0,0.65)',
    frontInk: '#FAF8F4',
    frontChipBg: 'rgba(17,19,21,0.78)',
    frontChipBorder: 'rgba(255,255,255,0.42)',
  },
  'royal-ivory-gold': {
    isFrontLight: true,
    isBackLight: true,
    backInk: '#141517',
    backShadow: '0 1px 0 rgba(191,167,116,0.55)',
    frontInk: '#141517',
    frontChipBg: 'rgba(255,255,255,0.88)',
    frontChipBorder: 'rgba(191,167,116,0.65)',
  },
  'shatter-sash-edition': {
    isFrontLight: false,
    isBackLight: false,
    backInk: '#FAF8F4',
    backShadow: '0 2px 10px rgba(0,0,0,0.65)',
    frontInk: '#FAF8F4',
    frontChipBg: 'rgba(17,19,21,0.8)',
    frontChipBorder: 'rgba(220,38,38,0.5)',
  },
};

const COMPASS_TICKS = Array.from({ length: 24 }, (_, idx) => idx * 15);

export function SublimationJerseyPreview({
  viewSide,
  onChangeViewSide,
  collarType,
  sleeveType,
  primaryHex,
  trimHex,
  pattern,
  badgeMode,
  customBadgeUrl,
  badgePlacement,
  sponsorText,
  customSponsorUrl,
  sponsorPlacement,
  sponsorScale,
  previewName,
  previewNumber,
  selectedTemplateIdx,
  onChangeTemplateIdx,
  applyCustomStyling = true,
  onToggleCustomStyling,
}: SublimationPreviewConfig) {
  const { lang, t } = useLanguage();
  const [localTemplateIdx, setLocalTemplateIdx] = useState(4);
  const [angleDeg, setAngleDeg] = useState<number>(viewSide === 'back' ? 180 : 0);
  const [isAutoSpin, setIsAutoSpin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isCanvasReady, setIsCanvasReady] = useState(false);
  const [animTick, setAnimTick] = useState(0);

  const [wanawLogoImg, setWanawLogoImg] = useState<HTMLImageElement | null>(null);
  const [customBadgeImg, setCustomBadgeImg] = useState<HTMLImageElement | null>(null);
  const [customSponsorImg, setCustomSponsorImg] = useState<HTMLImageElement | null>(null);
  const [loadedVersion, setLoadedVersion] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const angleRef = useRef<number>(angleDeg);
  const targetAngleRef = useRef<number | null>(null);
  const onChangeViewSideRef = useRef(onChangeViewSide);
  const lastInternalSideRef = useRef<'front' | 'back'>(viewSide);
  const dragRef = useRef({ active: false, startX: 0, startAngle: 0, moved: false });
  const rafRef = useRef<number>(0);

  onChangeViewSideRef.current = onChangeViewSide;

  const emitSideChange = useCallback((nextSide: 'front' | 'back') => {
    lastInternalSideRef.current = nextSide;
    onChangeViewSideRef.current(nextSide);
  }, []);

  const maxIdx = STUDIO_TRYON_KITS.length - 1;
  const activeTemplateIdx = Math.max(
    0,
    Math.min(maxIdx, selectedTemplateIdx ?? localTemplateIdx),
  );
  const activeKit = STUDIO_TRYON_KITS[activeTemplateIdx] ?? STUDIO_TRYON_KITS[4];
  const baseInk = KIT_INK_PROFILES[activeKit.id] ?? KIT_INK_PROFILES['royal-ivory-gold'];

  angleRef.current = angleDeg;

  // Determine exact closest real photographed 360° angle
  const { bucket: activeBucket, delta: bucketDelta } = useMemo(
    () => nearestBucket(angleDeg),
    [angleDeg],
  );
  const activeFrame = useMemo(
    () => frameForAngle(activeBucket, collarType, sleeveType),
    [activeBucket, collarType, sleeveType],
  );

  // Sync ONLY external Front/Back triggers (from the right-hand form controls) without fighting user drags
  useEffect(() => {
    if (viewSide === lastInternalSideRef.current) return;
    lastInternalSideRef.current = viewSide;
    const cur = normalizeDeg(angleRef.current);
    const isCurrentlyBack = cur >= 95 && cur <= 265;
    if (viewSide === 'back' && !isCurrentlyBack) {
      targetAngleRef.current = 180;
      setIsAutoSpin(false);
      setAnimTick((n) => n + 1);
    } else if (viewSide === 'front' && isCurrentlyBack) {
      targetAngleRef.current = 0;
      setIsAutoSpin(false);
      setAnimTick((n) => n + 1);
    }
  }, [viewSide]);

  // Preload official Wanaw logo once
  useEffect(() => {
    let alive = true;
    loadImageCached(WANAW_LOGO_URL)
      .then((img) => {
        if (alive) setWanawLogoImg(img);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // Load uploaded custom badge image
  useEffect(() => {
    if (!customBadgeUrl) {
      setCustomBadgeImg(null);
      return;
    }
    let alive = true;
    loadImageCached(customBadgeUrl)
      .then((img) => {
        if (alive) setCustomBadgeImg(img);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [customBadgeUrl]);

  // Load uploaded custom sponsor image
  useEffect(() => {
    if (!customSponsorUrl) {
      setCustomSponsorImg(null);
      return;
    }
    let alive = true;
    loadImageCached(customSponsorUrl)
      .then((img) => {
        if (alive) setCustomSponsorImg(img);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [customSponsorUrl]);

  // Load active front frame first, then stagger-prefetch only the remaining frames
  // of the active sleeve cut so initial Team Orders load stays instant
  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];
    const cutKey = sleeveType === 'Full Sleeve' ? 'long' : 'short';
    const cutFrames = CUSTOM_FRAMES[cutKey];
    const primaryFront =
      collarType === 'O-Neck' ? cutFrames.oneckFront : cutFrames.vneckFront;
    const secondaryFront =
      collarType === 'O-Neck' ? cutFrames.vneckFront : cutFrames.oneckFront;
    const allForCut = [
      primaryFront,
      cutFrames.quarterFrontLeft,
      cutFrames.sideRight,
      cutFrames.quarterBackRight,
      cutFrames.back,
      secondaryFront,
    ];
    const uniqueUrls = Array.from(new Set(allForCut));

    const loadOne = (url: string) => {
      loadImageCached(url)
        .then((img) => {
          if (cancelled) return;
          getBaseImageData(url, img);
          setLoadedVersion((v) => v + 1);
        })
        .catch(() => {});
    };

    if (uniqueUrls.length > 0) {
      loadOne(uniqueUrls[0]);
    }
    uniqueUrls.slice(1).forEach((url, idx) => {
      const timer = window.setTimeout(() => {
        if (!cancelled) loadOne(url);
      }, 60 * (idx + 1));
      timers.push(timer);
    });

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [sleeveType, collarType]);

  // Re-render photorealistic pixel-dyed canvas whenever angle or ANY custom control changes
  useEffect(() => {
    if (!applyCustomStyling) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    const draw = async () => {
      try {
        const img = await loadImageCached(activeFrame.url);
        if (cancelled || !canvasRef.current) return;
        const base = getBaseImageData(activeFrame.url, img);
        renderRecoloredAthleteCanvas(canvasRef.current, base, {
          imageUrl: activeFrame.url,
          mirrorX: activeFrame.mirrorX,
          angleBucket: activeBucket,
          collarType,
          sleeveType,
          primaryHex,
          trimHex,
          pattern,
          badgeMode,
          badgeImage: badgeMode === 'custom' ? customBadgeImg : wanawLogoImg,
          wanawLogoImage: wanawLogoImg,
          badgePlacement,
          sponsorText,
          sponsorImage: customSponsorImg,
          sponsorPlacement,
          sponsorScale,
          previewName,
          previewNumber,
        });
        setIsCanvasReady(true);
      } catch {
        // Fallback silently; base photo remains visible
      }
    };

    draw();
    return () => {
      cancelled = true;
    };
  }, [
    applyCustomStyling,
    activeFrame,
    activeBucket,
    collarType,
    sleeveType,
    primaryHex,
    trimHex,
    pattern,
    badgeMode,
    customBadgeImg,
    wanawLogoImg,
    badgePlacement,
    sponsorText,
    customSponsorImg,
    sponsorPlacement,
    sponsorScale,
    previewName,
    previewNumber,
    loadedVersion,
  ]);

  // Pre-warm all 8 dyed 360° frames gently in background whenever swatch/pattern/cut changes
  // so dragging or auto-spinning hits 100% cache at a rock-solid 60fps with ZERO stutter!
  useEffect(() => {
    if (!applyCustomStyling) return;
    let cancelled = false;
    let idx = 0;
    let timerId = 0;

    const warmNext = async () => {
      if (cancelled || idx >= ANGLE_BUCKETS.length) return;
      const b = ANGLE_BUCKETS[idx++];
      const frame = frameForAngle(b, collarType, sleeveType);
      try {
        const img = await loadImageCached(frame.url);
        if (cancelled) return;
        const base = getBaseImageData(frame.url, img);
        prewarmDyedBaseCanvas(
          base,
          frame.url,
          frame.mirrorX,
          primaryHex,
          trimHex,
          pattern,
        );
      } catch {
        // Ignore individual preload hiccups
      }
      if (!cancelled && idx < ANGLE_BUCKETS.length) {
        timerId = window.setTimeout(warmNext, 16);
      }
    };

    timerId = window.setTimeout(warmNext, 45);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [applyCustomStyling, collarType, sleeveType, primaryHex, trimHex, pattern, loadedVersion]);

  // Smooth, non-restarting RAF loop for Auto-Spin 360° & scripted angle turns
  useEffect(() => {
    if (!isAutoSpin && targetAngleRef.current === null) return;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      if (isAutoSpin && !dragRef.current.active) {
        const next = normalizeDeg(angleRef.current + dt * 58);
        angleRef.current = next;
        setAngleDeg(next);
        rafRef.current = requestAnimationFrame(step);
        return;
      }

      if (targetAngleRef.current !== null && !dragRef.current.active) {
        const cur = angleRef.current;
        let diff = targetAngleRef.current - cur;
        if (diff > 180) diff -= 360;
        if (diff < -180) diff += 360;

        if (Math.abs(diff) < 0.7) {
          const snapped = normalizeDeg(targetAngleRef.current);
          targetAngleRef.current = null;
          angleRef.current = snapped;
          setAngleDeg(snapped);
          emitSideChange(snapped >= 95 && snapped <= 265 ? 'back' : 'front');
          return;
        }
        const next = normalizeDeg(cur + diff * Math.min(1, dt * 10.5));
        angleRef.current = next;
        setAngleDeg(next);
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isAutoSpin, animTick, emitSideChange]);

  const animateToAngle = useCallback(
    (deg: number) => {
      setIsAutoSpin(false);
      const norm = normalizeDeg(deg);
      targetAngleRef.current = norm;
      setAnimTick((n) => n + 1);
      emitSideChange(norm >= 95 && norm <= 265 ? 'back' : 'front');
    },
    [emitSideChange],
  );

  // Horizontal drag anywhere on the 3D turntable stage spins smoothly 0° → 360°
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsAutoSpin(false);
    targetAngleRef.current = null;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startAngle: angleRef.current,
      moved: false,
    };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback for synthetic events
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 4) dragRef.current.moved = true;
    const next = normalizeDeg(dragRef.current.startAngle - dx * 0.85);
    angleRef.current = next;
    setAngleDeg(next);
  };

  const handlePointerUp = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const wasClick = !dragRef.current.moved;
    dragRef.current.active = false;
    setIsDragging(false);

    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }

    if (wasClick) {
      const cur = normalizeDeg(angleRef.current);
      const goBack = !(cur >= 95 && cur <= 265);
      animateToAngle(goBack ? 180 : 0);
      return;
    }

    const cur = normalizeDeg(angleRef.current);
    emitSideChange(cur >= 95 && cur <= 265 ? 'back' : 'front');
  };

  const handleSelectPresetKit = (idx: number) => {
    setLocalTemplateIdx(idx);
    onChangeTemplateIdx?.(idx);
    onToggleCustomStyling?.(false);
  };

  const isPresetBack = angleDeg >= 90 && angleDeg <= 270;
  const presetFrontImg = activeKit.modelImage ?? activeKit.image;
  const presetBackImg = activeKit.modelBackImage ?? presetFrontImg;
  const presetDisplayImg = isPresetBack ? presetBackImg : presetFrontImg;

  // Subtle physical yaw tilt between real 45° snapped frames so transition feels continuous & volumetric
  const subtleTurnYaw = Math.max(-7, Math.min(7, bucketDelta * 0.28));
  const subtleScaleX = 1 - Math.abs(bucketDelta) * 0.0018;

  const normalizedDeg = Math.round(normalizeDeg(angleDeg));

  const trimmedSponsor = sponsorText.trim();
  const hasSponsor = Boolean(customSponsorUrl || trimmedSponsor);
  const safeName = (previewName.trim() || 'ETHIOPIA').toUpperCase().slice(0, 14);
  const safeNumber = (previewNumber.trim() || '10').slice(0, 2);

  return (
    <div className="rounded-2xl border border-black/15 bg-[#EDE4D4] text-[#111315] shadow-md overflow-hidden">
      {/* Top Studio Bar */}
      <div className="px-4 py-2.5 bg-[#111315] text-white border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#E2B95B] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            {t('360° Real 3D Studio', 'የ360° እውነተኛ 3D ስቱዲዮ')}
          </span>
          <span className="hidden sm:inline text-[11px] text-white/70 truncate">
            ·{' '}
            {applyCustomStyling
              ? t(
                  `Custom ${collarType} · ${sleeveType === 'Full Sleeve' ? 'Long Sleeve' : 'Short Sleeve'}`,
                  `ብጁ ${collarType === 'V-Neck' ? 'V-አንገት' : 'O-አንገት'} · ${sleeveType === 'Full Sleeve' ? 'ሙሉ እጅጌ' : 'አጭር እጅጌ'}`,
                )
              : lang === 'am'
                ? activeKit.nameAm
                : activeKit.name}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsAutoSpin((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
            isAutoSpin
              ? 'bg-[#E2B95B] text-[#111315] border-[#E2B95B]'
              : 'bg-white/10 text-white hover:bg-white/20 border-white/20'
          }`}
        >
          {isAutoSpin ? (
            <>
              <Pause className="w-3 h-3" />
              <span>{t('Pause 360°', 'አቁም')}</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3" />
              <span>{t('Auto Spin 360°', '360° አዙር')}</span>
            </>
          )}
        </button>
      </div>

      {/* Mode Strip: Custom Live Studio + 6 Official Real Wanaw Match Kits */}
      <div className="px-4 py-2 bg-[#191C21] border-b border-white/10 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => onToggleCustomStyling?.(true)}
          className={`inline-flex items-center gap-1.5 px-3 h-10 rounded-lg shrink-0 text-[11px] font-medium border-2 transition-colors cursor-pointer whitespace-nowrap ${
            applyCustomStyling
              ? 'bg-[#E2B95B] text-[#111315] border-[#E2B95B]'
              : 'bg-white/8 text-white/85 border-white/20 hover:bg-white/15'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t('Custom Live', 'ብጁ ንድፍ')}</span>
        </button>

        <span className="h-6 w-px bg-white/15 shrink-0 mx-0.5" aria-hidden="true" />

        {STUDIO_TRYON_KITS.map((kit, idx) => {
          const isSelected = !applyCustomStyling && activeTemplateIdx === idx;
          return (
            <button
              key={kit.id}
              type="button"
              onClick={() => handleSelectPresetKit(idx)}
              className={`relative w-10 h-10 rounded-lg overflow-hidden shrink-0 border-2 transition-transform cursor-pointer ${
                isSelected
                  ? 'border-[#E2B95B] scale-105'
                  : 'border-white/20 opacity-70 hover:opacity-100'
              }`}
              title={lang === 'am' ? kit.nameAm : kit.name}
            >
              <img
                src={kit.image}
                alt={lang === 'am' ? kit.nameAm : kit.name}
                className="w-full h-full object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* ===== TRUE 360° REAL-ATHLETE STUDIO STAGE ===== */}
      <div
        className="relative flex flex-col items-center justify-center px-4 pt-3 pb-4 sm:px-6"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, #F6F0E6 0%, #EDE4D4 62%, #E2D5BF 100%)',
        }}
      >
        {/* Interactive Drag Viewport */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onLostPointerCapture={() => handlePointerUp()}
          role="application"
          aria-label={t(
            'Drag horizontally to rotate the Ethiopian footballer 360 degrees in 3D',
            'ተጫዋቹን በ360 ዲግሪ ለማዞር ወደ ጎን ይጎትቱ',
          )}
          className={`relative w-full max-w-[360px] xl:max-w-[400px] aspect-[3/4] max-h-[64vh] lg:max-h-[68vh] select-none touch-none flex items-center justify-center ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ perspective: '1100px' }}
        >
          {/* Floating Minimal Angle Badge */}
          <div
            aria-hidden="true"
            className="absolute top-2.5 left-2.5 z-30 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#111315]/80 text-white text-[10px] font-medium pointer-events-none"
          >
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/50"
              style={{
                backgroundColor: applyCustomStyling ? primaryHex : '#EDE4D4',
              }}
            />
            {applyCustomStyling && (
              <span
                className="w-2.5 h-2.5 rounded-full border border-white/50"
                style={{ backgroundColor: trimHex }}
              />
            )}
            <span style={{ fontFamily: 'var(--font-mono)' }}>
              {normalizedDeg}° ·{' '}
              {normalizedDeg >= 338 || normalizedDeg <= 22
                ? t('FRONT', 'ፊት')
                : normalizedDeg >= 158 && normalizedDeg <= 202
                  ? t('BACK', 'ኋላ')
                  : normalizedDeg >= 68 && normalizedDeg <= 112
                    ? t('RIGHT', 'ቀኝ')
                    : normalizedDeg >= 248 && normalizedDeg <= 292
                      ? t('LEFT', 'ግራ')
                      : t('3/4', 'ጎን')}
            </span>
          </div>

          <div
            aria-hidden="true"
            className="absolute top-2.5 right-2.5 z-30 px-2.5 py-1 rounded-full bg-white/88 text-[#111315] text-[10px] font-medium border border-black/10 pointer-events-none"
          >
            {applyCustomStyling
              ? `${collarType === 'V-Neck' ? 'V' : 'O'} · ${sleeveType === 'Full Sleeve' ? 'LS' : 'SS'} · ${pattern.toUpperCase()}`
              : t('Wanaw Original', 'የዋናው ዋና')}
          </div>

          {/* Real Rotating 3D Perspective Floor Turntable Ring directly beneath the athlete's boots */}
          <div
            aria-hidden="true"
            className="absolute bottom-[3.2%] left-1/2 -translate-x-1/2 w-[78%] aspect-square pointer-events-none z-0 flex items-center justify-center"
            style={{ perspective: '600px' }}
          >
            <div
              className="w-full h-full rounded-full relative"
              style={{
                transform: `rotateX(76deg) rotateZ(${(-angleDeg).toFixed(1)}deg)`,
                transformStyle: 'preserve-3d',
                border: '1.5px solid rgba(17,19,21,0.16)',
                background:
                  'radial-gradient(circle, rgba(17,19,21,0.12) 0%, rgba(17,19,21,0.03) 56%, transparent 72%)',
              }}
            >
              {/* Inner ring */}
              <div className="absolute inset-[14%] rounded-full border border-dashed border-[#8F1D24]/30" />
              {/* Compass ticks spinning physically with the athlete */}
              {COMPASS_TICKS.map((tickDeg) => {
                const isCardinal = tickDeg % 90 === 0;
                return (
                  <span
                    key={tickDeg}
                    className="absolute left-1/2 top-0 origin-[50%_100%]"
                    style={{
                      height: '50%',
                      width: isCardinal ? '2px' : '1px',
                      marginLeft: isCardinal ? '-1px' : '-0.5px',
                      transform: `rotate(${tickDeg}deg)`,
                    }}
                  >
                    <span
                      className={`block w-full ${
                        tickDeg === 0
                          ? 'h-4 bg-[#8F1D24]'
                          : isCardinal
                            ? 'h-3 bg-[#111315]/55'
                            : 'h-1.5 bg-[#111315]/22'
                      }`}
                    />
                  </span>
                );
              })}
            </div>
          </div>

          {/* Athlete Visual Layer (Real Photorealistic Canvas in Custom Mode / Pure Official Photo in Preset Mode) */}
          <div
            className="relative w-full h-full z-10 flex items-center justify-center overflow-hidden rounded-xl"
            style={{
              transform:
                Math.abs(subtleTurnYaw) < 0.08
                  ? 'none'
                  : `rotateY(${subtleTurnYaw.toFixed(2)}deg) scaleX(${subtleScaleX.toFixed(4)})`,
              transformOrigin: '50% 88%',
              willChange: Math.abs(subtleTurnYaw) < 0.08 ? 'auto' : 'transform',
            }}
          >
            {applyCustomStyling ? (
              <>
                <canvas
                  ref={canvasRef}
                  className="w-full h-full object-contain pointer-events-none"
                  style={{
                    opacity: isCanvasReady ? 1 : 0,
                    mixBlendMode: 'normal',
                  }}
                />
                {!isCanvasReady && (
                  <img
                    src={activeFrame.url}
                    alt={t(
                      'Ethiopian footballer wearing custom Wanaw kit',
                      'ብጁ የዋናው ማልያ የለበሰ ኢትዮጵያዊ ተጫዋች',
                    )}
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                    style={{
                      transform: activeFrame.mirrorX ? 'scaleX(-1)' : 'none',
                    }}
                  />
                )}
              </>
            ) : (
              /* Authentic Preset Wanaw Kit Photo (NO fake SVG overlay!) */
              <div className="relative w-full h-full">
                <img
                  src={presetDisplayImg}
                  alt={lang === 'am' ? activeKit.nameAm : activeKit.name}
                  draggable={false}
                  className="w-full h-full object-cover object-top pointer-events-none"
                />

                {/* Clean subtle crest / sponsor / back name & number for official preset kits */}
                {!isPresetBack && badgeMode === 'custom' && customBadgeUrl && (
                  <img
                    src={customBadgeUrl}
                    alt=""
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 object-contain pointer-events-none drop-shadow"
                    style={{
                      left:
                        badgePlacement === 'right-chest'
                          ? '43.8%'
                          : badgePlacement === 'center-chest'
                            ? '50%'
                            : '56.4%',
                      top: '27.2%',
                    }}
                  />
                )}

                {!isPresetBack && hasSponsor && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                    style={{
                      top:
                        sponsorPlacement === 'upper-chest'
                          ? '31.4%'
                          : sponsorPlacement === 'lower-hem'
                            ? '41.8%'
                            : '36.2%',
                      transform: `translate(-50%, -50%) scale(${Math.max(0.65, Math.min(1.2, sponsorScale))})`,
                    }}
                  >
                    {customSponsorUrl ? (
                      <img
                        src={customSponsorUrl}
                        alt=""
                        className="max-h-9 max-w-[96px] object-contain drop-shadow"
                      />
                    ) : (
                      <span
                        className="px-1.5 py-0.5 rounded border text-[9px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap"
                        style={{
                          color: baseInk.frontInk,
                          backgroundColor: baseInk.frontChipBg,
                          borderColor: baseInk.frontChipBorder,
                        }}
                      >
                        {trimmedSponsor.toUpperCase().slice(0, 14)}
                      </span>
                    )}
                  </div>
                )}

                {isPresetBack && (
                  <>
                    <div
                      className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-[31%] text-center pointer-events-none"
                      style={{ top: '27.4%' }}
                    >
                      <p
                        className="font-bold uppercase leading-none tracking-[0.1em] truncate"
                        style={{
                          color: baseInk.backInk,
                          fontFamily: 'var(--font-display)',
                          fontSize: 'clamp(11px, 1.35vw, 15px)',
                          textShadow: baseInk.backShadow,
                        }}
                      >
                        {safeName}
                      </p>
                    </div>
                    <div
                      className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-[31%] text-center pointer-events-none"
                      style={{ top: '37.8%' }}
                    >
                      <p
                        className="font-extrabold leading-none tabular-nums"
                        style={{
                          color: baseInk.backInk,
                          fontFamily: 'var(--font-display)',
                          fontSize: 'clamp(44px, 5.4vw, 62px)',
                          textShadow: baseInk.backShadow,
                        }}
                      >
                        {safeNumber}
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Continuous 0°–360° Angle Scrubber & Instant Angle Presets */}
        <div className="mt-2 w-full max-w-[400px] space-y-2.5">
          <div className="flex items-center gap-3 px-1">
            <Move3d className="w-4 h-4 text-[#8F1D24] shrink-0" />
            <input
              type="range"
              min={0}
              max={359}
              step={1}
              value={normalizedDeg}
              onChange={(e) => {
                setIsAutoSpin(false);
                targetAngleRef.current = null;
                const v = Number(e.target.value);
                angleRef.current = v;
                setAngleDeg(v);
                emitSideChange(v >= 95 && v <= 265 ? 'back' : 'front');
              }}
              aria-label={t('Rotate athlete 360 degrees', 'ተጫዋቹን 360 ዲግሪ ያዙሩ')}
              className="flex-1 accent-[#111315] cursor-pointer"
            />
            <span
              className="text-[11px] font-medium tabular-nums text-[#3A3D44] w-9 text-right"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {normalizedDeg}°
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
            {(
              [
                { deg: 0, label: 'Front', labelAm: 'ፊት' },
                { deg: 45, label: '3/4', labelAm: '45°' },
                { deg: 90, label: 'Side', labelAm: 'ቀኝ' },
                { deg: 180, label: 'Back', labelAm: 'ኋላ' },
                { deg: 270, label: 'Left', labelAm: 'ግራ' },
              ] as const
            ).map((btn) => {
              const isActive = Math.abs(nearestBucket(angleDeg).bucket - btn.deg) === 0;
              return (
                <button
                  key={btn.deg}
                  type="button"
                  onClick={() => animateToAngle(btn.deg)}
                  className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#111315] text-white'
                      : 'bg-white/85 text-[#2E3137] hover:bg-white border border-black/10'
                  }`}
                >
                  {lang === 'am' ? btn.labelAm : btn.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-2 opacity-75">
          <WanawLogo variant="light" className="h-3.5 w-auto" />
          <span className="text-[10.5px] text-[#4A4E57]">
            {t(
              'Drag horizontally to spin 360° in real 3D',
              'ተጫዋቹን በ360° ለማዞር ወደ ጎን ይጎትቱ',
            )}
          </span>
        </div>
      </div>
    </div>
  );
}

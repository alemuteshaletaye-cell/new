import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Factory,
  Hash,
  Play,
  Shirt,
  ShoppingBag,
} from 'lucide-react';
import { useLanguage } from './context/LanguageContext';
import {
  KIT_SIZES,
  SHOWROOM_BACKDROP,
  TOP_TABS,
  WANAW_KITS,
  type KitSize,
  type WanawKitItem,
} from './data/wanawKits';
import { RollingText } from './components/RollingText';
import { SpatialCursor } from './components/SpatialCursor';
import {
  WanawDrawers,
  type ActiveDrawer,
  type BagLineItem,
  type SquadCustomization,
} from './components/WanawDrawers';
import { Navbar, type PageRoute } from './components/Navbar';
import { SiteFooter } from './components/SiteFooter';
import { CatalogPage } from './pages/CatalogPage';
import { TeamOrdersPage } from './pages/TeamOrdersPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { IntroMatchPreloader } from './components/IntroMatchPreloader';
import { WanawLogo } from './components/WanawLogo';
import { HomeSections } from './components/HomeSections';
import { SportKitsPage } from './pages/SportKitsPage';
import { AmbassadorsPage } from './pages/AmbassadorsPage';

const CARD_COUNT = WANAW_KITS.length; // All 11 Wanaw Sport kits (6 new Pro/Classic + 5 restored Tracksuit/Training/Fanwear/Match lines)

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function xAt(a: number, xs: number[]): number {
  if (a <= 0) return 0;
  if (a >= xs.length - 1) return xs[xs.length - 1];
  const idx = Math.floor(a);
  const frac = a - idx;
  return xs[idx] + (xs[idx + 1] - xs[idx]) * frac;
}

function parseRouteFromHash(): PageRoute {
  const h = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (h === 'sport-kits') return 'sport-kits';
  if (h === 'ambassadors') return 'ambassadors';
  if (h === 'catalog') return 'catalog';
  if (h === 'team-orders') return 'team-orders';
  if (h === 'about') return 'about';
  if (h === 'contact') return 'contact';
  return 'home';
}

export default function App() {
  const { lang, t } = useLanguage();
  const [introDone, setIntroDone] = useState(false);
  const [currentPage, setCurrentPage] = useState<PageRoute>(parseRouteFromHash);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeTabId, setActiveTabId] = useState<string>(TOP_TABS[0].id);
  const [activeKitIndex, setActiveKitIndex] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<KitSize>('M');
  const [selectedColorIdx, setSelectedColorIdx] = useState<number>(0);
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>(null);
  const [currency, setCurrency] = useState<'USD' | 'ETB'>('ETB');
  const [addedFlash, setAddedFlash] = useState(false);

  const [customization, setCustomization] = useState<SquadCustomization>({
    playerName: '',
    squadNumber: '10',
    printMethod: 'Sublimation',
    fabricGrade: 'Pro Match 160gsm',
  });

  const [bagItems, setBagItems] = useState<BagLineItem[]>([]);

  // DOM refs for 60fps imperative arc + scan animations
  const heroRef = useRef<HTMLElement | null>(null);
  const roomRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const tabBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pillRef = useRef<HTMLDivElement | null>(null);

  const mCurRef = useRef<HTMLDivElement | null>(null);
  const mNextRef = useRef<HTMLDivElement | null>(null);
  const mGridRef = useRef<HTMLDivElement | null>(null);
  const mScanRef = useRef<HTMLDivElement | null>(null);
  const thumbImgRef = useRef<HTMLDivElement | null>(null);

  const pendingTryOnRef = useRef<number | null>(null);

  const animState = useRef({
    pos: 0,
    target: 0,
    intro: 0,
    shownIdx: -1,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartPos: 0,
    lastPointerX: 0,
    lastPointerT: 0,
    velocityPxMs: 0,
    movedDist: 0,
    sx: 0,
    sy: 0,
    targetSx: 0,
    targetSy: 0,
    wheelAccum: 0,
    lastWheelStep: 0,
    activeCardTriggerIdx: -1,
    scanAnims: [] as Animation[],
  });

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((page: PageRoute) => {
    const nextHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Eagerly preload all kit cards + front/back athlete studio photos for instant zero-lag swaps
  useEffect(() => {
    const urls = new Set<string>();
    WANAW_KITS.forEach((kit) => {
      urls.add(kit.image);
      if (kit.modelImage) urls.add(kit.modelImage);
      if (kit.modelBackImage) urls.add(kit.modelBackImage);
    });
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeDrawer) {
        setActiveDrawer(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeDrawer]);

  useEffect(() => {
    const syncCw = () => {
      const heroEl = heroRef.current;
      const w = window.innerWidth;
      const h = heroEl ? heroEl.clientHeight : window.innerHeight;
      const cw = w < 768 ? Math.min(w * 0.3, 170) : Math.min(w * 0.148, h * 0.33);
      document.documentElement.style.setProperty('--CW', `${cw.toFixed(2)}px`);
    };
    syncCw();
    window.addEventListener('resize', syncCw);
    return () => window.removeEventListener('resize', syncCw);
  }, [currentPage]);

  const syncTabPill = useCallback(() => {
    if (currentPage !== 'home') return;
    const idx = TOP_TABS.findIndex((tab) => tab.id === activeTabId);
    const btn = tabBtnRefs.current[idx];
    const pill = pillRef.current;
    if (!btn || !pill) return;
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.transform = `translateX(${btn.offsetLeft}px)`;
  }, [activeTabId, currentPage, lang]);

  useEffect(() => {
    const frame = requestAnimationFrame(syncTabPill);
    document.fonts?.ready.then(syncTabPill).catch(() => {});
    window.addEventListener('resize', syncTabPill);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', syncTabPill);
    };
  }, [syncTabPill]);

  const runTryOn = useCallback((kitIdx: number) => {
    const kit = WANAW_KITS[kitIdx];
    const curEl = mCurRef.current;
    const nextEl = mNextRef.current;
    const gridEl = mGridRef.current;
    const scanEl = mScanRef.current;
    if (!kit || !curEl || !nextEl || !gridEl || !scanEl) return;

    animState.current.scanAnims.forEach((a) => a.cancel());
    animState.current.scanAnims = [];

    setActiveKitIndex(kitIdx);
    setSelectedColorIdx(0);

    if (!reducedMotionRef.current && thumbImgRef.current) {
      thumbImgRef.current.animate(
        [
          { transform: 'translateY(42%) scale(0.86)' },
          { transform: 'translateY(0) scale(1)' },
        ],
        {
          duration: 360,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        },
      );
    }

    const applyKitBg = (el: HTMLDivElement) => {
      el.style.backgroundImage = `url(${kit.modelImage ?? kit.image})`;
      el.style.backgroundSize = kit.modelStyle.size;
      el.style.backgroundPosition = `${kit.modelStyle.posX} ${kit.modelStyle.posY}`;
    };

    if (reducedMotionRef.current || curEl.style.opacity === '0') {
      applyKitBg(curEl);
      curEl.style.opacity = '1';
      nextEl.style.clipPath = 'inset(0 0 100% 0)';
      return;
    }

    applyKitBg(nextEl);
    nextEl.style.clipPath = 'inset(0 0 100% 0)';

    const scanEase = 'cubic-bezier(0.22, 1, 0.36, 1)';

    // Trigger diagonal glossy sheen on the newly selected kit card
    const activeCard = cardRefs.current[kitIdx];
    if (activeCard) {
      activeCard.classList.remove('sheen-run');
      void activeCard.offsetWidth;
      activeCard.classList.add('sheen-run');
    }

    const clipAnim = nextEl.animate(
      [
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)' },
      ],
      { duration: 860, easing: scanEase, fill: 'forwards' },
    );

    const gridAnim = gridEl.animate(
      [
        { clipPath: 'inset(0 0 100% 0)', opacity: 0.9 },
        { clipPath: 'inset(0 0 0% 0)', opacity: 1, offset: 0.5 },
        { clipPath: 'inset(100% 0 0 0)', opacity: 0.25 },
      ],
      { duration: 940, easing: scanEase },
    );

    const scanAnim = scanEl.animate(
      [
        { top: '0%', transform: 'scaleX(0.32)', opacity: 0 },
        { top: '6%', transform: 'scaleX(1.04)', opacity: 1, offset: 0.1 },
        { top: '92%', transform: 'scaleX(1.04)', opacity: 1, offset: 0.88 },
        { top: '100%', transform: 'scaleX(0.32)', opacity: 0 },
      ],
      { duration: 860, easing: scanEase },
    );

    const settleAnim = nextEl.animate(
      [
        { transform: 'scale(1.032)' },
        { transform: 'scale(1)' },
      ],
      { duration: 920, easing: 'ease-out' },
    );

    animState.current.scanAnims = [clipAnim, gridAnim, scanAnim, settleAnim];

    clipAnim.onfinish = () => {
      applyKitBg(curEl);
      curEl.style.opacity = '1';
      nextEl.style.clipPath = 'inset(0 0 100% 0)';
      animState.current.scanAnims.forEach((a) => a.cancel());
      animState.current.scanAnims = [];
    };
  }, []);

  const spinArcToKit = useCallback((kitIdx: number) => {
    const st = animState.current;
    const total = WANAW_KITS.length;
    const currentMod = mod(st.target, total);
    let diff = mod(kitIdx - currentMod, total);
    if (diff > total / 2) diff -= total;
    st.target = Math.round(st.target + diff);
  }, []);

  useEffect(() => {
    if (currentPage !== 'home' || !introDone) return;

    animState.current.shownIdx = -1;
    animState.current.intro = 0;
    if (pendingTryOnRef.current !== null) {
      spinArcToKit(pendingTryOnRef.current);
      pendingTryOnRef.current = null;
    }

    let rafId = 0;
    const seeds = Array.from({ length: CARD_COUNT }, (_, i) => i * 1.15);

    const tick = (nowMs: number) => {
      const st = animState.current;
      const nowSec = nowMs * 0.001;
      const W = window.innerWidth;
      const H = heroRef.current ? heroRef.current.clientHeight : window.innerHeight;
      const isPhone = W < 768;
      const xsMultipliers = isPhone
        ? [0, 0.36, 0.5, 0.56, 0.6, 0.62]
        : [0, 0.215, 0.345, 0.432, 0.49, 0.52];
      const xs = xsMultipliers.map((m) => m * W);

      if (!st.dragging) {
        if (reducedMotionRef.current) {
          st.pos = st.target;
        } else {
          const diff = st.target - st.pos;
          st.pos += Math.abs(diff) < 0.001 ? diff : diff * 0.19;
        }
      }

      if (reducedMotionRef.current) {
        st.intro = 1;
      } else if (st.intro < 1) {
        st.intro = Math.min(1, st.intro + 0.045);
      }
      const ie = 1 - Math.pow(1 - st.intro, 3);

      st.sx += (st.targetSx - st.sx) * 0.09;
      st.sy += (st.targetSy - st.sy) * 0.09;

      if (roomRef.current) {
        const rx = -st.sx * 22;
        const ry = -st.sy * 14;
        const rScale = 1.08 - 0.03 * ie;
        roomRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${rScale})`;
      }

      for (let i = 0; i < CARD_COUNT; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;

        const u = mod(i - st.pos + CARD_COUNT / 2, CARD_COUNT) - CARD_COUNT / 2;
        const a = Math.abs(u);
        const sg = Math.sign(u);

        const x = sg * xAt(a, xs) * ie;
        let s: number;
        let z: number;
        let opacity: number;
        let ry: number;

        if (a < 1) {
          s = 0.55 + 0.45 * a;
          z = -260 * (1 - a);
          opacity = a;
          ry = -sg * 16 * a;
        } else {
          s = 1 / (1 + 0.3 * Math.pow(a - 1, 1.15));
          z = -110 * (a - 1);
          opacity = 1;
          ry = -sg * (16 + 9 * Math.min(2, a - 1));
        }

        if (a > 3.4) {
          opacity *= Math.max(0, 1 - (a - 3.4) / 0.8);
        }

        const bob = reducedMotionRef.current
          ? 0
          : Math.sin(nowSec * 1.1 + seeds[i]) * H * 0.006 * Math.min(1, a);
        const y = bob - (1 - s) * H * 0.04;
        ry += st.sx * 10;

        const finalOpacity = opacity * ie;
        if (finalOpacity < 0.01) {
          card.style.display = 'none';
        } else {
          card.style.display = 'block';
          card.style.opacity = finalOpacity.toFixed(3);
          card.style.zIndex = String(a < 1 ? 1 : Math.round(100 - 10 * a));
          const scaleAll = s * (0.6 + 0.4 * ie);
          card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) perspective(1200px) translateZ(${z.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${(-st.sy * 5).toFixed(2)}deg) scale(${scaleAll.toFixed(4)})`;
        }
      }

      if (!st.dragging) {
        const targetIdx = mod(Math.round(st.target), WANAW_KITS.length);
        if (targetIdx !== st.shownIdx) {
          st.shownIdx = targetIdx;
          runTryOn(targetIdx);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [currentPage, introDone, runTryOn, spinArcToKit]);

  useEffect(() => {
    if (currentPage !== 'home') return;

    let lastScrolledAwayAt = window.scrollY > 12 ? performance.now() : 0;

    const onScroll = () => {
      if (window.scrollY > 12) {
        lastScrolledAwayAt = performance.now();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      animState.current.targetSx = e.clientX / window.innerWidth - 0.5;
      animState.current.targetSy = e.clientY / window.innerHeight - 0.5;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (activeDrawer) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        animState.current.target += 1;
      } else if (e.key === 'ArrowLeft') {
        animState.current.target -= 1;
      }
    };

    const onHeroWheel = (e: WheelEvent) => {
      if (activeDrawer) return;
      if (window.scrollY > 12) return;

      const now = performance.now();
      if (lastScrolledAwayAt > 0 && now - lastScrolledAwayAt < 450) {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      const st = animState.current;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      st.wheelAccum += delta;

      if (Math.abs(st.wheelAccum) >= 48 && now - st.lastWheelStep >= 165) {
        st.target += st.wheelAccum > 0 ? 1 : -1;
        st.wheelAccum = 0;
        st.lastWheelStep = now;
      }
    };

    const heroEl = heroRef.current;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    heroEl?.addEventListener('wheel', onHeroWheel, { passive: false });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      heroEl?.removeEventListener('wheel', onHeroWheel);
    };
  }, [activeDrawer, currentPage]);

  const getStepPx = () => {
    const w = window.innerWidth;
    return (w < 768 ? 0.36 : 0.215) * w;
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeDrawer) return;
    const targetEl = e.target as HTMLElement;
    const cardEl = targetEl.closest('[data-arc-card]') as HTMLElement | null;
    const cardIdx = cardEl ? Number(cardEl.dataset.cardIdx) : -1;

    const st = animState.current;
    st.dragging = true;
    st.dragStartX = e.clientX;
    st.dragStartY = e.clientY;
    st.dragStartPos = st.pos;
    st.lastPointerX = e.clientX;
    st.lastPointerT = performance.now();
    st.velocityPxMs = 0;
    st.movedDist = 0;
    st.activeCardTriggerIdx = cardIdx;

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = animState.current;
    if (!st.dragging) return;

    const dx = e.clientX - st.dragStartX;
    const dy = e.clientY - st.dragStartY;
    st.movedDist = Math.max(st.movedDist, Math.hypot(dx, dy));

    const now = performance.now();
    const dt = Math.max(1, now - st.lastPointerT);
    const instantV = (e.clientX - st.lastPointerX) / dt;
    st.velocityPxMs = st.velocityPxMs * 0.55 + instantV * 0.45;
    st.lastPointerX = e.clientX;
    st.lastPointerT = now;

    st.pos = st.dragStartPos - dx / getStepPx();
  };

  const handleStagePointerUp = () => {
    const st = animState.current;
    if (!st.dragging) return;
    st.dragging = false;

    if (st.movedDist < 6 && st.activeCardTriggerIdx >= 0) {
      const u =
        mod(st.activeCardTriggerIdx - st.pos + CARD_COUNT / 2, CARD_COUNT) -
        CARD_COUNT / 2;
      st.target = Math.round(st.pos + u);
    } else {
      st.target = Math.round(st.pos - st.velocityPxMs * 3.2);
    }
    st.activeCardTriggerIdx = -1;
  };

  const handleTabClick = (tab: (typeof TOP_TABS)[number]) => {
    setActiveTabId(tab.id);

    if (tab.opensDrawer) {
      navigateTo('team-orders');
      return;
    }

    if (typeof tab.targetItemIndex === 'number') {
      spinArcToKit(tab.targetItemIndex);
    }
  };

  const handleCardMouseEnter = (idx: number) => {
    if (reducedMotionRef.current) return;
    const card = cardRefs.current[idx];
    if (!card) return;
    card.classList.remove('sheen-run');
    void card.offsetWidth;
    card.classList.add('sheen-run');
  };

  const activeKit = WANAW_KITS[activeKitIndex] ?? WANAW_KITS[0];
  const activeColor = activeKit.colors[selectedColorIdx] ?? activeKit.colors[0];

  const activeKitName = lang === 'am' ? activeKit.nameAm : activeKit.name;
  const activeKitFabric = lang === 'am' ? activeKit.fabricAm : activeKit.fabric;
  const activeColorName = lang === 'am' ? activeColor.nameAm : activeColor.name;

  const displayPrice =
    currency === 'ETB'
      ? `ETB ${activeKit.priceEtb.toLocaleString('en-US')}`
      : `$${activeKit.priceUsd}`;

  const totalBagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems],
  );

  const addKitToBag = useCallback(
    (kit: WanawKitItem, size: KitSize, colorIdx: number) => {
      const color = kit.colors[colorIdx] ?? kit.colors[0];
      const customTag =
        customization.playerName || customization.squadNumber
          ? `${customization.playerName}-${customization.squadNumber}-${customization.printMethod}`
          : 'none';
      const key = `${kit.id}-${size}-${color.name}-${customTag}`;

      setBagItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
          );
        }
        return [
          ...prev,
          {
            key,
            kit,
            size,
            colorName: color.name,
            colorNameAm: color.nameAm,
            colorHex: color.hex,
            quantity: 1,
            customization:
              customization.playerName || customization.squadNumber
                ? { ...customization }
                : undefined,
          },
        ];
      });
    },
    [customization],
  );

  const handleAddToBag = () => {
    addKitToBag(activeKit, selectedSize, selectedColorIdx);
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 1400);
  };

  const handleTryOnFromCatalog = (kitIndex: number) => {
    if (kitIndex < 0) return;
    pendingTryOnRef.current = kitIndex;
    navigateTo('home');
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleReplayIntro = useCallback(() => {
    setActiveDrawer(null);
    setIntroDone(false);
  }, []);

  const handleTryOnAbove = useCallback(
    (kitIndex: number) => {
      spinArcToKit(kitIndex);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [spinArcToKit],
  );

  return (
    <div className="min-h-screen w-full bg-[#F5F2EC] text-[#111315] flex flex-col">
      {/* Sticky Multi-Page Top Navigation */}
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        bagCount={totalBagCount}
        onOpenBag={() => setActiveDrawer('bag')}
        onReplayIntro={handleReplayIntro}
      />

      {/* Dedicated Pages */}
      {currentPage === 'home' ? (
        <>
          <section
            id="studio"
            ref={heroRef}
            data-hero-spatial="true"
            aria-label={t(
              'Wanaw Sport Spatial Virtual Try-On Studio',
              'የዋናው ስፖርት 3D የማልያ መሞከሪያ ስቱዲዮ',
            )}
            className={`hero-spatial ${!activeDrawer ? 'spatial-app-cursor-none' : ''}`}
          >
            {/* Softly Blurred Wanaw Stadium Showroom Backdrop */}
            <div
              ref={roomRef}
              className="room"
              style={{ backgroundImage: `url(${SHOWROOM_BACKDROP})` }}
              aria-hidden="true"
            />

            {/* Crisp Editorial Brand Lockup with Official Wanaw Logo (Desktop) */}
            <div className="hidden lg:block absolute top-[84px] left-[max(18px,1.8vw)] z-[25] pointer-events-none select-none max-w-[245px]">
              <WanawLogo variant="light" className="h-11 w-auto mb-1.5" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111315]/75">
                ዋናው የስፖርት አልባሳት
              </p>
              <p
                className="text-[20px] font-extrabold tracking-tight text-[#111315] leading-[1.08] mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(
                  'Built in Africa, Designed to Move the World',
                  'በአፍሪካ ጠቢባን የተሠራ፣ ለዓለም መድረክ የበቃ',
                )}
              </p>
            </div>

            {/* Category Tabs */}
            <nav
              ref={tabsRef}
              className="tabs glass"
              aria-label={t('Wanaw Sport Kit Categories', 'የዋናው ስፖርት ኪት ምድቦች')}
            >
              <div ref={pillRef} className="tabs-pill" aria-hidden="true" />
              {TOP_TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabBtnRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => handleTabClick(tab)}
                  className={`tab-btn ${activeTabId === tab.id ? 'active' : ''}`}
                >
                  {lang === 'am' ? tab.labelAm : tab.label}
                </button>
              ))}
            </nav>

            {/* Left Glass Tool Rail */}
            <aside className="rail glass" aria-label={t('Studio Controls', 'የስቱዲዮ መቆጣጠሪያ')}>
              <button
                type="button"
                onClick={() => setActiveDrawer(null)}
                aria-label={t('Spatial Try-On View', '3D መሞከሪያ')}
                title={t('Spatial Try-On', '3D መሞከሪያ')}
                className={`rail-btn ${activeDrawer === null ? 'active' : ''}`}
              >
                <Shirt className="w-5 h-5" strokeWidth={1.9} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveDrawer(activeDrawer === 'bag' ? null : 'bag')
                }
                aria-label={t(`Kit Bag (${totalBagCount} items)`, `የኪት ቦርሳ (${totalBagCount})`)}
                title={t('Kit Bag & Team Quote', 'የኪት ቦርሳ እና የቡድን ዋጋ')}
                className={`rail-btn ${activeDrawer === 'bag' ? 'active' : ''}`}
              >
                <ShoppingBag className="w-5 h-5" strokeWidth={1.9} />
                {totalBagCount > 0 && (
                  <span
                    className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8F1D24] text-white text-[10px] font-bold grid place-items-center tabular-nums shadow-sm"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {totalBagCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveDrawer(
                    activeDrawer === 'customizer' ? null : 'customizer',
                  )
                }
                aria-label={t('Squad Name & Number Customizer', 'የጀርባ ስም እና ቁጥር ማስተካከያ')}
                title={t('Squad Print Customizer', 'የጀርባ ህትመት ማስተካከያ')}
                className={`rail-btn ${activeDrawer === 'customizer' ? 'active' : ''}`}
              >
                <Hash className="w-5 h-5" strokeWidth={1.9} />
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveDrawer(activeDrawer === 'studio' ? null : 'studio')
                }
                aria-label={t(
                  'Wanaw Addis Ababa Factory & Team Orders',
                  'የዋናው አዲስ አበባ ፋብሪካ እና የቡድን ትዕዛዞች',
                )}
                title={t('Wanaw Studio & Factory', 'ዋናው ስቱዲዮ እና ፋብሪካ')}
                className={`rail-btn ${activeDrawer === 'studio' ? 'active' : ''}`}
              >
                <Factory className="w-5 h-5" strokeWidth={1.9} />
              </button>

              <button
                type="button"
                onClick={handleReplayIntro}
                aria-label={t('Replay Wanaw Matchday Intro Video', 'የጨዋታ ፊልሙን እንደገና አጫውት')}
                title={t('Watch Match Film', 'የጨዋታ ፊልም ይመልከቱ')}
                className="rail-btn"
              >
                <Play className="w-4 h-4 fill-current" />
              </button>
            </aside>

            {/* 3D Spatial Garment Arc Stage */}
            <div
              className="stage"
              data-stage="true"
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
            >
              <div className="arc">
                {Array.from({ length: CARD_COUNT }, (_, i) => {
                  const kit = WANAW_KITS[i % WANAW_KITS.length];
                  const cardPrice =
                    currency === 'ETB'
                      ? `ETB ${kit.priceEtb.toLocaleString('en-US')}`
                      : `$${kit.priceUsd}`;

                  return (
                    <div
                      key={i}
                      ref={(el) => {
                        cardRefs.current[i] = el;
                      }}
                      data-arc-card="true"
                      data-card-idx={i}
                      onMouseEnter={() => handleCardMouseEnter(i)}
                      className="card glass"
                    >
                      <div
                        className="g"
                        style={{
                          backgroundImage: `url(${kit.image})`,
                          backgroundSize: kit.garmentStyle.size,
                          backgroundPosition: `${kit.garmentStyle.posX} ${kit.garmentStyle.posY}`,
                        }}
                      />
                      <WanawLogo
                        variant="badge"
                        className="absolute top-3 left-3 w-7 h-7 z-[3] opacity-90 pointer-events-none"
                      />
                      <div className="meta-kicker">
                        {lang === 'am' ? kit.categoryAm : kit.category}
                      </div>
                      <div className="name">
                        {lang === 'am' ? kit.nameAm : kit.name}
                      </div>
                      <div className="price">{cardPrice}</div>
                      <div className="sheen" aria-hidden="true" />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Centered Athlete Model + Horizontal Scan-Line Try-On Reveal */}
            <div className="model" aria-hidden="true">
              <div
                ref={mCurRef}
                id="mCur"
                className="model-layer"
                style={{ opacity: 0 }}
              />
              <div
                ref={mNextRef}
                id="mNext"
                className="model-layer"
                style={{ clipPath: 'inset(0 0 100% 0)' }}
              />
              <div ref={mGridRef} className="model-grid" />
              <div ref={mScanRef} className="model-scan" />
            </div>

            {/* Left / Right Glass Arrow Buttons */}
            <button
              type="button"
              onClick={() => {
                animState.current.target -= 1;
              }}
              aria-label={t('Previous Wanaw kit', 'ቀዳሚ ማልያ')}
              className="arrow-btn arrow-left glass"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2.2} />
            </button>

            <button
              type="button"
              onClick={() => {
                animState.current.target += 1;
              }}
              aria-label={t('Next Wanaw kit', 'ቀጣይ ማልያ')}
              className="arrow-btn arrow-right glass"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2.2} />
            </button>

            {/* Bottom Glass Buy & Configuration Card */}
            <div
              className="buy glass"
              aria-label={t('Selected Kit Configuration', 'የተመረጠው ማልያ መረጃ')}
            >
              <div className="buy-thumb">
                <div
                  ref={thumbImgRef}
                  className="buy-thumb-img"
                  style={{
                    backgroundImage: `url(${activeKit.image})`,
                    backgroundSize: activeKit.garmentStyle.size,
                    backgroundPosition: `${activeKit.garmentStyle.posX} ${activeKit.garmentStyle.posY}`,
                  }}
                />
              </div>

              <div className="min-w-[138px] flex-1">
                <RollingText
                  text={activeKitName}
                  reducedMotion={reducedMotion}
                  className="text-[16px] font-semibold tracking-tight text-white"
                />
                <div className="flex items-center gap-2 mt-0.5">
                  <RollingText
                    text={displayPrice}
                    reducedMotion={reducedMotion}
                    className="text-[14px] font-semibold text-white/95 tabular-nums w-24"
                  />
                  <span className="hidden sm:inline text-[11px] text-white/75 truncate">
                    · {activeKitFabric}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-white/85">
                  {t('Size', 'መጠን')}
                </span>
                <div className="flex items-center gap-1.5">
                  {KIT_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`size-chip ${selectedSize === sz ? 'active' : ''}`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 min-w-[116px]">
                <RollingText
                  text={`${t('Color', 'ቀለም')} · ${activeColorName}`}
                  reducedMotion={reducedMotion}
                  className="text-[11px] font-medium text-white/90"
                />
                <div className="flex items-center gap-2">
                  {activeKit.colors.map((c, idx) => (
                    <button
                      key={c.name}
                      type="button"
                      aria-label={`${t('Select colorway', 'ቀለም ምረጥ')} ${lang === 'am' ? c.nameAm : c.name}`}
                      onClick={() => setSelectedColorIdx(idx)}
                      className={`color-dot ${selectedColorIdx === idx ? 'active' : ''}`}
                      style={{
                        background: `linear-gradient(135deg, ${c.hex} 62%, ${c.accentHex} 62%)`,
                      }}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToBag}
                className="ml-auto px-4 py-2.5 rounded-xl bg-[#111315] hover:bg-[#23262B] text-white text-xs font-semibold tracking-wide whitespace-nowrap shrink-0 transition-all active:scale-95 flex items-center gap-1.5 shadow-md"
              >
                {addedFlash ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{t('Added', 'ታክሏል')}</span>
                  </>
                ) : (
                  <span>{t('Add to Bag', 'ወደ ቦርሳ ጨምር')}</span>
                )}
              </button>
            </div>

            {/* Down-Arrow Trigger to Scroll Below the Try-On Hero */}
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById('home-details')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
              aria-label={t(
                'Scroll down to Wanaw Sport collections and brand overview',
                'ወደ ዋናው ስፖርት ስብስቦች ወደ ታች ይውረዱ',
              )}
              className="inline-flex items-center gap-1.5 absolute bottom-[calc(3.2vh+152px)] right-3 lg:bottom-[4.4vh] lg:right-[max(18px,1.8vw)] z-30 glass px-3.5 py-2 rounded-full text-[11px] font-semibold text-[#111315] hover:bg-white/75 transition-colors cursor-pointer whitespace-nowrap shadow-md"
            >
              <span className="hidden sm:inline">
                {t('Explore Below', 'ወደ ታች ይመልከቱ')}
              </span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </section>

          <HomeSections
            currency={currency}
            onChangeCurrency={setCurrency}
            onTryOnKitAbove={handleTryOnAbove}
            onNavigate={navigateTo}
            onReplayIntro={handleReplayIntro}
          />

          <SiteFooter onNavigate={navigateTo} />
        </>
      ) : (
        <>
          <main className="flex-1">
            {currentPage === 'sport-kits' && (
              <SportKitsPage
                onNavigate={navigateTo}
                onTryOnKit={handleTryOnFromCatalog}
              />
            )}
            {currentPage === 'ambassadors' && (
              <AmbassadorsPage
                onNavigate={navigateTo}
                onTryOnKit={handleTryOnFromCatalog}
              />
            )}
            {currentPage === 'catalog' && (
              <CatalogPage
                currency={currency}
                onChangeCurrency={setCurrency}
                onTryOnKit={handleTryOnFromCatalog}
                onQuickAddKit={addKitToBag}
                onGoToTeamOrders={() => navigateTo('team-orders')}
              />
            )}
            {currentPage === 'team-orders' && (
              <TeamOrdersPage
                currency={currency}
                onChangeCurrency={setCurrency}
              />
            )}
            {currentPage === 'about' && <AboutPage onNavigate={navigateTo} />}
            {currentPage === 'contact' && <ContactPage />}
          </main>
          <SiteFooter onNavigate={navigateTo} />
        </>
      )}

      {/* Slide-Over Drawers */}
      <WanawDrawers
        activeDrawer={activeDrawer}
        onClose={() => setActiveDrawer(null)}
        bagItems={bagItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setBagItems([])}
        customization={customization}
        onChangeCustomization={setCustomization}
        currency={currency}
        onChangeCurrency={setCurrency}
      />

      {/* Custom 58px Frosted Glass Cursor (Active inside Home Spatial Hero) */}
      <SpatialCursor enabled={introDone && currentPage === 'home' && !activeDrawer} />

      {/* Realistic Stadium Match-Action Preloader Intro */}
      {!introDone && (
        <IntroMatchPreloader
          reducedMotion={reducedMotion}
          onComplete={() => setIntroDone(true)}
        />
      )}
    </div>
  );
}

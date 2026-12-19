import type {
  BadgePlacement,
  SponsorPlacement,
  SublimationPattern,
} from '../components/SublimationJerseyPreview';

export interface CustomKitRenderParams {
  imageUrl: string;
  mirrorX?: boolean;
  angleBucket: 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;
  collarType: 'V-Neck' | 'O-Neck';
  sleeveType: 'Short Sleeve' | 'Full Sleeve';
  primaryHex: string;
  trimHex: string;
  pattern: SublimationPattern;
  badgeMode: 'wanaw' | 'custom' | 'none';
  badgeImage: HTMLImageElement | null;
  wanawLogoImage: HTMLImageElement | null;
  badgePlacement: BadgePlacement;
  sponsorText: string;
  sponsorImage: HTMLImageElement | null;
  sponsorPlacement: SponsorPlacement;
  sponsorScale: number;
  previewName: string;
  previewNumber: string;
}

export interface CachedBaseImage {
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
  fabricMask: Uint8Array; // 0..255 clean despeckled cool-white kit mask
  goldMask: Uint8Array; // 0..255 clean despeckled golden-yellow trim mask
  srcLuma: Float32Array; // 0..1 per pixel
  medianWhiteLuma: number;
  medianGoldLuma: number;
  jerseyXMin: number; // normalized 0..1 torso+sleeve bounds
  jerseyXMax: number;
  jerseyYMin: number;
  jerseyYMax: number;
}

const BASE_CACHE = new Map<string, CachedBaseImage>();
const DYED_BASE_CACHE = new Map<string, HTMLCanvasElement>();
const DYED_BASE_MAX = 48;
const IMAGE_PROMISE_CACHE = new Map<string, Promise<HTMLImageElement>>();
const TINTED_LOGO_CACHE = new Map<string, HTMLCanvasElement>();

const WORK_WIDTH = 540;
const WORK_HEIGHT = 720;

function getTintedLogoCanvas(
  img: HTMLImageElement,
  color: string,
): HTMLCanvasElement {
  const key = `${img.src}|${color}`;
  const cached = TINTED_LOGO_CACHE.get(key);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth || 200;
  c.height = img.naturalHeight || 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, c.width, c.height);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  TINTED_LOGO_CACHE.set(key, c);
  return c;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1e-6));
  return t * t * (3 - 2 * t);
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return [242, 239, 233];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHslDeg(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) * 0.5;
  const d = max - min;
  if (d < 1e-5) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) {
    h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  } else if (max === gn) {
    h = ((bn - rn) / d + 2) * 60;
  } else {
    h = ((rn - gn) / d + 4) * 60;
  }
  return [h, s, l];
}

function hslDegToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = ((h % 360) + 360) % 360 / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0, g1 = 0, b1 = 0;
  if (hp < 1) { r1 = c; g1 = x; }
  else if (hp < 2) { r1 = x; g1 = c; }
  else if (hp < 3) { g1 = c; b1 = x; }
  else if (hp < 4) { g1 = x; b1 = c; }
  else if (hp < 5) { r1 = x; b1 = c; }
  else { r1 = c; b1 = x; }
  const m = l - c * 0.5;
  return [
    Math.round(Math.max(0, Math.min(255, (r1 + m) * 255))),
    Math.round(Math.max(0, Math.min(255, (g1 + m) * 255))),
    Math.round(Math.max(0, Math.min(255, (b1 + m) * 255))),
  ];
}

/**
 * Gently enrich match-day fabric saturation & clarity so dyed colors look
 * crisp, rich, and vivid instead of dull or dusty under studio lighting.
 */
function enrichSwatchRgb(r: number, g: number, b: number, isTrim = false): [number, number, number] {
  const [h, s, l] = rgbToHslDeg(r, g, b);
  // Keep neutral obsidian / crisp white / ivory pure
  if (s < 0.14 || l > 0.88 || l < 0.08) {
    return [r, g, b];
  }
  const satBoost = isTrim ? 1.24 : 1.22;
  const lumaLift = isTrim ? 0.03 : l < 0.35 ? 0.045 : 0.02;
  const nextS = Math.min(0.92, s * satBoost);
  const nextL = Math.min(0.76, Math.max(0.14, l + lumaLift));
  return hslDegToRgb(h, nextS, nextL);
}

export function loadImageCached(url: string): Promise<HTMLImageElement> {
  const existing = IMAGE_PROMISE_CACHE.get(url);
  if (existing) return existing;
  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      IMAGE_PROMISE_CACHE.delete(url);
      reject(err);
    };
    img.src = url;
  });
  IMAGE_PROMISE_CACHE.set(url, promise);
  return promise;
}

/**
 * 3x3 binary majority despeckle (removes JPEG edge dots & fills tiny pinholes).
 */
function despeckleBinary(mask: Uint8Array, W: number, H: number, minNeighbors: number): Uint8Array {
  const out = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    const row = y * W;
    for (let x = 1; x < W - 1; x++) {
      let sum = 0;
      const idx = row + x;
      sum += mask[idx - W - 1] + mask[idx - W] + mask[idx - W + 1];
      sum += mask[idx - 1] + mask[idx] + mask[idx + 1];
      sum += mask[idx + W - 1] + mask[idx + W] + mask[idx + W + 1];
      out[idx] = sum >= minNeighbors ? 1 : 0;
    }
  }
  return out;
}

/**
 * Remove tiny isolated connected components (< minArea pixels) so ZERO stray
 * specks or boot swooshes ever receive kit dye.
 */
function removeSmallComponents(mask: Uint8Array, W: number, H: number, minArea: number): Uint8Array {
  const total = W * H;
  const visited = new Uint8Array(total);
  const out = new Uint8Array(total);
  const queue = new Int32Array(total);

  for (let i = 0; i < total; i++) {
    if (!mask[i] || visited[i]) continue;
    let head = 0;
    let tail = 0;
    queue[tail++] = i;
    visited[i] = 1;

    while (head < tail) {
      const cur = queue[head++];
      const x = cur % W;
      const y = (cur - x) / W;

      if (x > 0 && mask[cur - 1] && !visited[cur - 1]) {
        visited[cur - 1] = 1;
        queue[tail++] = cur - 1;
      }
      if (x < W - 1 && mask[cur + 1] && !visited[cur + 1]) {
        visited[cur + 1] = 1;
        queue[tail++] = cur + 1;
      }
      if (y > 0 && mask[cur - W] && !visited[cur - W]) {
        visited[cur - W] = 1;
        queue[tail++] = cur - W;
      }
      if (y < H - 1 && mask[cur + W] && !visited[cur + W]) {
        visited[cur + W] = 1;
        queue[tail++] = cur + W;
      }
    }

    if (tail >= minArea) {
      for (let k = 0; k < tail; k++) {
        out[queue[k]] = 1;
      }
    }
  }
  return out;
}

/**
 * Crisp 1px anti-aliased edge feather on a clean binary mask (0..255).
 * Produces razor-sharp studio edges with zero blurry halo washout.
 */
function featherMask(bin: Uint8Array, W: number, H: number): Uint8Array {
  const out = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    const row = y * W;
    for (let x = 1; x < W - 1; x++) {
      const idx = row + x;
      const c = bin[idx];
      const n4 = bin[idx - 1] + bin[idx + 1] + bin[idx - W] + bin[idx + W];
      if (c === 1) {
        // Interior pixel stays 100% opaque solid 255; outer border eases cleanly
        out[idx] = n4 === 4 ? 255 : n4 === 3 ? 236 : 196;
      } else {
        // Outside pixel touches max 1px subtle AA fringe only if surrounded on 3+ sides
        out[idx] = n4 >= 3 ? 115 : n4 === 2 ? 28 : 0;
      }
    }
  }
  return out;
}

/**
 * One-time high-precision computer-vision segmentation of a studio athlete photo.
 * Uses 4-border seamless backdrop flood-fill, chromaticity separation, skin-vs-gold
 * rejection, morphological despeckling, and small-island removal.
 */
export function getBaseImageData(url: string, img: HTMLImageElement): CachedBaseImage {
  const cached = BASE_CACHE.get(url);
  if (cached) return cached;

  const W = WORK_WIDTH;
  const H = WORK_HEIGHT;
  const total = W * H;

  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context');
  }
  ctx.drawImage(img, 0, 0, W, H);
  const raw = ctx.getImageData(0, 0, W, H);
  const pixels = new Uint8ClampedArray(raw.data);

  // 1. Sample exact seamless studio backdrop RGB row-by-row from left & right margins
  const rawLR = new Float32Array(H);
  const rawLG = new Float32Array(H);
  const rawLB = new Float32Array(H);
  const rawRR = new Float32Array(H);
  const rawRG = new Float32Array(H);
  const rawRB = new Float32Array(H);
  const sampleW = 30;

  for (let y = 0; y < H; y++) {
    let lr = 0, lg = 0, lb = 0;
    let rr = 0, rg = 0, rb = 0;
    const rowOff = y * W * 4;
    for (let x = 6; x < 6 + sampleW; x++) {
      const li = rowOff + x * 4;
      lr += pixels[li];
      lg += pixels[li + 1];
      lb += pixels[li + 2];
      const ri = rowOff + (W - 7 - x) * 4;
      rr += pixels[ri];
      rg += pixels[ri + 1];
      rb += pixels[ri + 2];
    }
    rawLR[y] = lr / sampleW;
    rawLG[y] = lg / sampleW;
    rawLB[y] = lb / sampleW;
    rawRR[y] = rr / sampleW;
    rawRG[y] = rg / sampleW;
    rawRB[y] = rb / sampleW;
  }

  // Smooth backdrop row profiles vertically (removes subtle noise bands)
  const bgLR = new Float32Array(H);
  const bgLG = new Float32Array(H);
  const bgLB = new Float32Array(H);
  const bgRR = new Float32Array(H);
  const bgRG = new Float32Array(H);
  const bgRB = new Float32Array(H);
  const rSmooth = 8;
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - rSmooth);
    const y1 = Math.min(H - 1, y + rSmooth);
    let lr = 0, lg = 0, lb = 0, rr = 0, rg = 0, rb = 0;
    const count = y1 - y0 + 1;
    for (let yy = y0; yy <= y1; yy++) {
      lr += rawLR[yy]; lg += rawLG[yy]; lb += rawLB[yy];
      rr += rawRR[yy]; rg += rawRG[yy]; rb += rawRB[yy];
    }
    bgLR[y] = lr / count; bgLG[y] = lg / count; bgLB[y] = lb / count;
    bgRR[y] = rr / count; bgRG[y] = rg / count; bgRB[y] = rb / count;
  }

  // Precompute luma, saturation, coolness & distBg per pixel
  const srcLuma = new Float32Array(total);
  const isBg = new Uint8Array(total);
  const canBeBg = new Uint8Array(total);

  for (let y = 0; y < H; y++) {
    const row = y * W;
    const bLR = bgLR[y], bLG = bgLG[y], bLB = bgLB[y];
    const bRR = bgRR[y], bRG = bgRG[y], bRB = bgRB[y];
    for (let x = 0; x < W; x++) {
      const idx = row + x;
      const pi = idx * 4;
      const r = pixels[pi];
      const g = pixels[pi + 1];
      const b = pixels[pi + 2];

      const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      srcLuma[idx] = luma;

      const tx = x / (W - 1);
      const bgR = bLR + (bRR - bLR) * tx;
      const bgG = bLG + (bRG - bLG) * tx;
      const bgB = bLB + (bRB - bLB) * tx;

      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const distBg = Math.sqrt(dr * dr + dg * dg + db * db);
      const coolness = (bgR - bgB) - (r - b); // > +8 means distinctly cooler white than warm cream wall

      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

      // Mark pixels eligible for studio wall/floor flood-fill
      if (luma > 0.64 && sat < 0.22 && distBg < 34 && coolness < 8.5) {
        canBeBg[idx] = 1;
      }
      // Strict enclosed cream-wall gap killer (e.g. narrow space between hand and shorts)
      if (luma > 0.72 && distBg < 19 && coolness < 5.5 && r - b >= 10) {
        isBg[idx] = 1;
      }
    }
  }

  // 2. Fast BFS flood-fill from all 4 borders removes 100% of cream wall, thigh gap & bright floor!
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryPushBg = (idx: number) => {
    if (!isBg[idx] && canBeBg[idx]) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };
  for (let x = 0; x < W; x++) {
    tryPushBg(x);
    tryPushBg((H - 1) * W + x);
  }
  for (let y = 1; y < H - 1; y++) {
    tryPushBg(y * W);
    tryPushBg(y * W + W - 1);
  }

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % W;
    const y = (cur - x) / W;
    if (x > 0) tryPushBg(cur - 1);
    if (x < W - 1) tryPushBg(cur + 1);
    if (y > 0) tryPushBg(cur - W);
    if (y < H - 1) tryPushBg(cur + W);
  }

  // 3. Classify Golden-Yellow Trim (strictly rejecting Ethiopian brown skin!)
  const rawGold = new Uint8Array(total);
  const yTop = Math.floor(H * 0.175);
  const yBot = Math.floor(H * 0.883);
  const xPad = Math.floor(W * 0.19);
  const xPadR = W - xPad;

  for (let y = yTop; y <= yBot; y++) {
    const row = y * W;
    for (let x = xPad; x < xPadR; x++) {
      const idx = row + x;
      if (isBg[idx]) continue;
      const pi = idx * 4;
      const r = pixels[pi];
      const g = pixels[pi + 1];
      const b = pixels[pi + 2];

      const warmth = r - b;
      const gbDiff = g - b;
      if (warmth < 42 || gbDiff < 30 || r < 135) continue;

      // Key separator: Skin has high (r - g) / (r - b) (~0.45..0.68).
      // Yellow-gold kit trim is much greener/yellower (~0.08..0.41).
      const redOverGreenRatio = (r - g) / warmth;
      if (redOverGreenRatio > 0.42) continue;

      const [hue, sat, luma] = rgbToHslDeg(r, g, b);
      if (hue >= 28 && hue <= 57 && sat >= 0.28 && luma >= 0.30 && luma <= 0.88) {
        rawGold[idx] = 1;
      }
    }
  }

  // Despeckle gold trim: removes isolated specks and heals JPEG pinhole edges on cuffs/collar
  let cleanGold = despeckleBinary(rawGold, W, H, 5);
  cleanGold = despeckleBinary(cleanGold, W, H, 4);
  cleanGold = removeSmallComponents(cleanGold, W, H, 28);

  // 4. Classify Pure Cool-White Kit Fabric (jersey + sleeves + shorts + socks)
  const rawFabric = new Uint8Array(total);
  const yKitEnd = Math.floor(H * 0.685);
  const ySockStart = Math.floor(H * 0.775);
  const ySockEnd = Math.floor(H * 0.884);

  for (let y = yTop; y <= ySockEnd; y++) {
    const inUpperKit = y <= yKitEnd;
    const inSockBand = y >= ySockStart && y <= ySockEnd;
    if (!inUpperKit && !inSockBand) continue;

    const row = y * W;
    const bLR = bgLR[y], bLG = bgLG[y], bLB = bgLB[y];
    const bRR = bgRR[y], bRG = bgRG[y], bRB = bgRB[y];

    for (let x = xPad; x < xPadR; x++) {
      const idx = row + x;
      if (isBg[idx] || cleanGold[idx]) continue;

      const pi = idx * 4;
      const r = pixels[pi];
      const g = pixels[pi + 1];
      const b = pixels[pi + 2];
      const luma = srcLuma[idx];

      // Strictly reject dark hair, boots, drawstring, and deep brown skin
      if (luma < 0.48) continue;

      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
      if (sat > 0.165) continue;

      const tx = x / (W - 1);
      const bgR = bLR + (bRR - bLR) * tx;
      const bgG = bLG + (bRG - bLG) * tx;
      const bgB = bLB + (bRB - bLB) * tx;
      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const distBg = Math.sqrt(dr * dr + dg * dg + db * db);
      const warmth = r - b;
      const coolness = (bgR - bgB) - warmth;

      // Extra guard against subtle cream floor glow around ankles/socks
      if (inSockBand) {
        if (coolness >= 4.0 && distBg >= 10 && warmth <= 15) {
          rawFabric[idx] = 1;
        }
      } else {
        // Jersey / sleeves / shorts: cool-white vs warm-cream wall OR neutral shaded fabric fold
        if (
          (coolness >= 6.5 && warmth <= 16) ||
          (distBg >= 24 && sat <= 0.105 && warmth <= 11 && luma >= 0.50)
        ) {
          rawFabric[idx] = 1;
        }
      }
    }
  }

  // Clean noise, close pinholes inside creases, and drop tiny stray islands (< 120 px)
  let cleanFabric = despeckleBinary(rawFabric, W, H, 5);
  cleanFabric = despeckleBinary(cleanFabric, W, H, 4);
  cleanFabric = removeSmallComponents(cleanFabric, W, H, 120);

  // Guarantee zero overlap: gold trim always wins cleanly over fabric
  for (let i = 0; i < total; i++) {
    if (cleanGold[i]) cleanFabric[i] = 0;
  }

  // 5. Measure actual 80th-percentile white fabric luma & median gold trim luma
  //    so EVERY angle has identical, punchy, true-to-swatch vibrant color brightness!
  const whiteHist = new Uint32Array(256);
  const goldHist = new Uint32Array(256);
  let whiteCount = 0;
  let goldCount = 0;

  // Measure jersey torso bounds automatically for accurate centered sublimation patterns
  const jYStart = Math.floor(H * 0.21);
  const jYEnd = Math.floor(H * 0.45);
  let jXMin = W;
  let jXMax = 0;

  for (let y = yTop; y <= ySockEnd; y++) {
    const row = y * W;
    const trackTorso = y >= jYStart && y <= jYEnd;
    for (let x = xPad; x < xPadR; x++) {
      const idx = row + x;
      if (cleanFabric[idx]) {
        const bin = Math.min(255, Math.max(0, Math.round(srcLuma[idx] * 255)));
        whiteHist[bin]++;
        whiteCount++;
        if (trackTorso) {
          if (x < jXMin) jXMin = x;
          if (x > jXMax) jXMax = x;
        }
      } else if (cleanGold[idx]) {
        const bin = Math.min(255, Math.max(0, Math.round(srcLuma[idx] * 255)));
        goldHist[bin]++;
        goldCount++;
      }
    }
  }

  const pickPercentile = (hist: Uint32Array, count: number, pct: number, fallback: number): number => {
    if (count < 20) return fallback;
    const target = Math.floor(count * pct);
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= target) return i / 255;
    }
    return fallback;
  };

  const medianWhiteLuma = Math.max(0.76, Math.min(0.95, pickPercentile(whiteHist, whiteCount, 0.78, 0.89)));
  const medianGoldLuma = Math.max(0.52, Math.min(0.80, pickPercentile(goldHist, goldCount, 0.62, 0.68)));

  if (jXMax <= jXMin) {
    jXMin = Math.floor(W * 0.34);
    jXMax = Math.floor(W * 0.66);
  }

  const fabricMask = featherMask(cleanFabric, W, H);
  const goldMask = featherMask(cleanGold, W, H);

  const entry: CachedBaseImage = {
    width: W,
    height: H,
    pixels,
    fabricMask,
    goldMask,
    srcLuma,
    medianWhiteLuma,
    medianGoldLuma,
    jerseyXMin: jXMin / W,
    jerseyXMax: jXMax / W,
    jerseyYMin: 0.19,
    jerseyYMax: 0.468,
  };
  BASE_CACHE.set(url, entry);
  return entry;
}

/**
 * Sample clean procedural Ethiopian Tibeb, Chevron, or Pinstripe sublimation ink intensity (0..1).
 */
function sampleSublimationPattern(
  pattern: SublimationPattern,
  u: number,
  v: number,
  mirror: boolean,
): number {
  if (pattern === 'solid') return 0;
  const x = mirror ? 1 - u : u;

  if (pattern === 'pinstripe') {
    const freq = x * 17;
    const frac = freq - Math.floor(freq);
    const line = smoothstep(0.41, 0.45, frac) * (1 - smoothstep(0.55, 0.59, frac));
    return line * 0.86;
  }

  if (pattern === 'chevron') {
    const cx = Math.abs(x - 0.5) * 1.45;
    const band = (v * 5.0 - cx * 1.75 + 10) % 1;
    const sharp = smoothstep(0.26, 0.32, band) * (1 - smoothstep(0.58, 0.64, band));
    const fade = 1 - smoothstep(0.78, 1.0, v) * 0.25;
    return sharp * fade * 0.86;
  }

  // 'tibeb' — Iconic Ethiopian woven diamond-loom sash & subtle overall weave
  const tx = (x * 10) % 1;
  const ty = (v * 8.5) % 1;
  const dx = Math.abs(tx - 0.5);
  const dy = Math.abs(ty - 0.5);
  const diamondDist = dx + dy;
  const outerDiamond =
    smoothstep(0.25, 0.31, diamondDist) * (1 - smoothstep(0.42, 0.48, diamondDist));
  const innerDot = 1 - smoothstep(0.08, 0.14, diamondDist);
  const chestBand =
    smoothstep(0.20, 0.23, v) * (1 - smoothstep(0.45, 0.48, v));
  const weave = Math.max(outerDiamond * 0.85, innerDot * 0.68);
  return clamp01(weave * (0.48 + 0.52 * chestBand));
}

function isLightRgb(r: number, g: number, b: number): boolean {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.64;
}

function getOrCreateDyedBaseCanvas(
  base: CachedBaseImage,
  imageUrl: string,
  mirror: boolean,
  primaryHex: string,
  trimHex: string,
  pattern: SublimationPattern,
): HTMLCanvasElement {
  const key = `${imageUrl}|${mirror ? 1 : 0}|${primaryHex}|${trimHex}|${pattern}`;
  const cached = DYED_BASE_CACHE.get(key);
  if (cached) return cached;

  const { width: W, height: H, pixels: src, fabricMask, goldMask, srcLuma } = base;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = W;
  outCanvas.height = H;
  const ctx = outCanvas.getContext('2d');
  if (!ctx) return outCanvas;

  const out = ctx.createImageData(W, H);
  const dst = out.data;

  const [rawPR, rawPG, rawPB] = hexToRgb(primaryHex);
  const [rawTR, rawTG, rawTB] = hexToRgb(trimHex);
  const [pR, pG, pB] = enrichSwatchRgb(rawPR, rawPG, rawPB, false);
  const [tR, tG, tB] = enrichSwatchRgb(rawTR, rawTG, rawTB, true);

  const primaryLuma = (0.299 * pR + 0.587 * pG + 0.114 * pB) / 255;
  const trimLuma = (0.299 * tR + 0.587 * tG + 0.114 * tB) / 255;

  const isDefaultWhite =
    Math.abs(rawPR - 242) < 12 &&
    Math.abs(rawPG - 239) < 12 &&
    Math.abs(rawPB - 233) < 12 &&
    pattern === 'solid';

  const isDefaultGold =
    Math.abs(rawTR - 212) < 16 &&
    Math.abs(rawTG - 169) < 16 &&
    Math.abs(rawTB - 75) < 20;

  const invWhiteMed = 1 / base.medianWhiteLuma;
  const invGoldMed = 1 / base.medianGoldLuma;

  const patMinX = mirror ? 1 - base.jerseyXMax : base.jerseyXMin;
  const patSpanX = Math.max(0.08, base.jerseyXMax - base.jerseyXMin);
  const patYTop = base.jerseyYMin;
  const patYBot = base.jerseyYMax;
  const patSpanY = patYBot - patYTop;

  for (let y = 0; y < H; y++) {
    const ny = y / H;
    const inJerseyPatternZone = pattern !== 'solid' && ny >= patYTop && ny <= patYBot;
    const vPat = inJerseyPatternZone ? clamp01((ny - patYTop) / patSpanY) : 0;
    const row = y * W;

    for (let x = 0; x < W; x++) {
      const srcX = mirror ? W - 1 - x : x;
      const sIdx = row + srcX;
      const sPx = sIdx * 4;
      const dPx = (row + x) * 4;

      const r = src[sPx];
      const g = src[sPx + 1];
      const b = src[sPx + 2];

      const fByte = fabricMask[sIdx];
      const gByte = goldMask[sIdx];

      if ((fByte === 0 || isDefaultWhite) && (gByte === 0 || isDefaultGold)) {
        dst[dPx] = r;
        dst[dPx + 1] = g;
        dst[dPx + 2] = b;
        dst[dPx + 3] = 255;
        continue;
      }

      let outR = r;
      let outG = g;
      let outB = b;

      // 1. Vibrant, crisp fabric dye (zero gray washout, true match-day saturation!)
      if (fByte > 0 && !isDefaultWhite) {
        const lum = srcLuma[sIdx];
        let fold = lum * invWhiteMed;
        if (fold < 0.50) fold = 0.50;
        if (fold > 1.13) fold = 1.13;

        let dR = pR;
        let dG = pG;
        let dB = pB;
        let curLuma = primaryLuma;

        if (inJerseyPatternZone) {
          const uPat = clamp01((x / W - patMinX) / patSpanX);
          const patAlpha = sampleSublimationPattern(pattern, uPat, vPat, mirror);
          if (patAlpha > 0.01) {
            dR = dR + (tR - dR) * patAlpha;
            dG = dG + (tG - dG) * patAlpha;
            dB = dB + (tB - dB) * patAlpha;
            curLuma = (0.299 * dR + 0.587 * dG + 0.114 * dB) / 255;
          }
        }

        let shadeR: number;
        let shadeG: number;
        let shadeB: number;

        if (curLuma < 0.15) {
          // Jet-black obsidian: deep authentic black with subtle crisp studio ridge light
          const lifted = 0.58 + Math.pow(fold, 1.38) * 0.50;
          const sheen = Math.max(0, fold - 0.90) * 52;
          shadeR = Math.min(255, dR * lifted + sheen);
          shadeG = Math.min(255, dG * lifted + sheen);
          shadeB = Math.min(255, dB * lifted + sheen);
        } else if (curLuma > 0.85) {
          // Crisp luminous ivory / white kit
          const f = Math.min(1.05, 0.16 + fold * 0.86);
          shadeR = Math.min(255, dR * f);
          shadeG = Math.min(255, dG * f);
          shadeB = Math.min(255, dB * f);
        } else {
          // Rich saturated colors (Crimson, Emerald, Cobalt, Gold) — punchy & bright!
          const val = Math.min(1.16, Math.pow(fold, 1.08));
          const highlight = Math.max(0, fold - 0.95) * 18;
          shadeR = Math.min(255, dR * val + highlight);
          shadeG = Math.min(255, dG * val + highlight);
          shadeB = Math.min(255, dB * val + highlight);
        }

        if (fByte === 255) {
          outR = shadeR;
          outG = shadeG;
          outB = shadeB;
        } else {
          const fm = fByte / 255;
          outR = outR + (shadeR - outR) * fm;
          outG = outG + (shadeG - outG) * fm;
          outB = outB + (shadeB - outB) * fm;
        }
      }

      // 2. Crisp vibrant collar / cuff / stripe trim dye
      if (gByte > 0 && !isDefaultGold) {
        const lum = srcLuma[sIdx];
        let ribFold = lum * invGoldMed;
        if (ribFold < 0.48) ribFold = 0.48;
        if (ribFold > 1.24) ribFold = 1.24;

        let trR: number, trG: number, trB: number;
        if (trimLuma < 0.15) {
          const lifted = 0.56 + ribFold * 0.52;
          const sheen = Math.max(0, ribFold - 0.94) * 56;
          trR = Math.min(255, tR * lifted + sheen);
          trG = Math.min(255, tG * lifted + sheen);
          trB = Math.min(255, tB * lifted + sheen);
        } else {
          trR = Math.min(255, tR * Math.pow(ribFold, 0.95));
          trG = Math.min(255, tG * Math.pow(ribFold, 0.95));
          trB = Math.min(255, tB * Math.pow(ribFold, 0.95));
        }

        if (gByte === 255) {
          outR = trR;
          outG = trG;
          outB = trB;
        } else {
          const gm = gByte / 255;
          outR = outR + (trR - outR) * gm;
          outG = outG + (trG - outG) * gm;
          outB = outB + (trB - outB) * gm;
        }
      }

      dst[dPx] = outR;
      dst[dPx + 1] = outG;
      dst[dPx + 2] = outB;
      dst[dPx + 3] = 255;
    }
  }

  ctx.putImageData(out, 0, 0);

  // Bounded LRU cache eviction
  if (DYED_BASE_CACHE.size >= DYED_BASE_MAX) {
    const oldestKey = DYED_BASE_CACHE.keys().next().value;
    if (oldestKey) DYED_BASE_CACHE.delete(oldestKey);
  }
  DYED_BASE_CACHE.set(key, outCanvas);
  return outCanvas;
}

/**
 * Pre-warm a single angle's dyed base canvas in idle time for instant 60fps 360° spinning.
 */
export function prewarmDyedBaseCanvas(
  base: CachedBaseImage,
  imageUrl: string,
  mirrorX: boolean,
  primaryHex: string,
  trimHex: string,
  pattern: SublimationPattern,
): void {
  getOrCreateDyedBaseCanvas(base, imageUrl, mirrorX, primaryHex, trimHex, pattern);
}

/**
 * Blazing-fast cached studio dye + crisp sublimated crest, sponsor, player name & number.
 * Dragging/spinning 360° runs in < 1ms using cached dyed canvases!
 */
export function renderRecoloredAthleteCanvas(
  canvas: HTMLCanvasElement,
  base: CachedBaseImage,
  params: CustomKitRenderParams,
): void {
  const { width: W, height: H } = base;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dyedBase = getOrCreateDyedBaseCanvas(
    base,
    params.imageUrl,
    Boolean(params.mirrorX),
    params.primaryHex,
    params.trimHex,
    params.pattern,
  );

  ctx.drawImage(dyedBase, 0, 0);

  const [pR, pG, pB] = hexToRgb(params.primaryHex);
  drawJerseyPrints(ctx, W, H, params, isLightRgb(pR, pG, pB));
}

function drawJerseyPrints(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  params: CustomKitRenderParams,
  isLightShirt: boolean,
): void {
  const {
    angleBucket,
    badgeMode,
    badgeImage,
    badgePlacement,
    sponsorText,
    sponsorImage,
    sponsorPlacement,
    sponsorScale,
    previewName,
    previewNumber,
    trimHex,
  } = params;

  const isFront = angleBucket === 0;
  const isFrontQuarterR = angleBucket === 45;
  const isFrontQuarterL = angleBucket === 315;
  const isBack = angleBucket === 180;
  const isBackQuarterR = angleBucket === 135;
  const isBackQuarterL = angleBucket === 225;

  const printInk = isLightShirt ? '#111315' : '#FAF8F4';
  const [trR, trG, trB] = hexToRgb(trimHex);
  const backInk = isLightShirt
    ? '#111315'
    : isLightRgb(trR, trG, trB)
      ? trimHex
      : '#FAF8F4';

  const drawCrestAt = (cx: number, cy: number, size: number, skewX = 1) => {
    if (badgeMode === 'none') return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(skewX, 1);
    ctx.globalAlpha = 0.94;
    if (badgeMode === 'custom' && badgeImage) {
      if (isLightShirt) ctx.globalCompositeOperation = 'multiply';
      const aspect = badgeImage.naturalWidth / Math.max(1, badgeImage.naturalHeight);
      const drawW = aspect >= 1 ? size : size * aspect;
      const drawH = aspect >= 1 ? size / aspect : size;
      ctx.drawImage(badgeImage, -drawW / 2, -drawH / 2, drawW, drawH);
    } else if (badgeMode === 'custom' && !badgeImage) {
      ctx.fillStyle = trimHex;
      ctx.strokeStyle = printInk;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-size * 0.42, -size * 0.46, size * 0.84, size * 0.92, [4, 4, 14, 14]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isLightRgb(trR, trG, trB) ? '#111315' : '#FAF8F4';
      ctx.font = `700 ${Math.round(size * 0.38)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FC', 0, 1);
    } else if (badgeMode === 'wanaw' && badgeImage) {
      const aspect = badgeImage.naturalWidth / Math.max(1, badgeImage.naturalHeight);
      const drawW = size * 1.28;
      const drawH = drawW / Math.max(0.5, aspect);
      const tintColor = isLightShirt ? '#111315' : '#FAF8F4';
      const tinted = getTintedLogoCanvas(badgeImage, tintColor);
      ctx.drawImage(tinted, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    ctx.restore();
  };

  // --- FRONT & 3/4 FRONT PRINTS ---
  if (isFront || isFrontQuarterR || isFrontQuarterL) {
    const dir = isFrontQuarterR ? 1 : isFrontQuarterL ? -1 : 0;
    const chestShiftX = dir * W * 0.032;
    const foreshorten = dir === 0 ? 1 : 0.72;

    let bx = W * 0.562 + chestShiftX;
    let by = H * 0.278;
    if (badgePlacement === 'right-chest') bx = W * 0.436 + chestShiftX;
    if (badgePlacement === 'center-chest') bx = W * 0.5 + chestShiftX;
    if (dir !== 0 && badgePlacement === 'left-chest') bx = W * 0.548 + chestShiftX * 0.5;
    if (dir !== 0 && badgePlacement === 'right-chest') bx = W * 0.452 + chestShiftX * 0.5;

    drawCrestAt(bx, by, W * 0.064, foreshorten);

    const cleanSponsor = sponsorText.trim().toUpperCase().slice(0, 16);
    if (sponsorImage || cleanSponsor) {
      let sx = W * 0.5 + chestShiftX;
      let sy = H * 0.348;
      let sWidth = W * 0.21 * sponsorScale;
      let rot = 0;

      if (sponsorPlacement === 'upper-chest') {
        sy = H * 0.312;
        sWidth = W * 0.19 * sponsorScale;
      } else if (sponsorPlacement === 'lower-hem') {
        sy = H * 0.415;
        sWidth = W * 0.18 * sponsorScale;
      } else if (sponsorPlacement === 'right-sleeve') {
        if (isFront) {
          sx = W * 0.355;
          sy = H * 0.285;
          sWidth = W * 0.068 * sponsorScale;
          rot = -0.14;
        } else {
          sx = W * (dir === 1 ? 0.39 : 0.61);
          sy = H * 0.288;
          sWidth = W * 0.065 * sponsorScale;
        }
      }

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.scale(foreshorten, 1);
      ctx.globalAlpha = 0.92;

      if (sponsorImage) {
        if (isLightShirt) ctx.globalCompositeOperation = 'multiply';
        const aspect = sponsorImage.naturalWidth / Math.max(1, sponsorImage.naturalHeight);
        const w = sWidth;
        const h = Math.min(H * 0.075, w / Math.max(0.4, aspect));
        ctx.drawImage(sponsorImage, -w / 2, -h / 2, w, h);
      } else {
        ctx.fillStyle = printInk;
        if (!isLightShirt) {
          ctx.shadowColor = 'rgba(0,0,0,0.42)';
          ctx.shadowBlur = 4;
        }
        const fontPx = Math.max(
          9,
          Math.round((sponsorPlacement === 'right-sleeve' ? 10 : 18) * sponsorScale),
        );
        ctx.font = `700 ${fontPx}px "Oswald", "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cleanSponsor, 0, 0);
      }
      ctx.restore();
    }
  }

  // --- BACK & 3/4 BACK PRINTS ---
  if (isBack || isBackQuarterR || isBackQuarterL) {
    const dir = isBackQuarterR ? -1 : isBackQuarterL ? 1 : 0;
    const backShiftX = dir * W * 0.025;
    const foreshorten = dir === 0 ? 1 : 0.72;
    const safeName = (previewName.trim() || 'ETHIOPIA').toUpperCase().slice(0, 14);
    const safeNum = (previewNumber.trim() || '10').slice(0, 2);

    ctx.save();
    ctx.translate(W * 0.5 + backShiftX, 0);
    ctx.scale(foreshorten, 1);
    ctx.globalAlpha = 0.95;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (!isLightShirt) {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 5;
    }

    const rearCrownImg = params.wanawLogoImage;
    if (rearCrownImg) {
      const cw = W * 0.052;
      const ch = cw * (rearCrownImg.naturalHeight / Math.max(1, rearCrownImg.naturalWidth));
      const tinted = getTintedLogoCanvas(rearCrownImg, isLightShirt ? '#111315' : '#FAF8F4');
      ctx.drawImage(tinted, -cw / 2, H * 0.214 - ch / 2, cw, ch);
    }

    ctx.fillStyle = backInk;
    ctx.font = `700 ${Math.round(W * 0.044)}px "Oswald", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(safeName, 0, H * 0.27);

    ctx.font = `800 ${Math.round(W * 0.168)}px "Oswald", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(safeNum, 0, H * 0.365);

    const cleanSponsor = sponsorText.trim().toUpperCase().slice(0, 16);
    if (isBack && (sponsorImage || cleanSponsor)) {
      ctx.globalAlpha = 0.86;
      if (sponsorImage) {
        if (isLightShirt) ctx.globalCompositeOperation = 'multiply';
        const w = W * 0.16 * sponsorScale;
        const h = Math.min(H * 0.04, w * (sponsorImage.naturalHeight / Math.max(1, sponsorImage.naturalWidth)));
        ctx.drawImage(sponsorImage, -w / 2, H * 0.452 - h / 2, w, h);
      } else if (cleanSponsor) {
        ctx.font = `600 ${Math.round(W * 0.025)}px "Oswald", "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(cleanSponsor, 0, H * 0.448);
      }
    }

    ctx.restore();
  }
}

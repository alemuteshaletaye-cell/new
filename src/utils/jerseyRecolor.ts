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
const OUTPUT_SCALE = 2; // 1080×1440 crisp Retina/HiDPI canvas output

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
 * Extract connected components (>= minArea pixels) inside a vertical band along with their bounds.
 */
interface MaskComponent {
  area: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  pixels: Int32Array;
}

function getComponentsInBand(
  mask: Uint8Array,
  W: number,
  yMin: number,
  yMax: number,
  minArea: number,
  queue: Int32Array,
  visited: Uint8Array,
): MaskComponent[] {
  const comps: MaskComponent[] = [];
  for (let y = yMin; y <= yMax; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const i = row + x;
      if (!mask[i] || visited[i]) continue;
      let head = 0;
      let tail = 0;
      let minX = x;
      let maxX = x;
      let minY = y;
      let maxY = y;
      queue[tail++] = i;
      visited[i] = 1;

      while (head < tail) {
        const cur = queue[head++];
        const cx = cur % W;
        const cy = (cur - cx) / W;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        if (cx > 0 && mask[cur - 1] && !visited[cur - 1]) {
          visited[cur - 1] = 1;
          queue[tail++] = cur - 1;
        }
        if (cx < W - 1 && mask[cur + 1] && !visited[cur + 1]) {
          visited[cur + 1] = 1;
          queue[tail++] = cur + 1;
        }
        if (cy > yMin && mask[cur - W] && !visited[cur - W]) {
          visited[cur - W] = 1;
          queue[tail++] = cur - W;
        }
        if (cy < yMax && mask[cur + W] && !visited[cur + W]) {
          visited[cur + W] = 1;
          queue[tail++] = cur + W;
        }
      }

      if (tail >= minArea) {
        const pixels = new Int32Array(tail);
        for (let k = 0; k < tail; k++) pixels[k] = queue[k];
        comps.push({ area: tail, minX, maxX, minY, maxY, pixels });
      }
    }
  }
  return comps;
}

/**
 * Crisp 1px anti-aliased edge feather on a clean binary mask (0..255).
 * When an optional `solidOverlay` mask is passed (e.g., goldMask under fabricMask),
 * any boundary pixel touching that overlay stays solid 255 so ZERO white gap can
 * ever appear between dyed fabric and gold piping/stripes/cuffs.
 */
function featherMask(
  bin: Uint8Array,
  W: number,
  H: number,
  solidNeighbor?: Uint8Array,
): Uint8Array {
  const out = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) {
    const row = y * W;
    for (let x = 1; x < W - 1; x++) {
      const idx = row + x;
      const c = bin[idx];
      const n4 = bin[idx - 1] + bin[idx + 1] + bin[idx - W] + bin[idx + W];
      if (solidNeighbor && solidNeighbor[idx]) {
        // Underlay dyed fabric solidly beneath anti-aliased gold piping edges
        out[idx] = 255;
        continue;
      }
      if (c === 1) {
        if (
          solidNeighbor &&
          (solidNeighbor[idx - 1] ||
            solidNeighbor[idx + 1] ||
            solidNeighbor[idx - W] ||
            solidNeighbor[idx + W])
        ) {
          out[idx] = 255;
        } else {
          out[idx] = n4 === 4 ? 255 : n4 === 3 ? 238 : 204;
        }
      } else {
        out[idx] = n4 >= 3 ? 132 : n4 === 2 ? 42 : 0;
      }
    }
  }
  return out;
}

/**
 * One-time high-precision computer-vision segmentation of a studio athlete photo.
 * - Seamless 4-border backdrop flood-fill removes warm cream walls & bright studio floors.
 * - Continuous golden-yellow piping & collar/cuff detection rejects Ethiopian brown skin.
 * - Gold-proximal shorts island preservation keeps side-profile front shorts split by the arm.
 * - Zero-gap seam bridge closes anti-aliased cracks between fabric & gold piping.
 * - Cuff-anchored per-column sock tracking produces solid socks flush to every cleat collar
 *   without floor-bar artifacts, vertical splits, or bleed onto white boots.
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

  // 1. Sample row-by-row studio backdrop RGB from left & right margins
  const rawLR = new Float32Array(H);
  const rawLG = new Float32Array(H);
  const rawLB = new Float32Array(H);
  const rawRR = new Float32Array(H);
  const rawRG = new Float32Array(H);
  const rawRB = new Float32Array(H);
  const sampleW = 30;

  for (let y = 0; y < H; y++) {
    let lr = 0;
    let lg = 0;
    let lb = 0;
    let rr = 0;
    let rg = 0;
    let rb = 0;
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
    let lr = 0;
    let lg = 0;
    let lb = 0;
    let rr = 0;
    let rg = 0;
    let rb = 0;
    const count = y1 - y0 + 1;
    for (let yy = y0; yy <= y1; yy++) {
      lr += rawLR[yy];
      lg += rawLG[yy];
      lb += rawLB[yy];
      rr += rawRR[yy];
      rg += rawRG[yy];
      rb += rawRB[yy];
    }
    bgLR[y] = lr / count;
    bgLG[y] = lg / count;
    bgLB[y] = lb / count;
    bgRR[y] = rr / count;
    bgRG[y] = rg / count;
    bgRB[y] = rb / count;
  }

  const srcLuma = new Float32Array(total);
  const bgWarmAll = new Float32Array(total);
  const distBgAll = new Float32Array(total);
  const coolnessAll = new Float32Array(total);
  const warmthAll = new Float32Array(total);
  const satAll = new Float32Array(total);
  const isBg = new Uint8Array(total);
  const canBeBg = new Uint8Array(total);

  for (let y = 0; y < H; y++) {
    const row = y * W;
    const bLR = bgLR[y];
    const bLG = bgLG[y];
    const bLB = bgLB[y];
    const bRR = bgRR[y];
    const bRG = bgRG[y];
    const bRB = bgRB[y];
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
      const bgWarm = bgR - bgB;
      bgWarmAll[idx] = bgWarm;

      const distBg = Math.hypot(r - bgR, g - bgG, b - bgB);
      const warmth = r - b;
      const coolness = bgWarm - warmth;
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

      distBgAll[idx] = distBg;
      warmthAll[idx] = warmth;
      coolnessAll[idx] = coolness;
      satAll[idx] = sat;

      // Studio wall/floor eligibility engulfs subtle JPEG chroma-noise pockets on cream walls
      if (luma > 0.64 && sat < 0.21 && distBg < 34 && coolness < 9.5) {
        canBeBg[idx] = 1;
      }
      // Strict enclosed cream-wall gap killer (space between arm & torso/shorts)
      if (luma > 0.72 && distBg < 17 && coolness < 6.5 && warmth >= 11) {
        isBg[idx] = 1;
      }
    }
  }

  // BFS flood-fill from all 4 borders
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

  // 2. Classify Golden-Yellow Trim (collar, cuffs, side stripes, thin piping, sock cuffs)
  const yTop = Math.floor(H * 0.175);
  const yBot = Math.floor(H * 0.883);
  const xPad = Math.floor(W * 0.19);
  const xPadR = W - xPad;
  const yKitEnd = Math.floor(H * 0.68);
  const ySockBandStart = Math.floor(H * 0.765);

  const rawGold = new Uint8Array(total);
  for (let y = yTop; y <= yBot; y++) {
    const row = y * W;
    const inSockBand = y >= ySockBandStart;
    for (let x = xPad; x < xPadR; x++) {
      const idx = row + x;
      if (isBg[idx]) continue;
      const pi = idx * 4;
      const r = pixels[pi];
      const g = pixels[pi + 1];
      const b = pixels[pi + 2];

      const warmth = r - b;
      const gbDiff = g - b;
      if (warmth < (inSockBand ? 32 : 28) || gbDiff < (inSockBand ? 21 : 19) || r < 118) {
        continue;
      }
      // Skin separator: Ethiopian skin has higher (r - g) / (r - b) (~0.45..0.72)
      if ((r - g) / warmth > 0.425) continue;

      const [hue, sat, luma] = rgbToHslDeg(r, g, b);
      if (hue >= 26 && hue <= 60 && sat >= 0.21 && luma >= 0.28 && luma <= 0.90) {
        rawGold[idx] = 1;
      }
    }
  }

  // Light despeckle preserves 2px-wide thin diagonal side piping while dropping isolated noise dots
  let cleanGold = despeckleBinary(rawGold, W, H, 3);
  cleanGold = removeSmallComponents(cleanGold, W, H, 16);

  // 2-pass tight AA healing along genuine yellow-gold trim edges (eliminates pale white halo)
  for (let pass = 0; pass < 2; pass++) {
    const solidGold = new Uint8Array(cleanGold);
    for (let y = yTop + 1; y < yBot; y++) {
      const row = y * W;
      for (let x = xPad + 1; x < xPadR - 1; x++) {
        const idx = row + x;
        if (cleanGold[idx]) continue;
        if (!(solidGold[idx - 1] || solidGold[idx + 1] || solidGold[idx - W] || solidGold[idx + W])) {
          continue;
        }
        const pi = idx * 4;
        const r = pixels[pi];
        const g = pixels[pi + 1];
        const b = pixels[pi + 2];
        const warmth = r - b;
        const gbDiff = g - b;
        if (warmth >= 20 && gbDiff >= 12 && r >= 112 && (r - g) / warmth <= 0.45) {
          const [hue, sat, luma] = rgbToHslDeg(r, g, b);
          if (hue >= 22 && hue <= 64 && sat >= 0.14 && luma >= 0.30 && luma <= 0.93) {
            cleanGold[idx] = 1;
          }
        }
      }
    }
  }

  // 3. Classify Upper Kit Fabric (jersey + sleeves + shorts)
  const rawFabric = new Uint8Array(total);
  for (let y = yTop; y <= yKitEnd; y++) {
    const row = y * W;
    for (let x = xPad; x < xPadR; x++) {
      const idx = row + x;
      if (isBg[idx] || cleanGold[idx]) continue;
      const luma = srcLuma[idx];
      if (luma < 0.49) continue; // rejects hair, drawstring, dark skin, knee shadows
      const sat = satAll[idx];
      if (sat > 0.175) continue;
      const w = warmthAll[idx];
      const cool = coolnessAll[idx];
      const distBg = distBgAll[idx];

      // Strictly reject warm cream studio wall pixels (even with JPEG chroma noise)
      if (w >= 11 && distBg < 19 && cool < 9.5) continue;
      if (w >= 14 && bgWarmAll[idx] - w < 4.5 && luma > 0.83) continue;

      if (
        (cool >= 6.5 && w <= 13 && distBg >= 12) ||
        (cool >= 10.0 && w <= 16) ||
        (distBg >= 22 && sat <= 0.14 && w <= 18 && luma >= 0.50)
      ) {
        rawFabric[idx] = 1;
      }
    }
  }

  let cleanFabric = despeckleBinary(rawFabric, W, H, 5);
  cleanFabric = despeckleBinary(cleanFabric, W, H, 4);

  // Smart upper-kit component filter:
  // - Keep main garment components (>= 1500 px)
  // - Keep smaller split thigh/shorts islands (>= 200 px) when adjacent to golden shorts stripe
  //   (restores front shorts on side_short & side_long while killing ALL floating wall specks!)
  {
    const visited = new Uint8Array(total);
    const comps = getComponentsInBand(cleanFabric, W, yTop, yKitEnd, 200, queue, visited);
    const goldNear = new Uint8Array(total);
    for (let y = yTop; y <= yKitEnd; y++) {
      const row = y * W;
      for (let x = xPad; x < xPadR; x++) {
        if (!cleanGold[row + x]) continue;
        for (let dy = -12; dy <= 12; dy += 4) {
          const yy = y + dy;
          if (yy < yTop || yy > yKitEnd) continue;
          const rr = yy * W;
          for (let dx = -12; dx <= 12; dx += 4) {
            const xx = x + dx;
            if (xx >= xPad && xx < xPadR) goldNear[rr + xx] = 1;
          }
        }
      }
    }
    cleanFabric = new Uint8Array(total);
    for (const comp of comps) {
      let keep = comp.area >= 1500;
      if (!keep) {
        for (let k = 0; k < comp.pixels.length; k++) {
          if (goldNear[comp.pixels[k]]) {
            keep = true;
            break;
          }
        }
      }
      if (keep) {
        for (let k = 0; k < comp.pixels.length; k++) {
          cleanFabric[comp.pixels[k]] = 1;
        }
      }
    }
  }

  // Tightly heal AA crevices inside garment & right up against gold piping
  for (let pass = 0; pass < 3; pass++) {
    const prev = new Uint8Array(cleanFabric);
    for (let y = yTop + 1; y < yKitEnd; y++) {
      const row = y * W;
      for (let x = xPad + 1; x < xPadR - 1; x++) {
        const idx = row + x;
        if (prev[idx] || cleanGold[idx] || isBg[idx]) continue;
        const luma = srcLuma[idx];
        if (luma < 0.52) continue;
        const w = warmthAll[idx];
        const sat = satAll[idx];
        if (w > 22 || sat > 0.18) continue;
        if (w >= 13 && distBgAll[idx] < 19 && coolnessAll[idx] < 8.0) continue;

        const nFab = prev[idx - 1] + prev[idx + 1] + prev[idx - W] + prev[idx + W];
        const nearGold =
          cleanGold[idx - 1] || cleanGold[idx + 1] || cleanGold[idx - W] || cleanGold[idx + W];
        if (
          nFab >= 2 ||
          (nFab >= 1 && nearGold) ||
          (nFab >= 1 && distBgAll[idx] >= 20 && (coolnessAll[idx] >= 5.0 || luma < 0.78))
        ) {
          cleanFabric[idx] = 1;
        }
      }
    }
  }

  // Zero-gap seam bridge: closes every 1–2px anti-aliased white crack between fabric & gold piping
  for (let pass = 0; pass < 3; pass++) {
    const prevFab = new Uint8Array(cleanFabric);
    const prevGold = new Uint8Array(cleanGold);
    for (let y = yTop + 1; y < yKitEnd; y++) {
      const row = y * W;
      for (let x = xPad + 1; x < xPadR - 1; x++) {
        const idx = row + x;
        if (prevFab[idx] || prevGold[idx]) continue;
        const nearGold =
          prevGold[idx - 1] || prevGold[idx + 1] || prevGold[idx - W] || prevGold[idx + W];
        const nearFab =
          prevFab[idx - 1] || prevFab[idx + 1] || prevFab[idx - W] || prevFab[idx + W];
        if (!nearGold) continue;
        if (!nearFab && isBg[idx]) continue;
        const luma = srcLuma[idx];
        if (luma < 0.42) continue;
        const pi = idx * 4;
        const r = pixels[pi];
        const g = pixels[pi + 1];
        const b = pixels[pi + 2];
        const w = r - b;
        const gb = g - b;
        // Skip brown arm/hand skin touching gold sleeve cuffs
        if (w > 24 && (r - g) / w > 0.44) continue;
        if (gb >= 12 && w >= 20) {
          cleanGold[idx] = 1;
        } else if (nearFab && w <= 34 && luma >= 0.44) {
          cleanFabric[idx] = 1;
        }
      }
    }
  }

  // Smooth shadowed outer edge of shorts/jersey hem so ZERO pale dots linger along the border
  {
    const prevFab = new Uint8Array(cleanFabric);
    for (let y = yTop + 1; y < yKitEnd; y++) {
      const row = y * W;
      for (let x = xPad + 1; x < xPadR - 1; x++) {
        const idx = row + x;
        if (prevFab[idx] || cleanGold[idx]) continue;
        const nFab =
          prevFab[idx - 1] + prevFab[idx + 1] + prevFab[idx - W] + prevFab[idx + W];
        if (nFab < 1) continue;
        const luma = srcLuma[idx];
        const w = warmthAll[idx];
        const sat = satAll[idx];
        const distBg = distBgAll[idx];
        if (luma < 0.42 || luma > 0.96 || sat > 0.20) continue;
        const pi = idx * 4;
        const r = pixels[pi];
        const g = pixels[pi + 1];
        if (w > 20 && (r - g) / w > 0.40) continue;
        if (
          nFab >= 2 &&
          (distBg >= 12 || coolnessAll[idx] >= 4.5 || luma < 0.72) &&
          w <= 22
        ) {
          cleanFabric[idx] = 1;
        } else if (nFab >= 1 && distBg >= 24 && w <= 18 && luma >= 0.44 && luma <= 0.80) {
          cleanFabric[idx] = 1;
        }
      }
    }
  }

  // Close thin bright shaded-gold piping/seam slivers strictly enclosed on BOTH left & right
  // (within 5px) by garment fabric/gold — mathematically impossible to hit arms, skin, or wall!
  {
    const fgSnap = new Uint8Array(total);
    for (let y = yTop; y <= yKitEnd; y++) {
      const row = y * W;
      for (let x = xPad; x < xPadR; x++) {
        const idx = row + x;
        if (cleanFabric[idx] || cleanGold[idx]) fgSnap[idx] = 1;
      }
    }
    for (let y = yTop + 1; y < yKitEnd; y++) {
      const row = y * W;
      for (let x = xPad + 5; x < xPadR - 5; x++) {
        const idx = row + x;
        if (fgSnap[idx]) continue;
        const luma = srcLuma[idx];
        if (luma < 0.56) continue;
        // Must have garment pixels within 5px on BOTH left and right (narrow interior seam/piping)
        let hasL = false;
        let hasR = false;
        for (let dx = 1; dx <= 5; dx++) {
          if (fgSnap[idx - dx]) { hasL = true; break; }
        }
        if (!hasL) continue;
        for (let dx = 1; dx <= 5; dx++) {
          if (fgSnap[idx + dx]) { hasR = true; break; }
        }
        if (!hasR) continue;
        const pi = idx * 4;
        const r = pixels[pi];
        const g = pixels[pi + 1];
        const b = pixels[pi + 2];
        const w = r - b;
        const gb = g - b;
        if (w >= 26 && gb >= 11 && luma >= 0.58) {
          cleanGold[idx] = 1;
        } else if (w <= 28 && satAll[idx] <= 0.22) {
          cleanFabric[idx] = 1;
        }
      }
    }
  }

  // Fill tiny enclosed neutral pinholes inside upper kit
  {
    const fabOrGold = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (cleanFabric[i] || cleanGold[i]) fabOrGold[i] = 1;
    }
    const ext = new Uint8Array(total);
    let eHead = 0;
    let eTail = 0;
    const pushExt = (idx: number) => {
      if (!ext[idx] && !fabOrGold[idx]) {
        ext[idx] = 1;
        queue[eTail++] = idx;
      }
    };
    for (let x = 0; x < W; x++) {
      pushExt(x);
      pushExt(yKitEnd * W + x);
    }
    for (let y = 0; y <= yKitEnd; y++) {
      pushExt(y * W);
      pushExt(y * W + W - 1);
    }
    while (eHead < eTail) {
      const cur = queue[eHead++];
      const x = cur % W;
      const y = (cur - x) / W;
      if (x > 0) pushExt(cur - 1);
      if (x < W - 1) pushExt(cur + 1);
      if (y > 0) pushExt(cur - W);
      if (y < yKitEnd) pushExt(cur + W);
    }
    for (let y = yTop; y <= yKitEnd; y++) {
      const row = y * W;
      for (let x = xPad; x < xPadR; x++) {
        const idx = row + x;
        if (!ext[idx] && !cleanGold[idx] && !cleanFabric[idx]) {
          if (srcLuma[idx] >= 0.50 && warmthAll[idx] <= 22 && satAll[idx] <= 0.18) {
            cleanFabric[idx] = 1;
          }
        }
      }
    }
  }

  // 4. Cuff-anchored sock segmentation — ignores isBg on the bright lit half of white socks
  //    and tracks downward per column flush to every shoe collar & white-cleat lace edge.
  const cuffEndY = Math.floor(H * 0.845);
  const sockBandGold = new Uint8Array(total);
  for (let y = ySockBandStart; y <= cuffEndY; y++) {
    const row = y * W;
    for (let x = xPad; x < xPadR; x++) {
      const idx = row + x;
      if (cleanGold[idx]) {
        sockBandGold[idx] = 1;
        continue;
      }
      const pi = idx * 4;
      const r = pixels[pi];
      const g = pixels[pi + 1];
      const b = pixels[pi + 2];
      const w = r - b;
      const gb = g - b;
      // Permissive ratio catches shaded back-view gold cuffs cleanly while rejecting brown calves
      if (w >= 38 && gb >= 18 && r >= 126 && (r - g) / w <= 0.58) {
        const [hue, sat, luma] = rgbToHslDeg(r, g, b);
        if (hue >= 22 && hue <= 60 && sat >= 0.19 && luma >= 0.45 && luma <= 0.90) {
          sockBandGold[idx] = 1;
        }
      }
    }
  }

  const cleanSockCuffs = removeSmallComponents(
    despeckleBinary(sockBandGold, W, H, 4),
    W,
    H,
    45,
  );
  const cuffVisited = new Uint8Array(total);
  const cuffComps = getComponentsInBand(
    cleanSockCuffs,
    W,
    ySockBandStart,
    cuffEndY,
    45,
    queue,
    cuffVisited,
  );

  const sockFloorY = Math.floor(H * 0.922);
  for (const cuff of cuffComps) {
    const cw = cuff.maxX - cuff.minX + 1;
    const ch = cuff.maxY - cuff.minY + 1;
    if (cw < 16 || cw > 75 || ch > 32) continue;

    for (let k = 0; k < cuff.pixels.length; k++) {
      cleanGold[cuff.pixels[k]] = 1;
    }

    const colBot = new Int32Array(cw).fill(-1);
    for (let k = 0; k < cuff.pixels.length; k++) {
      const p = cuff.pixels[k];
      const px = p % W;
      const py = (p - px) / W;
      const ci = px - cuff.minX;
      if (py > colBot[ci]) colBot[ci] = py;
    }

    const padX = 1;
    const envMinX = Math.max(xPad, cuff.minX - padX);
    const envMaxX = Math.min(xPadR - 1, cuff.maxX + padX);
    const envW = envMaxX - envMinX + 1;
    const colHitBoot = new Uint8Array(envW);

    let curL = cuff.minX;
    let curR = cuff.maxX;

    for (let y = cuff.minY + 4; y <= sockFloorY; y++) {
      const row = y * W;
      const fLx = Math.max(8, cuff.minX - 18);
      const fRx = Math.min(W - 9, cuff.maxX + 18);
      const fLi = (row + fLx) * 4;
      const fRi = (row + fRx) * 4;
      const floorR = (pixels[fLi] + pixels[fRi]) * 0.5;
      const floorG = (pixels[fLi + 1] + pixels[fRi + 1]) * 0.5;
      const floorB = (pixels[fLi + 2] + pixels[fRi + 2]) * 0.5;
      const floorWarm = floorR - floorB;
      const floorLuma = (0.299 * floorR + 0.587 * floorG + 0.114 * floorB) / 255;

      const isSockPixel = (x: number) => {
        const idx = row + x;
        if (cleanGold[idx]) return false;
        const luma = srcLuma[idx];
        if (luma < 0.50) return false;
        const pi = idx * 4;
        const r = pixels[pi];
        const g = pixels[pi + 1];
        const w = warmthAll[idx];
        if (w > 18 && (r - g) / w > 0.36) return false;
        if (satAll[idx] > 0.19) return false;
        return true;
      };

      const isFlatFloor = (x: number) => {
        const idx = row + x;
        const pi = idx * 4;
        const r = pixels[pi];
        const g = pixels[pi + 1];
        const b = pixels[pi + 2];
        const luma = srcLuma[idx];
        const w = r - b;
        const dFloor = Math.hypot(r - floorR, g - floorG, b - floorB);
        return (
          dFloor < 9.5 &&
          floorWarm - w < 4.5 &&
          luma <= floorLuma + 0.015 &&
          luma >= floorLuma - 0.03
        );
      };

      if (y > cuff.maxY + 26) {
        for (let x = envMinX; x <= envMaxX; x++) {
          const ci = x - envMinX;
          if (!colHitBoot[ci] && srcLuma[row + x] < 0.48) {
            colHitBoot[ci] = 1;
          }
        }
      }

      let activeCols = 0;
      for (let x = curL; x <= curR; x++) {
        if (!colHitBoot[x - envMinX]) activeCols++;
      }
      if (y > cuff.maxY + 32 && activeCols < Math.max(4, cw * 0.18)) break;

      const rowMinX = Math.max(cuff.minX, curL - 1);
      const rowMaxX = Math.min(cuff.maxX, curR + 1);

      let newL = -1;
      let newR = -1;
      for (let x = rowMinX; x <= rowMaxX; x++) {
        const idx = row + x;
        if (cleanGold[idx]) continue;
        const ciC = Math.max(0, Math.min(cw - 1, x - cuff.minX));
        if (colBot[ciC] >= 0 && y <= colBot[ciC]) continue;
        if (colHitBoot[x - envMinX]) continue;
        if (isSockPixel(x) && !isFlatFloor(x)) {
          newL = x;
          break;
        }
      }
      for (let x = rowMaxX; x >= rowMinX; x--) {
        const idx = row + x;
        if (cleanGold[idx]) continue;
        const ciC = Math.max(0, Math.min(cw - 1, x - cuff.minX));
        if (colBot[ciC] >= 0 && y <= colBot[ciC]) continue;
        if (colHitBoot[x - envMinX]) continue;
        if (isSockPixel(x) && !isFlatFloor(x)) {
          newR = x;
          break;
        }
      }

      if (newL === -1 || newR === -1 || newR - newL < 6) continue;

      if (y <= cuff.maxY + 2) {
        newL = Math.min(newL, cuff.minX + 1);
        newR = Math.max(newR, cuff.maxX - 1);
      }

      for (let x = newL; x <= newR; x++) {
        const idx = row + x;
        const ci = x - envMinX;
        const ciC = Math.max(0, Math.min(cw - 1, x - cuff.minX));
        if (colBot[ciC] >= 0 && y <= colBot[ciC]) continue;
        if (colHitBoot[ci]) continue;
        if (isSockPixel(x)) {
          cleanFabric[idx] = 1;
        }
      }

      if (y > cuff.maxY + 6) {
        const width = newR - newL + 1;
        if (width >= cw * 0.65) {
          curL = newL;
          curR = newR;
        }
      }
    }
  }

  // Guarantee zero overlap: gold trim always wins cleanly over fabric
  for (let i = 0; i < total; i++) {
    if (cleanGold[i]) cleanFabric[i] = 0;
  }

  // 5. Measure actual 78th-percentile white fabric luma & median gold trim luma
  //    so EVERY angle has identical, punchy, true-to-swatch vibrant color brightness!
  const whiteHist = new Uint32Array(256);
  const goldHist = new Uint32Array(256);
  let whiteCount = 0;
  let goldCount = 0;

  const jYStart = Math.floor(H * 0.21);
  const jYEnd = Math.floor(H * 0.45);
  let jXMin = W;
  let jXMax = 0;

  for (let y = yTop; y <= sockFloorY; y++) {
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

  const pickPercentile = (
    hist: Uint32Array,
    count: number,
    pct: number,
    fallback: number,
  ): number => {
    if (count < 20) return fallback;
    const target = Math.floor(count * pct);
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= target) return i / 255;
    }
    return fallback;
  };

  const medianWhiteLuma = Math.max(
    0.76,
    Math.min(0.95, pickPercentile(whiteHist, whiteCount, 0.78, 0.89)),
  );
  const medianGoldLuma = Math.max(
    0.52,
    Math.min(0.80, pickPercentile(goldHist, goldCount, 0.62, 0.68)),
  );

  if (jXMax <= jXMin) {
    jXMin = Math.floor(W * 0.34);
    jXMax = Math.floor(W * 0.66);
  }

  // Guarantee crisp gold edges while allowing fabricMask to solidly underlay AA gold borders
  const fabricMask = featherMask(cleanFabric, W, H, cleanGold);
  const goldMask = featherMask(cleanGold, W, H);

  // Measure actual torso width cleanly from the lower-chest waist band (0.35H..0.44H)
  // so arms/sleeves NEVER widen the jersey pattern grid into flat wallpaper across the arms.
  const isLongFrame = url.includes('_long_');
  const isSideFrame = url.includes('side_right');
  const tScanStart = Math.floor(H * 0.34);
  const tScanEnd = Math.floor(H * 0.43);
  let torsoMinX = W;
  let torsoMaxX = 0;
  for (let y = tScanStart; y <= tScanEnd; y++) {
    const row = y * W;
    const cx = Math.floor(W * 0.5);
    if (!cleanFabric[row + cx]) continue;
    let l = cx;
    let r = cx;
    while (l > xPad && (cleanFabric[row + l - 1] || cleanGold[row + l - 1])) l--;
    while (r < xPadR - 1 && (cleanFabric[row + r + 1] || cleanGold[row + r + 1])) r++;
    const span = r - l;
    const maxSpan = isSideFrame ? W * 0.28 : isLongFrame ? W * 0.28 : W * 0.30;
    if (span >= W * 0.12 && span <= maxSpan) {
      if (l < torsoMinX) torsoMinX = l;
      if (r > torsoMaxX) torsoMaxX = r;
    }
  }
  if (torsoMaxX > torsoMinX + 40) {
    jXMin = torsoMinX;
    jXMax = torsoMaxX;
  } else if (isLongFrame) {
    jXMin = Math.floor(W * 0.38);
    jXMax = Math.floor(W * 0.62);
  }

  // Smooth hem fade height for short vs long sleeve jerseys
  const detectedYMax = isLongFrame ? 0.515 : 0.485;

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
    jerseyYMax: detectedYMax,
  };
  BASE_CACHE.set(url, entry);
  return entry;
}

/**
 * Sample refined, match-day sublimated Ethiopian Tibeb, Chevron, or Pinstripe ink intensity (0..1).
 * Uses balanced contrast and smooth hem fade so fabric folds & studio lighting stay authentic.
 */
function sampleSublimationPattern(
  pattern: SublimationPattern,
  u: number,
  v: number,
  mirror: boolean,
): number {
  if (pattern === 'solid') return 0;
  const x = mirror ? 1 - u : u;
  // Smooth fade at collar top & shirt bottom hem so pattern never cuts off in a hard line
  const topFade = smoothstep(0.0, 0.08, v);
  const hemFade = 1 - smoothstep(0.76, 1.0, v);
  const edgeFade = topFade * hemFade;

  if (pattern === 'pinstripe') {
    const freq = x * 13;
    const frac = freq - Math.floor(freq);
    const line = smoothstep(0.43, 0.46, frac) * (1 - smoothstep(0.54, 0.57, frac));
    return line * 0.54 * edgeFade;
  }

  if (pattern === 'chevron') {
    const cx = Math.abs(x - 0.5) * 1.45;
    const band = (v * 4.4 - cx * 1.65 + 10) % 1;
    const sharp = smoothstep(0.28, 0.33, band) * (1 - smoothstep(0.54, 0.59, band));
    const fine = smoothstep(0.18, 0.20, band) * (1 - smoothstep(0.22, 0.24, band)) * 0.48;
    return Math.max(sharp * 0.62, fine) * edgeFade;
  }

  // 'tibeb' — Refined Ethiopian woven diamond-loom sash across chest + subtle tonal body weave
  const tx = (x * 9) % 1;
  const ty = (v * 7.8) % 1;
  const dx = Math.abs(tx - 0.5);
  const dy = Math.abs(ty - 0.5);
  const diamondDist = dx + dy;
  const outerDiamond =
    smoothstep(0.26, 0.31, diamondDist) * (1 - smoothstep(0.40, 0.45, diamondDist));
  const innerDot = 1 - smoothstep(0.07, 0.12, diamondDist);
  const sashBand =
    smoothstep(0.19, 0.26, v) * (1 - smoothstep(0.52, 0.62, v));
  const weave = Math.max(outerDiamond * 0.92, innerDot * 0.64);
  // Subtle tonal motif across full torso, accented crisply inside the chest sash
  return clamp01(weave * (0.24 + 0.38 * sashBand) * edgeFade);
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
          const nx = x / W;
          // Restrict graphic sublimation pattern cleanly to torso panel with soft side feather
          const uRaw = (nx - patMinX) / patSpanX;
          if (uRaw >= -0.04 && uRaw <= 1.04) {
            const sideFade = smoothstep(-0.04, 0.06, uRaw) * (1 - smoothstep(0.94, 1.04, uRaw));
            const patAlpha =
              sampleSublimationPattern(pattern, clamp01(uRaw), vPat, mirror) * sideFade;
            if (patAlpha > 0.01) {
              dR = dR + (tR - dR) * patAlpha;
              dG = dG + (tG - dG) * patAlpha;
              dB = dB + (tB - dB) * patAlpha;
              curLuma = (0.299 * dR + 0.587 * dG + 0.114 * dB) / 255;
            }
          }
        }

        let shadeR: number;
        let shadeG: number;
        let shadeB: number;

        if (curLuma < 0.15) {
          // Jet-black obsidian: deep authentic black with subtle crisp studio ridge light
          const lifted = 0.56 + Math.pow(fold, 1.42) * 0.52;
          const sheen = Math.max(0, fold - 0.88) * 58;
          shadeR = Math.min(255, dR * lifted + sheen);
          shadeG = Math.min(255, dG * lifted + sheen);
          shadeB = Math.min(255, dB * lifted + sheen);
        } else if (curLuma > 0.85) {
          // Crisp luminous ivory / white kit preserving realistic cloth folds
          const f = Math.min(1.04, 0.12 + fold * 0.90);
          shadeR = Math.min(255, dR * f);
          shadeG = Math.min(255, dG * f);
          shadeB = Math.min(255, dB * f);
        } else {
          // Rich saturated match-day colors with authentic 3D crease contrast
          const val = Math.min(1.16, Math.pow(fold, 1.18));
          const highlight = Math.max(0, fold - 0.94) * 20;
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

      // 2. Continuous anti-aliased trim dye — blends smoothly from dyed fabric into crisp trim
      //    so ZERO white halo can ever appear along thin curved side-piping, collars, cuffs, or stripes.
      if (gByte > 0) {
        const wRaw = r - b;
        const gbRaw = g - b;
        // Require genuinely warm gold chroma so pale blown-out AA pixels blend cleanly into jersey color
        const trueGoldMix = clamp01((wRaw - 18) / 42) * clamp01((gbRaw - 10) / 28);
        const trimAlpha = (gByte / 255) * (isDefaultGold ? trueGoldMix : Math.pow(trueGoldMix, 0.85));

        if (trimAlpha > 0.01) {
          const lum = srcLuma[sIdx];
          let ribFold = lum * invGoldMed;
          if (ribFold < 0.48) ribFold = 0.48;
          if (ribFold > 1.18) ribFold = 1.18;

          let trR: number, trG: number, trB: number;
          if (trimLuma < 0.15) {
            const lifted = 0.54 + ribFold * 0.54;
            const sheen = Math.max(0, ribFold - 0.92) * 58;
            trR = Math.min(255, tR * lifted + sheen);
            trG = Math.min(255, tG * lifted + sheen);
            trB = Math.min(255, tB * lifted + sheen);
          } else {
            // Render rich, true-to-swatch gold (never blown-out white-yellow highlights)
            const shade = isDefaultGold ? Math.min(1.06, Math.pow(ribFold, 1.0)) : Math.pow(ribFold, 0.96);
            trR = Math.min(255, tR * shade);
            trG = Math.min(255, tG * shade);
            trB = Math.min(255, tB * shade);
          }

          if (trimAlpha >= 0.99) {
            outR = trR;
            outG = trG;
            outB = trB;
          } else {
            outR = outR + (trR - outR) * trimAlpha;
            outG = outG + (trG - outG) * trimAlpha;
            outB = outB + (trB - outB) * trimAlpha;
          }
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
  const outW = base.width * OUTPUT_SCALE;
  const outH = base.height * OUTPUT_SCALE;
  if (canvas.width !== outW) canvas.width = outW;
  if (canvas.height !== outH) canvas.height = outH;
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

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(dyedBase, 0, 0, outW, outH);

  const [pR, pG, pB] = hexToRgb(params.primaryHex);
  drawJerseyPrints(ctx, outW, outH, params, isLightRgb(pR, pG, pB));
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
          16,
          Math.round((sponsorPlacement === 'right-sleeve' ? 20 : 36) * sponsorScale * (W / 1080)),
        );
        ctx.font = `700 ${fontPx}px "Barlow Condensed", "Plus Jakarta Sans", sans-serif`;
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
    ctx.font = `700 ${Math.round(W * 0.044)}px "Barlow Condensed", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(safeName, 0, H * 0.27);

    ctx.font = `800 ${Math.round(W * 0.168)}px "Barlow Condensed", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(safeNum, 0, H * 0.365);

    const cleanSponsor = sponsorText.trim().toUpperCase().slice(0, 16);
    if (isBack && (sponsorImage || cleanSponsor)) {
      ctx.globalAlpha = 0.88;
      if (sponsorImage) {
        if (isLightShirt) ctx.globalCompositeOperation = 'multiply';
        const w = W * 0.16 * sponsorScale;
        const h = Math.min(H * 0.04, w * (sponsorImage.naturalHeight / Math.max(1, sponsorImage.naturalWidth)));
        ctx.drawImage(sponsorImage, -w / 2, H * 0.452 - h / 2, w, h);
      } else if (cleanSponsor) {
        ctx.font = `600 ${Math.round(W * 0.026)}px "Barlow Condensed", "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(cleanSponsor, 0, H * 0.448);
      }
    }

    ctx.restore();
  }
}

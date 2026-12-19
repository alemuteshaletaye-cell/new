export interface KitColorway {
  name: string;
  nameAm: string;
  hex: string;
  accentHex: string;
}

export type WanawCategory =
  | 'Match Kits'
  | 'Pro 1100'
  | 'Classic 900'
  | 'Heritage'
  | 'Tracksuits'
  | 'Training'
  | 'Fanwear'
  | 'Club Value';

export interface WanawKitItem {
  id: string;
  name: string;
  nameAm: string;
  category: WanawCategory;
  categoryAm: string;
  priceUsd: number;
  priceEtb: number;
  shirtOnlyEtb?: number;
  shirtOnlyUsd?: number;
  fabric: string;
  fabricAm: string;
  fitRange: string;
  fitRangeAm: string;
  sku: string;
  /** Product photo shown on arc cards, Catalog, and kit bag */
  image: string;
  /** Full-body studio photo of the Ethiopian athlete dressed in this exact kit (front view) */
  modelImage?: string;
  /** Full-body studio photo of the Ethiopian athlete dressed in this exact kit (back view, blank for printing) */
  modelBackImage?: string;
  /** True for vertical poster assets (9:16), false/undefined for 1:1 hang-rack or 3:4 model shots */
  isVerticalPoster?: boolean;
  /** CSS background-size and background-position for the centered studio stage */
  modelStyle: {
    size: string;
    posX: string;
    posY: string;
  };
  /** CSS background-size and background-position for card & bag thumbnail framing */
  garmentStyle: {
    size: string;
    posX: string;
    posY: string;
  };
  colors: KitColorway[];
}

export const SHOWROOM_BACKDROP =
  './src/assets/images/wanaw_showroom_backdrop_1797578861651.jpg';

export const WANAW_INTRO_VIDEO = './assets/videos/wanaw-intro.mp4';
export const WANAW_INTRO_POSTER = './assets/videos/wanaw-intro-poster.jpg';

export const WANAW_WEEKLY_DESIGN_VIDEO = './assets/videos/wanaw-weekly.mp4';
export const WANAW_WEEKLY_DESIGN_POSTER = './assets/videos/wanaw-weekly-poster.jpg';

export const SPORTKIT_BLUEPRINT_IMAGE =
  './assets/aistudio/photo_4_2026-12-19_12-30-08_06f86623.jpg';

export const CUSTOM_CLUB_KIT_IMAGE =
  './assets/aistudio/photo_6_2026-12-19_12-30-08_6626a3b6.jpg';

/** Official Wanaw Sportswear hotline & order numbers shown on studio assets */
export const WANAW_HOTLINE = {
  shortCode: '8289',
  phones: ['+251 90 183 5855', '+251 90 183 6858', '+251 90 113 8283'],
  displayLine: '8289 | +251 90 183 5855 / +251 90 183 6858 / +251 90 113 8283',
} as const;

/**
 * Full 11-Piece Signature Collection:
 * - 6 New Official Wanaw Hang-Rack Match Kits (each with Front + Back Ethiopian athlete model photos!)
 * - 5 Restored Signature Lines (Abyssinia, Highland, Gerji Tracksuit, Sheger Training, Heritage Polo)
 */
export const WANAW_KITS: WanawKitItem[] = [
  {
    id: 'sky-horizon-kit',
    name: 'Sky Horizon Full Kit',
    nameAm: 'ሰማያዊ ሆራይዘን ሙሉ ማልያ',
    category: 'Pro 1100',
    categoryAm: 'ፕሮ 1100',
    priceUsd: 9,
    priceEtb: 1100,
    fabric: '160gsm Body-Mapping Jacquard MicroMesh',
    fabricAm: '160gsm ቦዲ ማፒንግ ማይክሮሜሽ ጨርቅ',
    fitRange: 'V-Neck · Jersey + Matching Shorts',
    fitRangeAm: 'V-አንገት · ማልያ ከቁምጣ ጋር',
    sku: 'WNW-PR-101',
    image: './assets/aistudio/photo_1_2026-12-19_12-30-08_738dbe67.jpg',
    modelImage: './src/assets/images/wanaw_model_sky_horizon_1797684653780.jpg',
    modelBackImage: './src/assets/images/wanaw_model_back_sky_horizon_1797685904194.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '42%' },
    colors: [
      { name: 'Sky Blue / Teal', nameAm: 'ሰማያዊ / ቲል', hex: '#7DBCE0', accentHex: '#1D6F9A' },
      { name: 'Obsidian / Gold', nameAm: 'ጥቁር / ወርቅማ', hex: '#18181B', accentHex: '#FACC15' },
      { name: 'Forest / Ivory', nameAm: 'አረንጓዴ / ነጭ', hex: '#0F4C35', accentHex: '#F3F4F6' },
      { name: 'Ivory / Gold', nameAm: 'ነጭ / ወርቅማ', hex: '#F3F1EC', accentHex: '#B89E68' },
    ],
  },
  {
    id: 'addis-volt-bolt',
    name: 'Gold Volt Bolt Kit',
    nameAm: 'ጥቁር እና ቢጫ ቦልት ሙሉ ማልያ',
    category: 'Classic 900',
    categoryAm: 'ክላሲክ 900',
    priceUsd: 8,
    priceEtb: 900,
    fabric: '160gsm Moisture-Wicking Sublimation Knit',
    fabricAm: '160gsm ላብ የሚያደርቅ የሰብሊሜሽን ጨርቅ',
    fitRange: 'O-Neck · Full Sublimation + White Shorts',
    fitRangeAm: 'O-አንገት · ሙሉ ሰብሊሜሽን ከነጭ ቁምጣ ጋር',
    sku: 'WNW-CL-202',
    image: './assets/aistudio/photo_2_2026-12-19_12-30-08_67302ea2.jpg',
    modelImage: './src/assets/images/wanaw_model_gold_bolt_1797684655742.jpg',
    modelBackImage: './src/assets/images/wanaw_model_back_gold_bolt_1797685901994.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '42%' },
    colors: [
      { name: 'Obsidian / Volt Gold', nameAm: 'ጥቁር / ቢጫ', hex: '#191B1E', accentHex: '#F5C400' },
      { name: 'White / Gold', nameAm: 'ነጭ / ወርቅማ', hex: '#F3F1EC', accentHex: '#B89E68' },
      { name: 'Forest / Emerald', nameAm: 'ጥቁር / አረንጓዴ', hex: '#121514', accentHex: '#15803D' },
      { name: 'Sky / Ocean', nameAm: 'ሰማያዊ / ናቪ', hex: '#7DBCE0', accentHex: '#1D6F9A' },
    ],
  },
  {
    id: 'emerald-flank-pro',
    name: 'Emerald Flank Pro Kit',
    nameAm: 'አረንጓዴ እና ነጭ ፕሮ ሙሉ ማልያ',
    category: 'Pro 1100',
    categoryAm: 'ፕሮ 1100',
    priceUsd: 9,
    priceEtb: 1100,
    fabric: '160gsm StretchFit Contoured Side-Panel Knit',
    fabricAm: '160gsm ስትሬችፊት ተለጣጭ ጨርቅ',
    fitRange: 'V-Neck · Ombre Shorts Included',
    fitRangeAm: 'V-አንገት · ማልያ ከቁምጣ ጋር',
    sku: 'WNW-PR-103',
    image: './assets/aistudio/photo_3_2026-12-19_12-30-08_a8cba532.jpg',
    modelImage: './src/assets/images/wanaw_model_emerald_flank_1797684653579.jpg',
    modelBackImage: './src/assets/images/wanaw_model_back_emerald_flank_1797685933865.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '42%' },
    colors: [
      { name: 'Forest / Pure White', nameAm: 'አረንጓዴ / ነጭ', hex: '#0F4C35', accentHex: '#F5F5F4' },
      { name: 'Ivory / Champagne', nameAm: 'ነጭ / ወርቅማ', hex: '#F3F1EC', accentHex: '#C1A76C' },
      { name: 'Sky / Teal', nameAm: 'ሰማያዊ / ቲል', hex: '#7DBCE0', accentHex: '#1D6F9A' },
      { name: 'Black / Crimson Sash', nameAm: 'ጥቁር / ቀይ ወርቅማ', hex: '#141517', accentHex: '#DC2626' },
    ],
  },
  {
    id: 'obsidian-chevron-green',
    name: 'Obsidian Chevron Stripe Kit',
    nameAm: 'ጥቁር እና አረንጓዴ ሼቭሮን ማልያ',
    category: 'Classic 900',
    categoryAm: 'ክላሲክ 900',
    priceUsd: 8,
    priceEtb: 900,
    fabric: '160gsm ACF Odor-Proof Wear-Ink Knit',
    fabricAm: '160gsm ጠረን መከላከያ እና የማይለቅ ህትመት',
    fitRange: 'O-Neck · Full Kit + Green-Trim Shorts',
    fitRangeAm: 'O-አንገት · ማልያ ከአረንጓዴ ጠርዝ ቁምጣ ጋር',
    sku: 'WNW-CL-204',
    image: './assets/aistudio/photo_4_2026-12-19_12-30-08_06f86623.jpg',
    modelImage: './src/assets/images/wanaw_model_chevron_green_1797684721266.jpg',
    modelBackImage: './src/assets/images/wanaw_model_back_chevron_green_1797685930027.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '42%' },
    colors: [
      { name: 'Black / Emerald', nameAm: 'ጥቁር / አረንጓዴ', hex: '#141615', accentHex: '#0F8A43' },
      { name: 'Black / Gold Bolt', nameAm: 'ጥቁር / ቢጫ', hex: '#191B1E', accentHex: '#F5C400' },
      { name: 'Forest / White', nameAm: 'አረንጓዴ / ነጭ', hex: '#0F4C35', accentHex: '#F5F5F4' },
      { name: 'White / Gold', nameAm: 'ነጭ / ወርቅማ', hex: '#F3F1EC', accentHex: '#C1A76C' },
    ],
  },
  {
    id: 'royal-ivory-gold',
    name: 'Ivory Champagne Trim Kit',
    nameAm: 'ነጭ እና ወርቅማ ሮያል ማልያ',
    category: 'Classic 900',
    categoryAm: 'ክላሲክ 900',
    priceUsd: 8,
    priceEtb: 900,
    fabric: '160gsm Delicate Rib Collar & Side Piping',
    fabricAm: '160gsm ለስላሳ ሪብ አንገት እና ወርቅማ ጠርዝ',
    fitRange: 'O-Neck · Matching Gold-Stripe Shorts',
    fitRangeAm: 'O-አንገት · ወርቅማ ጠርዝ ቁምጣ ያካትታል',
    sku: 'WNW-CL-205',
    image: './assets/aistudio/photo_5_2026-12-19_12-30-08_6dafb42b.jpg',
    modelImage: './src/assets/images/wanaw_model_ivory_gold_1797684722790.jpg',
    modelBackImage: './src/assets/images/wanaw_model_back_ivory_gold_1797685929219.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '42%' },
    colors: [
      { name: 'Ivory / Champagne Gold', nameAm: 'ነጭ / ወርቅማ', hex: '#F5F3EE', accentHex: '#BFA774' },
      { name: 'Sky Blue / Teal', nameAm: 'ሰማያዊ / ቲል', hex: '#7DBCE0', accentHex: '#1D6F9A' },
      { name: 'Forest / White', nameAm: 'አረንጓዴ / ነጭ', hex: '#0F4C35', accentHex: '#FFFFFF' },
      { name: 'Black / Gold', nameAm: 'ጥቁር / ቢጫ', hex: '#191B1E', accentHex: '#F5C400' },
    ],
  },
  {
    id: 'shatter-sash-edition',
    name: 'Shatter Red-Gold Sash Kit',
    nameAm: 'ጥቁር እና ነጭ ቀይ-ወርቅማ ሳሽ ማልያ',
    category: 'Heritage',
    categoryAm: 'ቅርስ እትም',
    priceUsd: 8,
    priceEtb: 900,
    fabric: '160gsm High-Definition Wear-Ink Sublimation',
    fabricAm: '160gsm ጥራት ያለው የማይለቅ ሰብሊሜሽን',
    fitRange: 'O-Neck · Jersey + White Match Shorts',
    fitRangeAm: 'O-አንገት · ማልያ ከነጭ ቁምጣ ጋር',
    sku: 'WNW-HR-306',
    image: './assets/aistudio/photo_6_2026-12-19_12-30-08_6626a3b6.jpg',
    modelImage: './src/assets/images/wanaw_model_shatter_sash_1797684722916.jpg',
    modelBackImage: './src/assets/images/wanaw_model_back_shatter_sash_1797685929503.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '42%' },
    colors: [
      { name: 'Black / White / Red Sash', nameAm: 'ጥቁር / ነጭ / ቀይ', hex: '#141517', accentHex: '#DC2626' },
      { name: 'Black / Emerald', nameAm: 'ጥቁር / አረንጓዴ', hex: '#141615', accentHex: '#0F8A43' },
      { name: 'Black / Volt', nameAm: 'ጥቁር / ቢጫ', hex: '#191B1E', accentHex: '#F5C400' },
      { name: 'Ivory / Gold', nameAm: 'ነጭ / ወርቅማ', hex: '#F5F3EE', accentHex: '#BFA774' },
    ],
  },
  // Restored Classic Lines (Match Kits, Tracksuits, Training & Fanwear)
  {
    id: 'gerji-tracksuit',
    name: 'Gerji Sideline Tracksuit',
    nameAm: 'ገርጂ የሜዳ ዳርቻ ቱታ',
    category: 'Tracksuits',
    categoryAm: 'ቱታዎች',
    priceUsd: 92,
    priceEtb: 11200,
    fabric: '240gsm Brushed Poly-Tricot Warm-Up',
    fabricAm: '240gsm ሞቅ የሚያደርግ የስፖርት ቱታ',
    fitRange: 'Full-Zip Jacket & Tapered Track Pant',
    fitRangeAm: 'ሙሉ ዚፕ ጃኬት እና ስፖርታዊ ሱሪ',
    sku: 'WNW-TR-03',
    image: './src/assets/images/wanaw_model_gerji_tracksuit_1797687099902.jpg',
    modelImage: './src/assets/images/wanaw_model_gerji_tracksuit_1797687099902.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: '185% auto', posX: '50%', posY: '26%' },
    colors: [
      { name: 'Obsidian / Gold', nameAm: 'ጥቁር / ወርቅማ', hex: '#18181B', accentHex: '#C9A24B' },
      { name: 'Navy / White', nameAm: 'ናቪ / ነጭ', hex: '#1E293B', accentHex: '#F8FAFC' },
      { name: 'Forest / Cream', nameAm: 'ደማቅ አረንጓዴ / ክሬም', hex: '#1C3D2E', accentHex: '#EDE9DF' },
      { name: 'Charcoal / Crimson', nameAm: 'ግራጫ / ቀይ', hex: '#374151', accentHex: '#9E1B24' },
    ],
  },
  {
    id: 'sheger-training',
    name: 'Sheger Quarter-Zip Training',
    nameAm: 'ሸገር የልምምድ ኳርተር-ዚፕ',
    category: 'Training',
    categoryAm: 'ልምምድ',
    priceUsd: 64,
    priceEtb: 7800,
    fabric: '190gsm Altitude Thermal Stretch Knit',
    fabricAm: '190gsm ለከፍተኛ ቦታ የተሰራ ተለጣጭ ጨርቅ',
    fitRange: 'Football, Athletics & Gym Conditioning',
    fitRangeAm: 'ለእግር ኳስ፣ አትሌቲክስ እና ጂም',
    sku: 'WNW-TN-04',
    image: './src/assets/images/wanaw_model_sheger_training_1797687102251.jpg',
    modelImage: './src/assets/images/wanaw_model_sheger_training_1797687102251.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: '190% auto', posX: '50%', posY: '27%' },
    colors: [
      { name: 'Forest / Slate', nameAm: 'አረንጓዴ / ግራጫ', hex: '#1D523A', accentHex: '#64748B' },
      { name: 'Charcoal / Ash', nameAm: 'ጥቁር ግራጫ / አመድማ', hex: '#2B2E33', accentHex: '#9CA3AF' },
      { name: 'Burgundy / Stone', nameAm: 'ቡርጋንዲ / ነጭ', hex: '#6B1D26', accentHex: '#D6D3CD' },
      { name: 'Cobalt / Black', nameAm: 'ሰማያዊ / ጥቁር', hex: '#1D4ED8', accentHex: '#111827' },
    ],
  },
  {
    id: 'heritage-polo',
    name: 'Ethiopia Heritage Fan Polo',
    nameAm: 'የኢትዮጵያ ቅርስ የደጋፊ ፖሎ',
    category: 'Fanwear',
    categoryAm: 'የደጋፊ ልብሶች',
    priceUsd: 42,
    priceEtb: 5100,
    fabric: '210gsm Locally Sourced Combed Pique',
    fabricAm: '210gsm ከአገር ውስጥ ጥጥ የተሰራ ፒኬ',
    fitRange: 'Supporter & Club Travel Edition',
    fitRangeAm: 'ለደጋፊዎች እና ለክለብ ጉዞ',
    sku: 'WNW-FW-05',
    image: './src/assets/images/wanaw_model_heritage_polo_1797687099502.jpg',
    modelImage: './src/assets/images/wanaw_model_heritage_polo_1797687099502.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: '185% auto', posX: '50%', posY: '27%' },
    colors: [
      { name: 'Cobalt / Tricolor', nameAm: 'ሰማያዊ / ባለ ሶስት ቀለም', hex: '#1D335D', accentHex: '#D97706' },
      { name: 'Ivory / Heritage', nameAm: 'ነጭ / ባህላዊ', hex: '#F3EFE6', accentHex: '#14532D' },
      { name: 'Obsidian / Amber', nameAm: 'ጥቁር / ወርቅማ', hex: '#181A1F', accentHex: '#D97706' },
      { name: 'Crimson / Cream', nameAm: 'ቀይ / ክሬም', hex: '#881B22', accentHex: '#F3EFE6' },
    ],
  },
  {
    id: 'abyssinia-home',
    name: 'Abyssinia Pro Match Kit',
    nameAm: 'አቢሲኒያ ፕሮ የጨዋታ ማልያ',
    category: 'Match Kits',
    categoryAm: 'የጨዋታ ኪቶች',
    priceUsd: 48,
    priceEtb: 5900,
    fabric: '160gsm Body-Mapping Moisture-Wicking Knit',
    fabricAm: '160gsm ሰውነትን የሚስማማ እና ላብ የሚያደርቅ ጨርቅ',
    fitRange: 'V-Neck / O-Neck · Men, Women & Youth',
    fitRangeAm: 'V-አንገት / O-አንገት · ለወንዶች፣ ለሴቶች እና ለወጣቶች',
    sku: 'WNW-MK-01',
    image: './src/assets/images/wanaw_model_abyssinia_home_1797687101439.jpg',
    modelImage: './src/assets/images/wanaw_model_abyssinia_home_1797687101439.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: '190% auto', posX: '50%', posY: '26%' },
    colors: [
      { name: 'Crimson / Gold', nameAm: 'ቀይ / ወርቅማ', hex: '#8F1D24', accentHex: '#C9A24B' },
      { name: 'Emerald / Gold', nameAm: 'አረንጓዴ / ወርቅማ', hex: '#14532D', accentHex: '#C9A24B' },
      { name: 'Obsidian / Crimson', nameAm: 'ጥቁር / ቀይ', hex: '#1C1D21', accentHex: '#9E1B24' },
      { name: 'Ivory / Crimson', nameAm: 'ነጭ / ቀይ', hex: '#F2EFE9', accentHex: '#8F1D24' },
    ],
  },
  {
    id: 'highland-away',
    name: 'Highland Club Away Kit',
    nameAm: 'ሃይላንድ ክለብ ከሜዳ ውጭ ማልያ',
    category: 'Match Kits',
    categoryAm: 'የጨዋታ ኪቶች',
    priceUsd: 48,
    priceEtb: 5900,
    fabric: '160gsm Climate-Smart Breathable Mesh',
    fabricAm: '160gsm አየር የሚያስገባ ስማርት ሜሽ',
    fitRange: 'O-Neck · Short & Full Sleeve',
    fitRangeAm: 'O-አንገት · አጭር እና ሙሉ እጅጌ',
    sku: 'WNW-MK-02',
    image: './src/assets/images/wanaw_model_highland_away_1797687102429.jpg',
    modelImage: './src/assets/images/wanaw_model_highland_away_1797687102429.jpg',
    modelStyle: { size: 'auto 112%', posX: '50%', posY: '12%' },
    garmentStyle: { size: '190% auto', posX: '50%', posY: '26%' },
    colors: [
      { name: 'Ivory / Emerald', nameAm: 'ነጭ / አረንጓዴ', hex: '#EFECE5', accentHex: '#17603B' },
      { name: 'Sand / Amber', nameAm: 'አሸዋማ / ወርቅማ', hex: '#DDD3C2', accentHex: '#B7791F' },
      { name: 'Sky / Navy', nameAm: 'ሰማያዊ / ናቪ', hex: '#CBDCEB', accentHex: '#1E3A5F' },
      { name: 'Slate / Gold', nameAm: 'ግራጫ / ወርቅማ', hex: '#4B5563', accentHex: '#D4AF37' },
    ],
  },
];

/** The 6 real Wanaw Sportswear kits that have matched Front + Back Ethiopian athlete model photos */
export const STUDIO_TRYON_KITS = WANAW_KITS.slice(0, 6);

/** 9 Official Wanaw Club Value Designs (799 ETB Full Kit / 410 ETB Jersey Only) */
export const WANAW_POSTER_KITS: WanawKitItem[] = [
  {
    id: 'ethiopia-ribbon-white',
    name: 'Tricolor Ribbon White Kit',
    nameAm: 'ባለ ሶስት ቀለም ነጭ ማልያ',
    category: 'Club Value',
    categoryAm: 'የክለብ 799',
    priceUsd: 7,
    priceEtb: 799,
    shirtOnlyEtb: 410,
    shirtOnlyUsd: 4,
    fabric: 'Breathable Team Sublimation Mesh',
    fabricAm: 'አየር የሚያስገባ የቡድን ሰብሊሜሽን ጨርቅ',
    fitRange: 'Full Kit 799 ETB · Jersey Only 410 ETB',
    fitRangeAm: 'በቁምጣ 799 ብር · ቲሸርት ብቻ 410 ብር',
    sku: 'WNW-VL-01',
    image: './assets/aistudio/photo_10_2026-12-19_12-27-56_7a670dd2.jpg',
    isVerticalPoster: true,
    modelStyle: { size: 'cover', posX: '50%', posY: '35%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '35%' },
    colors: [
      { name: 'White / Tricolor', nameAm: 'ነጭ / አረንጓዴ-ቢጫ-ቀይ', hex: '#F8F9FA', accentHex: '#0F8A43' },
    ],
  },
  {
    id: 'national-green-band',
    name: 'Green & Yellow Chest-Band Kit',
    nameAm: 'አረንጓዴ እና ቢጫ ቀይ ጠርዝ ማልያ',
    category: 'Club Value',
    categoryAm: 'የክለብ 799',
    priceUsd: 7,
    priceEtb: 799,
    shirtOnlyEtb: 410,
    shirtOnlyUsd: 4,
    fabric: 'Breathable Team Sublimation Mesh',
    fabricAm: 'አየር የሚያስገባ የቡድን ሰብሊሜሽን ጨርቅ',
    fitRange: 'Full Kit 799 ETB · Jersey Only 410 ETB',
    fitRangeAm: 'በቁምጣ 799 ብር · ቲሸርት ብቻ 410 ብር',
    sku: 'WNW-VL-02',
    image: './assets/aistudio/photo_2_2026-12-19_12-27-56_a72619a1.jpg',
    isVerticalPoster: true,
    modelStyle: { size: 'cover', posX: '50%', posY: '35%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '35%' },
    colors: [
      { name: 'Green / Yellow / Red', nameAm: 'አረንጓዴ / ቢጫ / ቀይ', hex: '#0C7D32', accentHex: '#FACC15' },
    ],
  },
  {
    id: 'neon-lime-shatter',
    name: 'Neon Lime Shatter Kit',
    nameAm: 'ነጭ እና ኒዮን አረንጓዴ ማልያ',
    category: 'Club Value',
    categoryAm: 'የክለብ 799',
    priceUsd: 7,
    priceEtb: 799,
    shirtOnlyEtb: 410,
    shirtOnlyUsd: 4,
    fabric: 'Breathable Team Sublimation Mesh',
    fabricAm: 'አየር የሚያስገባ የቡድን ሰብሊሜሽን ጨርቅ',
    fitRange: 'Full Kit 799 ETB · Jersey Only 410 ETB',
    fitRangeAm: 'በቁምጣ 799 ብር · ቲሸርት ብቻ 410 ብር',
    sku: 'WNW-VL-03',
    image: './assets/aistudio/photo_3_2026-12-19_12-27-56_f8efedac.jpg',
    isVerticalPoster: true,
    modelStyle: { size: 'cover', posX: '50%', posY: '35%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '35%' },
    colors: [
      { name: 'White / Lime Green', nameAm: 'ነጭ / ኒዮን አረንጓዴ', hex: '#65D300', accentHex: '#FFFFFF' },
    ],
  },
  {
    id: 'yellow-emerald-splash',
    name: 'Yellow & Emerald Splash Kit',
    nameAm: 'ቢጫ እና አረንጓዴ ስፕላሽ ማልያ',
    category: 'Club Value',
    categoryAm: 'የክለብ 799',
    priceUsd: 7,
    priceEtb: 799,
    shirtOnlyEtb: 410,
    shirtOnlyUsd: 4,
    fabric: 'Breathable Team Sublimation Mesh',
    fabricAm: 'አየር የሚያስገባ የቡድን ሰብሊሜሽን ጨርቅ',
    fitRange: 'Full Kit 799 ETB · Jersey Only 410 ETB',
    fitRangeAm: 'በቁምጣ 799 ብር · ቲሸርት ብቻ 410 ብር',
    sku: 'WNW-VL-04',
    image: './assets/aistudio/photo_4_2026-12-19_12-27-56_61d27c9c.jpg',
    isVerticalPoster: true,
    modelStyle: { size: 'cover', posX: '50%', posY: '35%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '35%' },
    colors: [
      { name: 'Solar Yellow / Green', nameAm: 'ቢጫ / አረንጓዴ', hex: '#FDE047', accentHex: '#15803D' },
    ],
  },
  {
    id: 'sky-wave-lines',
    name: 'Azure Wave Lines Kit',
    nameAm: 'ነጭ እና ሰማያዊ ሞገድ ማልያ',
    category: 'Club Value',
    categoryAm: 'የክለብ 799',
    priceUsd: 7,
    priceEtb: 799,
    shirtOnlyEtb: 410,
    shirtOnlyUsd: 4,
    fabric: 'Breathable Team Sublimation Mesh',
    fabricAm: 'አየር የሚያስገባ የቡድን ሰብሊሜሽን ጨርቅ',
    fitRange: 'Full Kit 799 ETB · Jersey Only 410 ETB',
    fitRangeAm: 'በቁምጣ 799 ብር · ቲሸርት ብቻ 410 ብር',
    sku: 'WNW-VL-05',
    image: './assets/aistudio/photo_5_2026-12-19_12-27-56_9f3a2419.jpg',
    isVerticalPoster: true,
    modelStyle: { size: 'cover', posX: '50%', posY: '35%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '35%' },
    colors: [
      { name: 'Azure / White', nameAm: 'ሰማያዊ / ነጭ', hex: '#38BDF8', accentHex: '#FFFFFF' },
    ],
  },
  {
    id: 'rose-fade-graphic',
    name: 'Pink Gradient Edition Kit',
    nameAm: 'ነጭ እና ሮዝ ግራዲየንት ማልያ',
    category: 'Club Value',
    categoryAm: 'የክለብ 799',
    priceUsd: 7,
    priceEtb: 799,
    shirtOnlyEtb: 410,
    shirtOnlyUsd: 4,
    fabric: 'Breathable Team Sublimation Mesh',
    fabricAm: 'አየር የሚያስገባ የቡድን ሰብሊሜሽን ጨርቅ',
    fitRange: 'Full Kit 799 ETB · Jersey Only 410 ETB',
    fitRangeAm: 'በቁምጣ 799 ብር · ቲሸርት ብቻ 410 ብር',
    sku: 'WNW-VL-06',
    image: './assets/aistudio/photo_6_2026-12-19_12-27-56_63cdb861.jpg',
    isVerticalPoster: true,
    modelStyle: { size: 'cover', posX: '50%', posY: '35%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '35%' },
    colors: [
      { name: 'White / Rose Pink', nameAm: 'ነጭ / ሮዝ', hex: '#F472B6', accentHex: '#FFFFFF' },
    ],
  },
  {
    id: 'slate-gold-weave',
    name: 'Slate & Gold Weave Kit',
    nameAm: 'ነጭ እና ስሌት-ወርቅማ ሽመና ማልያ',
    category: 'Club Value',
    categoryAm: 'የክለብ 799',
    priceUsd: 7,
    priceEtb: 799,
    shirtOnlyEtb: 410,
    shirtOnlyUsd: 4,
    fabric: 'Breathable Team Sublimation Mesh',
    fabricAm: 'አየር የሚያስገባ የቡድን ሰብሊሜሽን ጨርቅ',
    fitRange: 'Full Kit 799 ETB · Jersey Only 410 ETB',
    fitRangeAm: 'በቁምጣ 799 ብር · ቲሸርት ብቻ 410 ብር',
    sku: 'WNW-VL-07',
    image: './assets/aistudio/photo_7_2026-12-19_12-27-56_d9634e0e.jpg',
    isVerticalPoster: true,
    modelStyle: { size: 'cover', posX: '50%', posY: '35%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '35%' },
    colors: [
      { name: 'Slate / Gold / White', nameAm: 'ግራጫ / ወርቅማ / ነጭ', hex: '#475569', accentHex: '#D4A94B' },
    ],
  },
  {
    id: 'lemon-braided-stripe',
    name: 'Lemon & Gold Braid Kit',
    nameAm: 'ሎሚ ቢጫ እና ወርቅማ ጠለፋ ማልያ',
    category: 'Club Value',
    categoryAm: 'የክለብ 799',
    priceUsd: 7,
    priceEtb: 799,
    shirtOnlyEtb: 410,
    shirtOnlyUsd: 4,
    fabric: 'Breathable Team Sublimation Mesh',
    fabricAm: 'አየር የሚያስገባ የቡድን ሰብሊሜሽን ጨርቅ',
    fitRange: 'Full Kit 799 ETB · Jersey Only 410 ETB',
    fitRangeAm: 'በቁምጣ 799 ብር · ቲሸርት ብቻ 410 ብር',
    sku: 'WNW-VL-08',
    image: './assets/aistudio/photo_8_2026-12-19_12-27-56_83ed84d5.jpg',
    isVerticalPoster: true,
    modelStyle: { size: 'cover', posX: '50%', posY: '35%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '35%' },
    colors: [
      { name: 'Pale Gold / Black', nameAm: 'ሎሚ ቢጫ / ጥቁር', hex: '#EAB308', accentHex: '#18181B' },
    ],
  },
  {
    id: 'orange-wireframe-geo',
    name: 'Orange Geometric Wireframe Kit',
    nameAm: 'ብርቱካናማ እና ነጭ ጂኦሜትሪክ ማልያ',
    category: 'Club Value',
    categoryAm: 'የክለብ 799',
    priceUsd: 7,
    priceEtb: 799,
    shirtOnlyEtb: 410,
    shirtOnlyUsd: 4,
    fabric: 'Breathable Team Sublimation Mesh',
    fabricAm: 'አየር የሚያስገባ የቡድን ሰብሊሜሽን ጨርቅ',
    fitRange: 'Full Kit 799 ETB · Jersey Only 410 ETB',
    fitRangeAm: 'በቁምጣ 799 ብር · ቲሸርት ብቻ 410 ብር',
    sku: 'WNW-VL-09',
    image: './assets/aistudio/photo_9_2026-12-19_12-27-56_5662c245.jpg',
    isVerticalPoster: true,
    modelStyle: { size: 'cover', posX: '50%', posY: '35%' },
    garmentStyle: { size: 'cover', posX: '50%', posY: '35%' },
    colors: [
      { name: 'Solar Orange / White', nameAm: 'ብርቱካናማ / ነጭ', hex: '#F97316', accentHex: '#FFFFFF' },
    ],
  },
];

export interface TopTabItem {
  id: string;
  label: string;
  labelAm: string;
  targetItemIndex?: number;
  opensDrawer?: 'studio';
}

export const TOP_TABS: TopTabItem[] = [
  { id: 'match-kits', label: 'Match Kits', labelAm: 'የጨዋታ ማልያ', targetItemIndex: 0 },
  { id: 'tracksuits', label: 'Tracksuits', labelAm: 'ቱታዎች', targetItemIndex: 6 },
  { id: 'training', label: 'Training', labelAm: 'ልምምድ', targetItemIndex: 7 },
  { id: 'fanwear', label: 'Fanwear', labelAm: 'የደጋፊ ልብስ', targetItemIndex: 8 },
  { id: 'heritage', label: 'Classic Series', labelAm: 'ክላሲክ እትም', targetItemIndex: 9 },
  { id: 'team-orders', label: 'Team Orders', labelAm: 'የቡድን ትዕዛዞች', opensDrawer: 'studio' },
];

export const KIT_SIZES = ['S', 'M', 'L', 'XL'] as const;
export type KitSize = (typeof KIT_SIZES)[number];

import { useState } from 'react';
import {
  ArrowRight,
  Layers,
  PackageCheck,
  Plane,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  SPORTKIT_BLUEPRINT_IMAGE,
  WANAW_WEEKLY_DESIGN_POSTER,
  WANAW_WEEKLY_DESIGN_VIDEO,
} from '../data/wanawKits';
import { AutoPlayVideo } from '../components/AutoPlayVideo';
import type { PageRoute } from '../components/Navbar';
import { WanawLogo } from '../components/WanawLogo';

interface SportKitsPageProps {
  onNavigate: (page: PageRoute) => void;
  onTryOnKit: (kitIndex: number) => void;
}

const TECH_SPECS = [
  {
    id: 'body-mapping',
    code: '01',
    name: 'Body Mapping Technology',
    nameAm: 'ቦዲ ማፒንግ ቴክኖሎጂ',
    summary:
      'Engineered to support high-movement zones for optimized performance.',
    summaryAm: 'ከፍተኛ እንቅስቃሴ የሚያደርጉ የሰውነት ክፍሎችን በተሻለ ሁኔታ ለመደገፍ የተሠራ።',
    metricValue: '6-Panel Kinetic Cut',
    metricValueAm: 'ባለ 6-ክፍል ተለዋዋጭ ቅርጽ',
    detail:
      'Strategic gussets across shoulder rotators, underarms, and spine follow natural sprint extension without jersey pull.',
    detailAm:
      'በትከሻ፣ በብብት እና በጀርባ አካባቢ ያሉ መገጣጠሚያዎች በሩጫ ወቅት ማልያው ሳይጎተት የተሟላ እንቅስቃሴ ይፈቅዳሉ።',
    hotspot: { x: 56, y: 27 },
  },
  {
    id: 'micromesh',
    code: '02',
    name: 'Moisture-Wicking MicroMesh',
    nameAm: 'ላብን የሚያደርቅ ማይክሮሜሽ',
    summary:
      'Breathable mesh panels that keep you cool and dry in any climate.',
    summaryAm: 'በማንኛውም የአየር ንብረት ቀዝቃዛ እና ደረቅ ሆነው እንዲቆዩ የሚያደርግ አየር አስተላላፊ ጨርቅ።',
    metricValue: '160 gsm High-Airflow',
    metricValueAm: '160 gsm ከፍተኛ አየር ፍሰት',
    detail:
      'Capillary micro-channels pull sweat off skin to the outer face for rapid evaporation under equatorial sun or stadium floodlights.',
    detailAm:
      'ጥቃቅን የጨርቅ ቀዳዳዎች ላብን ከቆዳ ወደ ውጭ በማውጣት በሞቃታማ ሜዳዎች ላይ በፍጥነት እንዲተን ያደርጋሉ።',
    hotspot: { x: 68, y: 48 },
  },
  {
    id: 'stretchfit',
    code: '03',
    name: 'StretchFit Fiber',
    nameAm: 'ስትሬችፊት (StretchFit) ፋይበር',
    summary: 'Flexible rib fabric that moves with your body and defines it.',
    summaryAm: 'ከሰውነትዎ ጋር በነጻነት የሚንቀሳቀስ እና ቅርጽ የሚይዝ ተለጣጭ ክር።',
    metricValue: '98.4% Snapback',
    metricValueAm: '98.4% ወደ ቦታ መመለስ',
    detail:
      'High-recovery elastomer knit resists grabbing and tearing during physical duels while holding tailored athletic form.',
    detailAm:
      'ከፍተኛ የመለጠጥ አቅም ያለው ክር በጠንካራ ግጥሚያ ወቅት መቀደድን እየተቋቋመ የአትሌቲክስ ቅርጹን ይጠብቃል።',
    hotspot: { x: 78, y: 63 },
  },
  {
    id: 'delicate-rib',
    code: '04',
    name: 'Delicate Rib Fabrics',
    nameAm: 'ለስላሳ ሪብ ጨርቆች',
    summary: 'Soft-touch ribbing for comfort without compromise.',
    summaryAm: 'ያለ ምንም መቆርቆር የተሟላ ምቾት የሚሰጥ ለስላሳ የአንገትና የእጅጌ ጠርዝ።',
    metricValue: 'Chafe-Free Trim',
    metricValueAm: 'ቆዳ የማይጎዳ ጠርዝ',
    detail:
      'Fine-gauge knitted collar and cuff bands lie flat against the neck and biceps across 90+ minutes of high-tempo match play.',
    detailAm:
      'በጥንቃቄ የተጠለፈው አንገት እና እጅጌ ከ90+ ደቂቃ ፈጣን ጨዋታ በላይ በአንገትና በክንድ ላይ በምቾት ይተኛል።',
    hotspot: { x: 68, y: 17 },
  },
  {
    id: 'acf-odor',
    code: '05',
    name: 'Odor Proofing ACF Technology',
    nameAm: 'ጠረን የሚከላከል ACF ቴክኖሎጂ',
    summary:
      'Activated carbon fiber tech that neutralizes odor before it starts.',
    summaryAm: 'መጥፎ ጠረን ከመጀመሩ በፊት የሚያስወግድ የካርቦን ፋይበር ቴክኖሎጂ።',
    metricValue: 'Activated Carbon Yarn',
    metricValueAm: 'አክቲቬትድ ካርቦን ክር',
    detail:
      'Built directly into the yarn core rather than topical coatings, trapping odor molecules through extended tournament travel.',
    detailAm:
      'በቀጥታ በክሩ ውስጥ የተገነባ ስለሆነ በረጅም የውድድር ጉዞዎች ውስጥም መጥፎ ጠረንን ይቆጣጠራል።',
    hotspot: { x: 34, y: 52 },
  },
  {
    id: 'wear-ink',
    code: '06',
    name: 'Wear-Ink Technology',
    nameAm: 'ዌር-ኢንክ (Wear-Ink) ህትመት',
    summary:
      'High-definition sublimation prints that never fade, crack, or peel.',
    summaryAm: 'በፍጹም የማይለቅ፣ የማይሰነጠቅ እና የማይደበዝዝ ጥራት ያለው የሰብሊሜሽን ህትመት።',
    metricValue: 'Zero-Peel Dye Fusion',
    metricValueAm: 'የማይላጥ ቀለም ውህደት',
    detail:
      'Colors, crests, and custom sponsor graphics fuse molecule-deep into the fiber so jerseys wash clean season after season.',
    detailAm:
      'ቀለሞች፣ የክለብ አርማዎች እና የስፖንሰር ምስሎች ከክሩ ጋር ስለሚዋሃዱ ለብዙ የውድድር ዘመናት እንደ አዲስ ይቆያሉ።',
    hotspot: { x: 64, y: 34 },
  },
] as const;

const NATIONAL_TEAMS = [
  {
    code: '01',
    team: 'Liberia National Team',
    teamAm: 'የላይቤሪያ ብሔራዊ ቡድን',
    scope: 'Official Kit Provider · Home, Away & Travel',
    scopeAm: 'ይፋዊ የማልያ አቅራቢ · የቤት፣ ከሜዳ ውጭ እና የጉዞ ልብሶች',
    accent: '#1D335D',
    kitIndex: 0,
  },
  {
    code: '02',
    team: 'Burundi National Team',
    teamAm: 'የቡሩንዲ ብሔራዊ ቡድን',
    scope: 'Official Kit Provider · Full Squad Allocation',
    scopeAm: 'ይፋዊ የማልያ አቅራቢ · ሙሉ የቡድን ትጥቅ',
    accent: '#14532D',
    kitIndex: 1,
  },
  {
    code: '03',
    team: "Ethiopian Women's National Team (Lucy)",
    teamAm: 'የኢትዮጵያ ሴቶች ብሔራዊ ቡድን (ሉሲ)',
    scope: 'Official Match & Training Apparel',
    scopeAm: 'ይፋዊ የጨዋታ እና የልምምድ አልባሳት',
    accent: '#8F1D24',
    kitIndex: 0,
  },
  {
    code: '04',
    team: 'Chad Federation',
    teamAm: 'የቻድ ፌዴሬሽን',
    scope: 'Official Referee & Match Official Kits',
    scopeAm: 'ይፋዊ የዳኞች እና የውድድር አመራሮች ማልያ',
    accent: '#D4A94B',
    kitIndex: 3,
  },
] as const;

const FEDERATIONS = [
  {
    code: '01',
    name: 'Addis Ababa Football Federation',
    nameAm: 'የአዲስ አበባ እግር ኳስ ፌዴሬሽን',
    region: 'Addis Ababa City Administration',
    regionAm: 'አዲስ አበባ ከተማ አስተዳደር',
  },
  {
    code: '02',
    name: 'Tigray Region Sport Federation',
    nameAm: 'የትግራይ ክልል ስፖርት ፌዴሬሽን',
    region: 'Tigray Regional League & Cups',
    regionAm: 'የትግራይ ክልል ሊግ እና ዋንጫዎች',
  },
  {
    code: '03',
    name: 'Oromia Football Federation',
    nameAm: 'የኦሮሚያ እግር ኳስ ፌዴሬሽን',
    region: 'Oromia Regional Tournaments',
    regionAm: 'የኦሮሚያ ክልላዊ ውድድሮች',
  },
  {
    code: '04',
    name: 'Amhara Region Youth and Sport Bureau',
    nameAm: 'የአማራ ክልል ወጣቶች እና ስፖርት ቢሮ',
    region: 'Regional Athletics & Youth Football',
    regionAm: 'ክልላዊ አትሌቲክስ እና የወጣቶች እግር ኳስ',
  },
  {
    code: '05',
    name: 'Harari Region Football Federation',
    nameAm: 'የሐረሪ ክልል እግር ኳስ ፌዴሬሽን',
    region: 'Harar Club & Grassroots Apparel',
    regionAm: 'የሐረር ክለብ እና የታዳጊዎች አልባሳት',
  },
  {
    code: '06',
    name: 'Addis Ababa Sport Federation',
    nameAm: 'የአዲስ አበባ ስፖርት ፌዴሬሽን',
    region: 'Multi-Sport City Championship Gear',
    regionAm: 'የተለያዩ ስፖርቶች ከተማ ሻምፒዮና ትጥቅ',
  },
] as const;

export function SportKitsPage({ onNavigate, onTryOnKit }: SportKitsPageProps) {
  const { lang, t } = useLanguage();
  const [selectedTechId, setSelectedTechId] = useState<string>(TECH_SPECS[0].id);
  const [portfolioFilter, setPortfolioFilter] = useState<
    'all' | 'national' | 'federations'
  >('all');

  const activeTech =
    TECH_SPECS.find((tSpec) => tSpec.id === selectedTechId) ?? TECH_SPECS[0];

  return (
    <div className="pt-16 bg-[#F5F2EC] text-[#111315]">
      {/* Section 1: MADE OF AFRICA / BUILT TO DELIVER Hero */}
      <section className="px-5 sm:px-8 pt-12 pb-16 sm:pt-16 sm:pb-20 bg-[#FAF8F4] border-b border-black/10">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3">
              <WanawLogo variant="light" className="h-9 w-auto" />
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F1D24]">
                {t(
                  'Sport Kits · Technical Match Engineering',
                  'የስፖርት ኪቶች · የጨዋታ ትጥቅ ቴክኖሎጂ',
                )}
              </span>
            </div>

            <h1
              className="text-5xl sm:text-7xl font-extrabold tracking-tight uppercase leading-[0.94] text-[#111315]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t('Made of Africa.', 'የአፍሪካ ኩራት።')}
              <span className="block text-[#8F1D24] mt-1">
                {t('Built to Deliver.', 'ቃሉን የሚያከብር ጥራት።')}
              </span>
            </h1>

            <p className="text-base sm:text-lg font-semibold text-[#111315]">
              {t("We don't imitate. We Originate.", 'ኮፒ አንሠራም፤ ራሳችን እንፈጥራለን።')}
            </p>
            <p className="text-[15px] text-[#474A52] leading-relaxed max-w-2xl">
              {t(
                'Our kits are rooted in African design, identity, and story. Every jersey, every fiber, every campaign is powered by the creativity and resilience of our people.',
                'ማልያዎቻችን በአፍሪካ ዲዛይን፣ ማንነት እና ታሪክ ላይ የተመሠረቱ ናቸው። እያንዳንዱ ማልያ፣ እያንዳንዱ ክር እና እያንዳንዱ ዘመቻ በሕዝባችን የፈጠራ ችሎታ እና ጥንካሬ የተገነባ ነው።',
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('team-orders')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#111315] hover:bg-[#25282E] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#E2B95B]" />
                <span>{t('Order Custom Kits', 'ብጁ ማልያዎችን ይዘዙ')}</span>
              </button>
              <button
                type="button"
                onClick={() => onTryOnKit(0)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-black/15 bg-white hover:border-black/35 text-[#111315] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Shirt className="w-3.5 h-3.5 text-[#8F1D24]" />
                <span>{t('Try Match Kit in 3D Studio', 'ማልያውን በ3D ስቱዲዮ ይሞክሩ')}</span>
              </button>
            </div>
          </div>

          {/* Right Official Wanaw Weekly Designs Video Showcase */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative rounded-2xl overflow-hidden border border-black/15 bg-[#111315] aspect-[9/16] max-h-[520px] w-full max-w-[310px] shadow-xl">
              <AutoPlayVideo
                src={WANAW_WEEKLY_DESIGN_VIDEO}
                poster={WANAW_WEEKLY_DESIGN_POSTER}
                controls
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-x-0 top-0 p-4 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(to bottom, rgba(17,19,21,0.72) 0%, transparent 100%)',
                }}
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E2B95B]">
                  {t('Official Weekly Drop · 01–07', 'የሳምንቱ ምርጥ 7 ዲዛይኖች')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Photorealistic Product Technology Blueprint + Hotspots */}
      <section className="py-16 sm:py-22 px-5 sm:px-8 bg-[#EDE9E0] border-b border-black/8">
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F1D24]">
                {t('Engineered Performance', 'ለከፍተኛ ብቃት የተሠራ')}
              </p>
              <h2
                className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111315] mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t('Our Product Technology', 'የምርት ቴክኖሎጂያችን')}
              </h2>
            </div>
            <p className="text-xs text-[#555860] max-w-sm">
              {t(
                'Select any technology card or anatomical hotspot on the match jersey to inspect fabric performance specifications.',
                'የጨርቁን ቴክኒካዊ መግለጫዎች ለማየት በማልያው ላይ ያሉትን ነጥቦች ወይም ከታች ያሉትን ካርዶች ይምረጡ።',
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Photorealistic Technical Jersey Studio Frame with Interactive Hotspots */}
            <div className="lg:col-span-5 bg-[#111315] text-white rounded-2xl p-6 space-y-5 border border-black/15">
              <div className="flex items-center justify-between">
                <span
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E2B95B]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {t('Active Layer', 'ንቁ ቴክኖሎጂ')} · {activeTech.code}
                </span>
                <Layers className="w-4 h-4 text-white/60" />
              </div>

              <div className="relative rounded-xl bg-[#181B20] border border-white/10 overflow-hidden aspect-square">
                <img
                  src={SPORTKIT_BLUEPRINT_IMAGE}
                  alt={t(
                    'Photorealistic Wanaw crimson and gold technical match jersey with zone hotspots',
                    'የዋናው ቀይ እና ወርቅማ ቴክኒካዊ የጨዋታ ማልያ እውነተኛ ምስል',
                  )}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Clickable Hotspot Pins Over Photorealistic Jersey */}
                {TECH_SPECS.map((spec) => {
                  const isSelected = spec.id === activeTech.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => setSelectedTechId(spec.id)}
                      aria-label={lang === 'am' ? spec.nameAm : spec.name}
                      style={{
                        left: `${spec.hotspot.x}%`,
                        top: `${spec.hotspot.y}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white font-bold tabular-nums transition-transform cursor-pointer grid place-items-center shadow-lg ${
                        isSelected
                          ? 'w-8 h-8 text-[11px] bg-[#E2B95B] text-[#111315] scale-110 ring-4 ring-[#E2B95B]/35 z-20'
                          : 'w-6 h-6 text-[9px] bg-[#111315]/90 text-white hover:scale-110 z-10'
                      }`}
                    >
                      <span style={{ fontFamily: 'var(--font-mono)' }}>
                        {spec.code}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Technology Detailed Spec Readout */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h3
                    className="text-2xl font-bold text-white"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {lang === 'am' ? activeTech.nameAm : activeTech.name}
                  </h3>
                  <span
                    className="text-xs font-semibold text-[#E2B95B] tabular-nums shrink-0"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {lang === 'am'
                      ? activeTech.metricValueAm
                      : activeTech.metricValue}
                  </span>
                </div>
                <p className="text-xs text-white/80 leading-relaxed">
                  {lang === 'am' ? activeTech.detailAm : activeTech.detail}
                </p>
              </div>
            </div>

            {/* Right: 6 Interactive Product Technology Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TECH_SPECS.map((spec) => {
                const isActive = spec.id === activeTech.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => setSelectedTechId(spec.id)}
                    className={`text-left rounded-2xl p-5 border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      isActive
                        ? 'bg-[#111315] text-white border-[#111315] shadow-md'
                        : 'bg-[#FAF8F4] text-[#111315] border-black/10 hover:border-black/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isActive ? 'text-[#E2B95B]' : 'text-[#8F1D24]'
                        }`}
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {spec.code}
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          isActive ? 'text-white/75' : 'text-[#5F636B]'
                        }`}
                      >
                        {lang === 'am' ? spec.metricValueAm : spec.metricValue}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold leading-snug">
                        {lang === 'am' ? spec.nameAm : spec.name}
                      </h3>
                      <p
                        className={`text-xs mt-1.5 leading-relaxed ${
                          isActive ? 'text-white/80' : 'text-[#555860]'
                        }`}
                      >
                        {lang === 'am' ? spec.summaryAm : spec.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Our Pan-African Portfolio (Filterable National Teams & Federations) */}
      <section className="py-16 sm:py-22 px-5 sm:px-8 bg-[#FAF8F4]">
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F1D24]">
                {t('Our Pan-African Portfolio', 'የፓን-አፍሪካ ተሞክሯችን')}
              </p>
              <h2
                className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111315] leading-[1.0]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(
                  'From National Teams to Grassroots Tournaments',
                  'ከብሔራዊ ቡድኖች እስከ የታዳጊዎች ውድድሮች',
                )}
              </h2>
              <p className="text-sm text-[#474A52]">
                {t(
                  'Wanaw outfits athletes with purpose-built, proudly African gear.',
                  'ዋናው አትሌቶችን በአፍሪካዊ ኩራት እና ለዓላማ በተሠራ ትጥቅ ያለብሳል።',
                )}
              </p>
            </div>

            <div className="inline-flex items-center rounded-xl bg-black/[0.05] p-1 text-xs font-semibold self-start lg:self-auto">
              {(
                [
                  { id: 'all', label: 'All Portfolio', labelAm: 'ሁሉም' },
                  {
                    id: 'national',
                    label: 'National Teams (4)',
                    labelAm: 'ብሔራዊ ቡድኖች (4)',
                  },
                  {
                    id: 'federations',
                    label: 'Federations (6)',
                    labelAm: 'ፌዴሬሽኖች (6)',
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPortfolioFilter(tab.id)}
                  className={`px-3 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    portfolioFilter === tab.id
                      ? 'bg-[#111315] text-white'
                      : 'text-[#555860] hover:text-[#111315]'
                  }`}
                >
                  {lang === 'am' ? tab.labelAm : tab.label}
                </button>
              ))}
            </div>
          </div>

          {(portfolioFilter === 'all' || portfolioFilter === 'national') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-[#111315]">
                  {t('National Teams Supplied', 'ትጥቅ ያቀረብንላቸው ብሔራዊ ቡድኖች')}
                </h3>
                <span
                  className="text-xs font-semibold text-[#8F1D24] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {t('04 Squads', '04 ቡድኖች')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {NATIONAL_TEAMS.map((nt) => (
                  <div
                    key={nt.team}
                    className="bg-white rounded-2xl border border-black/10 p-6 flex flex-col justify-between gap-6 border-t-4"
                    style={{ borderTopColor: nt.accent }}
                  >
                    <div className="space-y-2">
                      <span
                        className="text-xs font-bold text-[#5F636B] tabular-nums"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {nt.code}
                      </span>
                      <h4
                        className="text-2xl font-extrabold text-[#111315] leading-tight"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {lang === 'am' ? nt.teamAm : nt.team}
                      </h4>
                      <p className="text-xs text-[#555860] leading-relaxed">
                        {lang === 'am' ? nt.scopeAm : nt.scope}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTryOnKit(nt.kitIndex)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315] hover:text-[#8F1D24] transition-colors cursor-pointer self-start"
                    >
                      <Shirt className="w-3.5 h-3.5" />
                      <span>{t('Preview Kit Style', 'የማልያውን ቅርጽ ይመልከቱ')}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(portfolioFilter === 'all' || portfolioFilter === 'federations') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <h3 className="text-sm font-bold uppercase tracking-[0.1em] text-[#111315]">
                  {t('Federation Partnerships', 'የፌዴሬሽን አጋርነቶች')}
                </h3>
                <span
                  className="text-xs font-semibold text-[#8F1D24] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {t('06 Federations', '06 ፌዴሬሽኖች')}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {FEDERATIONS.map((fed) => (
                  <div
                    key={fed.name}
                    className="bg-[#F5F2EC] rounded-2xl border border-black/8 p-5 flex items-start gap-4"
                  >
                    <span
                      className="text-xs font-bold text-[#8F1D24] tabular-nums pt-0.5 shrink-0"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {fed.code}
                    </span>
                    <div>
                      <h4 className="text-base font-bold text-[#111315]">
                        {lang === 'am' ? fed.nameAm : fed.name}
                      </h4>
                      <p className="text-xs text-[#555860] mt-1">
                        {lang === 'am' ? fed.regionAm : fed.region}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 4: Global Shipping Partners (DHL & Ethiopian Airlines Cargo) */}
      <section className="py-14 px-5 sm:px-8 bg-[#EDE9E0] border-y border-black/10">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#FAF8F4] rounded-2xl border border-black/10 p-6 sm:p-7 flex items-center justify-between gap-5">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F1D24]">
                {t('International Retail Partner', 'ዓለም አቀፍ የችርቻሮ መላኪያ አጋር')}
              </p>
              <h3 className="text-xl font-bold text-[#111315]">
                {t('Free DHL International Shipping', 'ነፃ የDHL ዓለም አቀፍ መላኪያ')}
              </h3>
              <p className="text-xs text-[#555860]">
                {t(
                  'Door-to-door express dispatch across North America, Europe, and Australia.',
                  'በሰሜን አሜሪካ፣ በአውሮፓ እና በአውስትራሊያ በፍጥነት እቤትዎ ድረስ ይደርሳል።',
                )}
              </p>
            </div>
            <div className="px-4 py-3 rounded-xl bg-[#FFCC00] text-[#D40511] font-black tracking-tighter text-xl italic shrink-0 border border-black/10 flex items-center gap-1.5">
              <PackageCheck className="w-5 h-5 not-italic" />
              <span>DHL</span>
            </div>
          </div>

          <div className="bg-[#FAF8F4] rounded-2xl border border-black/10 p-6 sm:p-7 flex items-center justify-between gap-5">
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#14532D]">
                {t('Bulk Squad Air Freight', 'የቡድን ትዕዛዞች የአየር ጭነት')}
              </p>
              <h3 className="text-xl font-bold text-[#111315]">
                {t('Ethiopian Airlines Cargo', 'የኢትዮጵያ አየር መንገድ ካርጎ')}
              </h3>
              <p className="text-xs text-[#555860]">
                {t(
                  'Direct Bole International Cargo airlift for national teams and federation orders.',
                  'ለብሔራዊ ቡድኖች እና ለፌዴሬሽን ትዕዛዞች ከቦሌ ካርጎ ቀጥታ የአየር ትራንስፖርት።',
                )}
              </p>
            </div>
            <div className="px-4 py-3 rounded-xl bg-[#14532D] text-[#E2B95B] font-bold tracking-tight text-sm shrink-0 flex items-center gap-2">
              <Plane className="w-4 h-4" />
              <span>ET CARGO</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: READY TO SUIT UP? Closing CTA */}
      <section className="py-16 sm:py-22 px-5 sm:px-8 bg-[#111315] text-white">
        <div className="max-w-[1280px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E2B95B]">
              {t('Wanaw Sport Kits', 'ዋናው የስፖርት ኪቶች')}
            </p>
            <h2
              className="text-4xl sm:text-6xl font-extrabold tracking-tight uppercase leading-[0.96]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t('Ready to Suit Up?', 'ለጨዋታ ዝግጁ ነዎት?')}
            </h2>
            <p className="text-sm sm:text-base text-white/75">
              {t(
                'Custom kits. Professional quality. African pride.',
                'ብጁ ማልያ። ዓለም አቀፍ ጥራት። የአፍሪካ ኩራት።',
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('team-orders')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#8F1D24] hover:bg-[#A6242C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t('Order Custom Kits', 'ብጁ ማልያዎችን ይዘዙ')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 hover:border-white/55 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t('View Catalog', 'ካታሎግ ይመልከቱ')}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

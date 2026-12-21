import { ArrowRight, ArrowUpRight, Phone, Play, Shirt, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  WANAW_HOTLINE,
  WANAW_INTRO_POSTER,
  WANAW_INTRO_VIDEO,
  WANAW_KITS,
  WANAW_WEEKLY_DESIGN_POSTER,
  WANAW_WEEKLY_DESIGN_VIDEO,
  type WanawKitItem,
} from '../data/wanawKits';
import { AutoPlayVideo } from './AutoPlayVideo';
import type { PageRoute } from './Navbar';
import { WanawLogo } from './WanawLogo';

interface HomeSectionsProps {
  currency: 'USD' | 'ETB';
  onChangeCurrency: (next: 'USD' | 'ETB') => void;
  onTryOnKitAbove: (kitIndex: number) => void;
  onNavigate: (page: PageRoute) => void;
  onReplayIntro: () => void;
}

const CONTINENTAL_TEAMS = [
  {
    code: '01',
    team: 'Liberia National Team',
    teamAm: 'የላይቤሪያ ብሔራዊ ቡድን',
    role: 'Official Kit Provider',
    roleAm: 'ይፋዊ የማልያ አቅራቢ',
  },
  {
    code: '02',
    team: "Ethiopian Women's Team",
    teamAm: 'የኢትዮጵያ ሴቶች ብሔራዊ ቡድን',
    role: 'Lucy Squad',
    roleAm: 'ሉሲ ስኳድ',
  },
  {
    code: '03',
    team: 'Chad Federation',
    teamAm: 'የቻድ ፌዴሬሽን',
    role: 'Referee Kits',
    roleAm: 'የዳኞች ማልያ',
  },
  {
    code: '04',
    team: 'Burundi National Team',
    teamAm: 'የቡሩንዲ ብሔራዊ ቡድን',
    role: 'Official Kit Provider',
    roleAm: 'ይፋዊ የማልያ አቅራቢ',
  },
];

const PERFORMANCE_COLLECTIONS = [
  {
    code: '01',
    title: 'National Team Kits',
    titleAm: 'የብሔራዊ ቡድን ኪቶች',
    subtitle: 'Professional-grade jerseys for champions',
    subtitleAm: 'ለሻምፒዮናዎች የተሠሩ ፕሮፌሽናል ማልያዎች',
    specs: [
      { en: 'Body Mapping Technology', am: 'ቦዲ ማፒንግ ቴክኖሎጂ' },
      { en: 'Moisture-Wicking', am: 'ላብን የሚያደርቅ ጨርቅ' },
      { en: 'Climate-Smart Fabric', am: 'ለአየር ንብረት ተስማሚ ጨርቅ' },
    ],
    actionLabel: 'Explore Sport Kits',
    actionLabelAm: 'የስፖርት ኪቶችን ይመልከቱ',
    targetRoute: 'sport-kits' as PageRoute,
  },
  {
    code: '02',
    title: 'Activewear Collection',
    titleAm: 'የልምምድ እና አክቲቭዌር ስብስብ',
    subtitle: 'Odor-proof, impact-ready, born in Africa',
    subtitleAm: 'ጠረን የሚከላከል፣ ለጠንካራ ልምምድ ዝግጁ፣ በአፍሪካ የተወለደ',
    specs: [
      { en: 'ACF Odor-Proof Tech', am: 'ጠረን መከላከያ ACF ቴክኖሎጂ' },
      { en: 'StretchFit Framework', am: 'ስትሬችፊት (StretchFit) ቅርጽ' },
      { en: 'Premium Comfort', am: 'የላቀ ምቾት' },
    ],
    actionLabel: 'View Activewear',
    actionLabelAm: 'አክቲቭዌርን ይመልከቱ',
    targetRoute: 'catalog' as PageRoute,
  },
  {
    code: '03',
    title: 'Ambassador Program',
    titleAm: 'የአምባሳደሮች ፕሮግራም',
    subtitle: 'Led by legends, built for champions',
    subtitleAm: 'በታዋቂ ተጫዋቾች የሚመራ፣ ለአሸናፊዎች የተገነባ',
    specs: [
      { en: 'Professional Athletes', am: 'ፕሮፌሽናል አትሌቶች' },
      { en: 'Cultural Leaders', am: 'የባህል መሪዎች' },
      { en: 'Performance Driven', am: 'ለውጤት የተተኮረ' },
    ],
    actionLabel: 'Meet Our Ambassadors',
    actionLabelAm: 'አምባሳደሮቻችንን ይተዋወቁ',
    targetRoute: 'ambassadors' as PageRoute,
  },
];

export function HomeSections({
  currency,
  onChangeCurrency,
  onTryOnKitAbove,
  onNavigate,
  onReplayIntro,
}: HomeSectionsProps) {
  const { lang, t } = useLanguage();

  const featuredKits: { item: WanawKitItem; index: number }[] = [
    { item: WANAW_KITS[0], index: 0 },
    { item: WANAW_KITS[1], index: 1 },
    { item: WANAW_KITS[2], index: 2 },
  ];

  return (
    <div id="home-details" className="bg-[#F5F2EC] text-[#111315]">
      {/* Band 1: AFRICA MOVES — Brand Statement */}
      <section className="border-t border-black/10 bg-[#FAF8F4] py-16 sm:py-22 px-5 sm:px-8">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <WanawLogo variant="light" className="h-9 w-auto" />
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F1D24]">
                {t('ዋናው የስፖርት አልባሳት · Built in Africa', 'ዋናው የስፖርት አልባሳት · በአፍሪካ የተሠራ')}
              </span>
            </div>
            <h2
              className="text-5xl sm:text-7xl font-extrabold tracking-tight text-[#111315] leading-[0.94] uppercase"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t('Africa Moves.', 'አፍሪካ ትገሰግሳለች።')}
              <span className="block text-[#8F1D24] mt-1">
                {t('Wanaw Moves With It.', 'ዋናውም ከጎኗ ነው።')}
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <p className="text-[15.5px] text-[#3F434A] leading-relaxed">
              {t(
                'From the fields of Addis to stadiums across the continent, Wanaw Sportswear delivers high-performance gear made for greatness—built in Africa, designed to move the world.',
                'ከአዲስ አበባ ሜዳዎች እስከ አህጉሪቱ ስታዲየሞች ዋናው ስፖርትዌር የላቀ ብቃት ያላቸውን የስፖርት ትጥቆች ያቀርባል—በአፍሪካ ጠቢባን የተሠራ፣ ለዓለም መድረክ የበቃ።',
              )}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('sport-kits')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#111315] hover:bg-[#25282E] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t('Explore Our Work', 'ሥራዎቻችንን ይመልከቱ')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('team-orders')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-black/15 bg-white hover:border-black/35 text-[#111315] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#8F1D24]" />
                <span>{t('Custom Sublimation Studio', 'ብጁ የሰብሊሜሽን ስቱዲዮ')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Trusted Across the Continent — National Teams & Federations */}
      <section className="py-16 sm:py-20 px-5 sm:px-8 border-t border-black/8 bg-[#EDE9E0]">
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F1D24]">
                {t('Trusted Across the Continent', 'በመላው አፍሪካ የታመነ')}
              </p>
              <h2
                className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111315] mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(
                  'Used by National Teams. Chosen by Champions.',
                  'ብሔራዊ ቡድኖች የሚተማመኑበት። ሻምፒዮኖች የሚመርጡት።',
                )}
              </h2>
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#555860]">
              {t('Built to Deliver · African Excellence', 'ቃሉን የሚያከብር ጥራት · የአፍሪካ ልህቀት')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CONTINENTAL_TEAMS.map((entry) => (
              <div
                key={entry.team}
                className="bg-[#FAF8F4] rounded-2xl border border-black/10 p-6 flex flex-col justify-between gap-6"
              >
                <span
                  className="text-xs font-bold text-[#8F1D24] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {entry.code}
                </span>
                <div>
                  <h3
                    className="text-2xl font-extrabold text-[#111315] leading-tight"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {lang === 'am' ? entry.teamAm : entry.team}
                  </h3>
                  <p className="text-xs font-medium text-[#555860] mt-1.5">
                    {lang === 'am' ? entry.roleAm : entry.role}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.1em] text-[#474A52]">
            <span>{t('Champions of Africa', 'የአፍሪካ ሻምፒዮኖች')}</span>
            <span>{t('Champions of Tomorrow', 'የነገ ሻምፒዮኖች')}</span>
            <span>{t('Built for Performance', 'ለከፍተኛ ብቃት የተሠራ')}</span>
            <span>{t('African Excellence', 'የአፍሪካ ልህቀት')}</span>
          </div>
        </div>
      </section>

      {/* Band 3: Athletes in Action — Matchday Video & Selam Zeray Endorsement */}
      <section className="bg-[#111315] text-white py-16 sm:py-22 px-5 sm:px-8">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E2B95B]">
              {t('Athletes in Action · Coach Endorsement', 'አትሌቶች በተግባር · የአሰልጣኝ ምስክርነት')}
            </p>
            <blockquote
              className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.08] text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              &ldquo;
              {t(
                'Wanaw understands the demands of performance and delivers beyond them.',
                'ዋናው የሜዳውን ፈተና ጠንቅቆ ያውቃል፤ ከሚጠበቀውም በላይ ይሠራል።',
              )}
              &rdquo;
            </blockquote>
            <div className="pt-2 border-t border-white/15">
              <p className="text-sm font-bold text-white">
                {t('Selam Zeray', 'ሰላም ዘራይ')}
              </p>
              <p className="text-xs text-white/70 mt-0.5">
                {t(
                  "Liberian Women's National Team Coach",
                  'የላይቤሪያ ሴቶች ብሔራዊ ቡድን ዋና አሰልጣኝ',
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#8F1D24] hover:bg-[#A6242C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t('Watch Match Film', 'የጨዋታ ፊልም ይመልከቱ')}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('team-orders')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/20 hover:border-white/45 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t('Equip Your Squad', 'ቡድንዎን ያልብሱ')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
              <div className="sm:col-span-8 relative rounded-2xl overflow-hidden border border-white/15 bg-black aspect-video sm:aspect-auto sm:min-h-[340px] shadow-2xl">
                <AutoPlayVideo
                  src={WANAW_INTRO_VIDEO}
                  poster={WANAW_INTRO_POSTER}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(17,19,21,0.75) 0%, transparent 45%)',
                  }}
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <WanawLogo variant="dark" className="h-6 w-auto" />
                    <span className="text-xs font-medium text-white/90">
                      {t('Athletes in Action', 'አትሌቶች በተግባር')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onReplayIntro}
                    className="px-3 py-1.5 rounded-lg bg-[#111315]/85 hover:bg-[#111315] text-[11px] font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    {t('Fullscreen ▶', 'ሙሉ ስክሪን ▶')}
                  </button>
                </div>
              </div>

              <div className="sm:col-span-4 relative rounded-2xl overflow-hidden border border-white/15 bg-black aspect-[9/16] sm:aspect-auto min-h-[340px] shadow-2xl">
                <AutoPlayVideo
                  src={WANAW_WEEKLY_DESIGN_VIDEO}
                  poster={WANAW_WEEKLY_DESIGN_POSTER}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(17,19,21,0.82) 0%, transparent 42%)',
                  }}
                />
                <div className="absolute bottom-3.5 left-3.5 right-3.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#E2B95B]">
                    {t('Weekly Drop · 7 Designs', 'የሳምንቱ ምርጥ 7 ዲዛይኖች')}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog')}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-[#E2B95B] cursor-pointer"
                  >
                    <span>{t('Shop All Designs', 'ሁሉንም ይመልከቱ')}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Made of Africa. Made to Perform. — Collections & Fabric Science */}
      <section className="py-16 sm:py-22 px-5 sm:px-8 bg-[#FAF8F4] border-b border-black/8">
        <div className="max-w-[1280px] mx-auto space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F1D24]">
                {t(
                  'Made of Africa. Made to Perform.',
                  'የአፍሪካ ኩራት። ለሜዳ ድል የተሠራ።',
                )}
              </p>
              <h2
                className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111315] leading-[1.0]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(
                  "Our kits don't just look good. They move better, breathe smarter, and last longer.",
                  'ማልያዎቻችን መልካቸው ብቻ ሳይሆን ምቾታቸው፣ አየር ማስተላለፋቸውና ጥንካሬያቸው ልዩ ነው።',
                )}
              </h2>
            </div>
            <p
              className="text-lg sm:text-xl font-bold italic text-[#8F1D24] shrink-0"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              &ldquo;
              {t(
                "Performance isn't built. It's born in the culture.",
                'ድልና ብቃት ከመሬታችንና ከባህላችን የመነጨ ነው።',
              )}
              &rdquo;
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PERFORMANCE_COLLECTIONS.map((col) => (
              <div
                key={col.title}
                className="bg-[#F5F2EC] rounded-2xl border border-black/10 p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <span
                    className="text-xs font-bold text-[#8F1D24] tabular-nums"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {col.code}
                  </span>
                  <div>
                    <h3
                      className="text-2xl font-extrabold text-[#111315]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {lang === 'am' ? col.titleAm : col.title}
                    </h3>
                    <p className="text-xs text-[#555860] mt-1">
                      {lang === 'am' ? col.subtitleAm : col.subtitle}
                    </p>
                  </div>
                  <ul className="space-y-2 pt-3 border-t border-black/10">
                    {col.specs.map((spec) => (
                      <li
                        key={spec.en}
                        className="text-xs font-semibold text-[#111315] flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8F1D24] shrink-0" />
                        <span>{lang === 'am' ? spec.am : spec.en}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(col.targetRoute)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315] hover:text-[#8F1D24] transition-colors cursor-pointer self-start"
                >
                  <span>{lang === 'am' ? col.actionLabelAm : col.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Interactive Featured Kits Linked to Spatial Studio */}
          <div className="pt-8 border-t border-black/10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3
                className="text-2xl sm:text-3xl font-extrabold text-[#111315]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(
                  'Try On Signature Kits in the Spatial Studio',
                  'ዋና ዋና ማልያዎችን በ3D ስቱዲዮ ይሞክሩ',
                )}
              </h3>

              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl bg-black/[0.05] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => onChangeCurrency('USD')}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      currency === 'USD'
                        ? 'bg-white text-[#111315] shadow-xs'
                        : 'text-[#555860] hover:text-[#111315]'
                    }`}
                  >
                    USD
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeCurrency('ETB')}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      currency === 'ETB'
                        ? 'bg-white text-[#111315] shadow-xs'
                        : 'text-[#555860] hover:text-[#111315]'
                    }`}
                  >
                    ETB
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#111315] hover:text-[#8F1D24] cursor-pointer whitespace-nowrap"
                >
                  <span>{t('All Kits', 'ሁሉም ኪቶች')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredKits.map(({ item, index }) => {
                const priceLabel =
                  currency === 'ETB'
                    ? `ETB ${item.priceEtb.toLocaleString('en-US')}`
                    : `$${item.priceUsd}`;

                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl border border-black/10 overflow-hidden flex flex-col justify-between group"
                  >
                    <div className="relative aspect-square bg-[#141619] overflow-hidden">
                      <img
                        src={item.image}
                        alt={lang === 'am' ? item.nameAm : item.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8F1D24]">
                              {lang === 'am' ? item.categoryAm : item.category}
                            </p>
                            <h4 className="text-lg font-bold text-[#111315] mt-0.5">
                              {lang === 'am' ? item.nameAm : item.name}
                            </h4>
                          </div>
                          <span
                            className="text-base font-bold tabular-nums text-[#111315] shrink-0"
                            style={{ fontFamily: 'var(--font-mono)' }}
                          >
                            {priceLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[#555860] mt-2 leading-relaxed">
                          {lang === 'am' ? item.fabricAm : item.fabric} ·{' '}
                          {lang === 'am' ? item.fitRangeAm : item.fitRange}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onTryOnKitAbove(index)}
                        className="w-full py-2.5 px-3 rounded-xl bg-[#111315] hover:bg-[#8F1D24] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Shirt className="w-3.5 h-3.5" />
                        <span>{t('Try On in Studio Above', 'ከላይ በ3D ስቱዲዮ ይሞክሩ')}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Band 5: Worldwide Delivery — ET Cargo + DHL Metrics */}
      <section className="py-16 sm:py-20 px-5 sm:px-8 bg-[#F5F2EC]">
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F1D24]">
                {t('Worldwide Delivery', 'ዓለም አቀፍ መላኪያ')}
              </p>
              <h2
                className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111315] mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(
                  'Seamless & Swift. Powered by ET Cargo + DHL',
                  'ያለ እንግልት፣ በፍጥነት። በኢትዮጵያ አየር መንገድ ካርጎ እና DHL።',
                )}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4 self-start md:self-auto">
              <a
                href={`tel:${WANAW_HOTLINE.shortCode}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8F1D24] hover:underline tabular-nums whitespace-nowrap"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{t('Order Hotline: 8289', 'ለማዘዝ፡ 8289')}</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315] hover:text-[#8F1D24] cursor-pointer whitespace-nowrap"
              >
                <span>
                  {t(
                    'Addis Ababa & Global Shipping Desk',
                    'የአዲስ አበባ እና ዓለም አቀፍ መላኪያ ቢሮ',
                  )}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#FAF8F4] rounded-2xl border border-black/10 p-7 space-y-2">
              <p
                className="text-4xl sm:text-5xl font-extrabold tabular-nums text-[#111315]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t('20+ Countries', 'ከ20+ በላይ ሀገራት')}
              </p>
              <p className="text-xs font-medium text-[#555860]">
                {t(
                  'Across Africa, North America, Europe, and Australia',
                  'በአፍሪካ፣ በሰሜን አሜሪካ፣ በአውሮፓ እና በአውስትራሊያ',
                )}
              </p>
            </div>

            <div className="bg-[#FAF8F4] rounded-2xl border border-black/10 p-7 space-y-2">
              <p
                className="text-4xl sm:text-5xl font-extrabold tabular-nums text-[#8F1D24]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t('25,000+ Kits', '25,000+ ማልያዎች')}
              </p>
              <p className="text-xs font-medium text-[#555860]">
                {t(
                  'Monthly capacity. 100% African Made.',
                  'ወርሃዊ የማምረት አቅም። 100% በአፍሪካ የተሠራ።',
                )}
              </p>
            </div>

            <div className="bg-[#FAF8F4] rounded-2xl border border-black/10 p-7 space-y-2">
              <p
                className="text-4xl sm:text-5xl font-extrabold text-[#111315]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t('Free DHL Shipping', 'ነፃ የDHL መላኪያ')}
              </p>
              <p className="text-xs font-medium text-[#555860]">
                {t(
                  'On all international retail orders',
                  'ለሁሉም ዓለም አቀፍ የችርቻሮ ትዕዛዞች',
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 6: LET'S MOVE AFRICA FORWARD — Closing Call to Action */}
      <section className="py-16 sm:py-20 px-5 sm:px-8 bg-[#111315] text-white border-t border-white/10">
        <div className="max-w-[1280px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E2B95B]">
              {t(
                'Wanaw Sportswear · ዋናው የስፖርት አልባሳት',
                'ዋናው የስፖርት አልባሳት · በአፍሪካ የተሠራ',
              )}
            </p>
            <h2
              className="text-4xl sm:text-6xl font-extrabold tracking-tight uppercase leading-[0.96]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t("Let's Move Africa Forward", 'አፍሪካን ወደፊት እንውሰድ')}
            </h2>
            <p className="text-sm sm:text-base text-white/75">
              {t(
                "Built to Deliver. Made of Africa. Let's keep it moving.",
                'ቃሉን የሚያከብር ጥራት። የአፍሪካ ኩራት። ጉዟችን ይቀጥላል።',
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('team-orders')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#8F1D24] hover:bg-[#A6242C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t('Join the Movement', 'ከእኛ ጋር ይሰለፉ')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 hover:border-white/55 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{t('Watch Our Story', 'ታሪካችንን ይመልከቱ')}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

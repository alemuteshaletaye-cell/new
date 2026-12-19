import { useLanguage } from '../context/LanguageContext';
import type { PageRoute } from '../components/Navbar';
import { WanawLogo } from '../components/WanawLogo';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const CORE_VALUES = [
  {
    title: 'Passion & Performance',
    titleAm: 'ፍቅር እና ብቃት',
    desc: 'Every stitch and ventilation panel is engineered for match-day endurance from local pitches to professional stadiums.',
    descAm:
      'እያንዳንዱ ስፌት እና አየር አስተላላፊ ክፍል ከሰፈር ሜዳዎች እስከ ፕሮፌሽናል ስታዲየሞች ድረስ ለጨዋታ ቀን ጥንካሬ የተሠራ ነው።',
  },
  {
    title: 'Local Craft & Quality',
    titleAm: 'የአገር ውስጥ ጥበብ እና ጥራት',
    desc: 'Produced by Habte Garment & Printing PLC in Addis Ababa using locally sourced materials where possible and strict quality control.',
    descAm:
      'በሀብቴ ጋርመንት እና ህትመት ኃ.የተ.የግ.ማ በአዲስ አበባ የአገር ውስጥ ጥሬ ዕቃዎችን እና ጥብቅ የጥራት ቁጥጥርን በመጠቀም የሚመረት።',
  },
  {
    title: 'Innovation & Body-Mapping',
    titleAm: 'ፈጠራ እና ቦዲ ማፒንግ',
    desc: 'Climate-smart, moisture-wicking fabrics mapped to high-heat athlete zones for dry comfort at altitude.',
    descAm:
      'በከፍታ ቦታዎች ላይ ደረቅ ምቾት እንዲኖር ከፍተኛ ሙቀት ባለባቸው የሰውነት ክፍሎች ላይ የተገጠሙ ላብ አድራቂ ጨርቆች።',
  },
  {
    title: 'Affordability & Access',
    titleAm: 'ተመጣጣኝ ዋጋ እና ተደራሽነት',
    desc: 'Direct-from-factory pricing so grassroots academies, schools, and regional fan associations wear pro-grade kits.',
    descAm:
      'ቀጥታ የፋብሪካ ዋጋ በመሆኑ የታዳጊ አካዳሚዎች፣ ትምህርት ቤቶች እና የክልል የደጋፊ ማህበራት የፕሮፌሽናል ማልያ እንዲለብሱ ያስችላል።',
  },
  {
    title: 'Sustainability & Employment',
    titleAm: 'ዘላቂነት እና የሥራ ዕድል',
    desc: 'Creating skilled textile and digital printing jobs in Ethiopia while reducing import turnaround waste.',
    descAm:
      'በኢትዮጵያ የሰለጠኑ የጨርቃጨርቅ እና የዲጂታል ህትመት የሥራ ዕድሎችን እየፈጠርን ከውጭ የሚመጣውን ብክነት እንቀንሳለን።',
  },
  {
    title: 'Diversity & Inclusion',
    titleAm: 'ብዝሃነት እና አካታችነት',
    desc: 'Dedicated patterns and sizing tailored for men, women, and youth athletes across multiple sports.',
    descAm:
      'በተለያዩ ስፖርቶች ውስጥ ለወንዶች፣ ለሴቶች እና ለወጣቶች የተመጠነ ልዩ ቅርጽ እና መጠን።',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { lang, t } = useLanguage();

  return (
    <div className="pt-24 pb-20 px-5 sm:px-8 max-w-[1280px] mx-auto space-y-16">
      {/* Hero Story Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pt-4">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <WanawLogo variant="light" className="h-12 w-auto" />
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F1D24]">
              {t(
                'ዋናው የስፖርት አልባሳት · Habte Garment & Printing PLC',
                'ዋናው የስፖርት አልባሳት · ሀብቴ ጋርመንት እና ህትመት ኃ.የተ.የግ.ማ',
              )}
            </p>
            <h1
              className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#111315] leading-[0.98]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t(
                'Built in Africa, Designed to Move the World',
                'በአፍሪካ ጠቢባን የተሠራ፣ ለዓለም መድረክ የበቃ',
              )}
            </h1>
            <p className="text-base text-[#474A52] leading-relaxed max-w-2xl">
              {lang === 'am' ? (
                <>
                  በ1996 ዓ.ም (2004) በስራ ፈጣሪው ሀብተስላሴ ገብረክርስቶስ የተመሠረተው{' '}
                  <strong>ዋናው ስፖርት</strong> የኢትዮጵያ ቀዳሚ የብጁ ስፖርት አልባሳት
                  ብራንድ ነው። በአዲስ አበባ ቦሌ / ገርጂ ከሚገኘው ፋብሪካችን ለብሔራዊ
                  አትሌቶች፣ እንደ ሀዲያ ሆሳዕና ኤፍሲ ላሉ ክለቦች፣ ለትምህርት ቤቶች እና
                  ለሯጮች ዓለም አቀፍ ደረጃውን የጠበቀ የስፖርት አልባሳት እናቀርባለን።
                </>
              ) : (
                <>
                  Founded in 2004 by entrepreneur Habtesilasse Gebrekristos,{' '}
                  <strong>Wanaw Sport</strong> is Ethiopia&apos;s flagship custom
                  sportswear brand. From our Addis Ababa production lines in Bole
                  Sub-city / Gerji, we equip national athletes, football clubs like
                  Hadiya Hossana FC, schools, and everyday runners with world-class
                  athletic apparel.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-5 py-3 rounded-xl bg-[#111315] hover:bg-[#25282E] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {t('Open Spatial Try-On Studio', 'የ3D ስቱዲዮውን ክፈት')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('team-orders')}
              className="px-5 py-3 rounded-xl border border-black/15 bg-white hover:border-black/35 text-[#111315] text-xs font-semibold cursor-pointer transition-colors"
            >
              {t('Start a Custom Team Order', 'ብጁ የቡድን ትዕዛዝ ጀምር')}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-black/10 bg-[#ECE8E1] min-h-[300px]">
          <img
            src="./src/assets/images/wanaw_showroom_backdrop_1797578861651.jpg"
            alt={t(
              'Wanaw Sport stadium gallery and sportswear showcase',
              'የዋናው ስፖርት የስታዲየም ማሳያ እና የአልባሳት ማዕከል',
            )}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Key Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-8 border-y border-black/10">
        <div>
          <p
            className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#111315]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t('2004', '1996 ዓ.ም')}
          </p>
          <p className="text-xs text-[#555860] mt-1">
            {t(
              'Parent Company Founded in Addis Ababa',
              'እናት ኩባንያ በአዲስ አበባ የተመሠረተበት',
            )}
          </p>
        </div>
        <div>
          <p
            className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#111315]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t('25,000+', '25,000+')}
          </p>
          <p className="text-xs text-[#555860] mt-1">
            {t(
              'Custom Kits Produced Monthly In-House',
              'በወር በፋብሪካ ውስጥ የሚመረቱ ማልያዎች',
            )}
          </p>
        </div>
        <div>
          <p
            className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#111315]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t('4 Continents', '4 አህጉራት')}
          </p>
          <p className="text-xs text-[#555860] mt-1">
            {t(
              'Africa, Europe, North America & Australia',
              'አፍሪካ፣ አውሮፓ፣ ሰሜን አሜሪካ እና አውስትራሊያ',
            )}
          </p>
        </div>
        <div>
          <p
            className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#111315]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t('7–12 Days', '7–12 ቀናት')}
          </p>
          <p className="text-xs text-[#555860] mt-1">
            {t(
              'Addis Ababa Sublimation Turnaround',
              'በአዲስ አበባ የሰብሊሜሽን ማምረቻ ጊዜ',
            )}
          </p>
        </div>
      </section>

      {/* Core Values Grid */}
      <section className="space-y-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F1D24]">
            {t('Brand Principles', 'የብራንድ መርሆቻችን')}
          </p>
          <h2
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111315] mt-2"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t('Craftsmanship Built on Core Pillars', 'በዋና መርሆች ላይ የተገነባ ጥበብ')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CORE_VALUES.map((val, idx) => (
            <div
              key={val.title}
              className="bg-[#FAF8F4] rounded-2xl border border-black/8 p-6 space-y-2"
            >
              <p
                className="text-xs font-semibold text-[#8F1D24] tabular-nums"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                0{idx + 1}
              </p>
              <h3 className="text-lg font-semibold text-[#111315]">
                {lang === 'am' ? val.titleAm : val.title}
              </h3>
              <p className="text-sm text-[#555860] leading-relaxed">
                {lang === 'am' ? val.descAm : val.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

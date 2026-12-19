import { CatalogSection } from '../components/CatalogSection';
import { useLanguage } from '../context/LanguageContext';
import type { KitSize, WanawKitItem } from '../data/wanawKits';

interface CatalogPageProps {
  currency: 'USD' | 'ETB';
  onChangeCurrency: (next: 'USD' | 'ETB') => void;
  onTryOnKit: (kitIndex: number) => void;
  onQuickAddKit: (kit: WanawKitItem, size: KitSize, colorIdx: number) => void;
  onGoToTeamOrders: () => void;
}

const MULTI_SPORT_LINES = [
  {
    sport: 'Football Kits',
    sportAm: 'የእግር ኳስ ኪቶች',
    details:
      'V-neck or O-neck jerseys, short or full sleeves, matching shorts & compression socks.',
    detailsAm:
      'V-አንገት ወይም O-አንገት ማልያዎች፣ አጭር ወይም ሙሉ እጅጌ፣ ተዛማጅ ቁምጣዎች እና የስፖርት ካልሲዎች።',
  },
  {
    sport: 'Basketball & Volleyball',
    sportAm: 'ቅርጫት ኳስ እና መረብ ኳስ',
    details:
      'Sleeveless & contoured moisture-wicking singlets, court shorts & numbered team bibs.',
    detailsAm:
      'እጅጌ የሌላቸውና ላብን የሚያደርቁ ሲንግሌቶች፣ የሜዳ ቁምጣዎች እና ቁጥር ያላቸው የልምምድ ልብሶች።',
  },
  {
    sport: 'Track & Training',
    sportAm: 'አትሌቲክስ እና ልምምድ',
    details:
      'Quarter-zip layers, brushed tricot tracksuits, gym compression tops & training packs.',
    detailsAm:
      'ኳርተር-ዚፕ ቲሸርቶች፣ ሞቅ የሚያደርጉ ቱታዎች፣ የጂም ልብሶች እና የልምምድ ስብስቦች።',
  },
  {
    sport: 'Accessories & Fanwear',
    sportAm: 'ተጨማሪ እቃዎች እና የደጋፊ ልብሶች',
    details:
      'Supporter polos, club hoodies, training bibs, kit bags, caps & athletic socks.',
    detailsAm:
      'የደጋፊ ፖሎዎች፣ የክለብ ሁዲዎች፣ የልምምድ ቢብስ፣ የኪት ቦርሳዎች፣ ኮፍያዎች እና የስፖርት ካልሲዎች።',
  },
];

export function CatalogPage({
  currency,
  onChangeCurrency,
  onTryOnKit,
  onQuickAddKit,
  onGoToTeamOrders,
}: CatalogPageProps) {
  const { lang, t } = useLanguage();

  return (
    <div className="pt-14 pb-16">
      <CatalogSection
        currency={currency}
        onChangeCurrency={onChangeCurrency}
        onTryOnKit={onTryOnKit}
        onQuickAddKit={onQuickAddKit}
        onJumpToTeamOrder={onGoToTeamOrders}
      />

      {/* Multi-Sport & Accessories Overview */}
      <section className="px-5 sm:px-8 max-w-[1280px] mx-auto pt-6 pb-8">
        <div className="border-t border-black/10 pt-12">
          <div className="max-w-xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F1D24]">
              {t('Complete Athletic Lines', 'የተሟሉ የስፖርት ምድቦች')}
            </p>
            <h2
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111315] mt-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t(
                "Men's, Women's & Youth Equipment Across Every Sport",
                'ለወንዶች፣ ለሴቶች እና ለወጣቶች በሁሉም የስፖርት ዓይነቶች የተዘጋጁ ትጥቆች',
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {MULTI_SPORT_LINES.map((line) => (
              <div
                key={line.sport}
                className="bg-[#FAF8F4] rounded-2xl border border-black/8 p-5 space-y-2"
              >
                <h3 className="text-base font-semibold text-[#111315]">
                  {lang === 'am' ? line.sportAm : line.sport}
                </h3>
                <p className="text-xs text-[#555860] leading-relaxed">
                  {lang === 'am' ? line.detailsAm : line.details}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

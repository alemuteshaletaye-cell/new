import { useLanguage } from '../context/LanguageContext';
import { TeamOrderSection } from '../components/TeamOrderSection';

interface TeamOrdersPageProps {
  currency: 'USD' | 'ETB';
  onChangeCurrency: (next: 'USD' | 'ETB') => void;
}

export function TeamOrdersPage({
  currency,
  onChangeCurrency,
}: TeamOrdersPageProps) {
  const { t } = useLanguage();

  return (
    <div className="pt-16">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 pb-2 flex items-center justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#555860]">
          {t(
            'Direct Factory Manufacturing · Bole / Gerji Facility',
            'ቀጥታ የፋብሪካ ምርት · ቦሌ / ገርጂ ማምረቻ',
          )}
        </p>
        <div className="inline-flex items-center rounded-xl bg-black/[0.05] p-1 text-xs font-semibold shrink-0">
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
      </div>

      <TeamOrderSection currency={currency} />
    </div>
  );
}

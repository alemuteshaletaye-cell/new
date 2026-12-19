import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { PageRoute } from './Navbar';
import { WanawLogo } from './WanawLogo';

interface SiteFooterProps {
  onNavigate: (page: PageRoute) => void;
}

export function SiteFooter({ onNavigate }: SiteFooterProps) {
  const { lang, setLang, t } = useLanguage();

  return (
    <footer className="border-t border-black/10 bg-[#EDE9E0]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <WanawLogo variant="light" className="h-9 w-auto" />
            <span className="text-xs font-semibold text-[#555860]">
              ዋናው የስፖርት አልባሳት
            </span>
          </div>
          <p className="text-xs text-[#555860]">
            {t(
              'Built in Africa, Designed to Move the World · Habte Garment & Printing PLC (Est. 2004)',
              'በአፍሪካ ጠቢባን የተሠራ፣ ለዓለም መድረክ የበቃ · ሀብቴ ጋርመንት እና ህትመት ኃ.የተ.የግ.ማ (ከ1996 ዓ.ም ጀምሮ)',
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#474A52]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[#111315] transition-colors cursor-pointer"
          >
            {t('Home (Try-On)', 'ዋና ገጽ (3D ሙከራ)')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('sport-kits')}
            className="hover:text-[#111315] transition-colors cursor-pointer"
          >
            {t('Sport Kits', 'የስፖርት ኪቶች')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ambassadors')}
            className="hover:text-[#111315] transition-colors cursor-pointer"
          >
            {t('Ambassadors', 'አምባሳደሮች')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="hover:text-[#111315] transition-colors cursor-pointer"
          >
            {t('Catalog', 'ካታሎግ')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('team-orders')}
            className="hover:text-[#111315] transition-colors cursor-pointer"
          >
            {t('Team Orders', 'የቡድን ትዕዛዞች')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="hover:text-[#111315] transition-colors cursor-pointer"
          >
            {t('About', 'ስለ እኛ')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hover:text-[#111315] transition-colors cursor-pointer"
          >
            {t('Contact', 'አግኙን')}
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
            className="px-2.5 py-1 rounded-md border border-black/15 bg-white/75 hover:bg-white text-[#111315] font-semibold cursor-pointer"
          >
            {lang === 'en' ? 'አማርኛ' : 'English'}
          </button>

          <a
            href="https://wanawsport.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[#111315] font-semibold hover:underline underline-offset-4"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>wanawsport.com</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

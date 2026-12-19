import { useState } from 'react';
import { Menu, Play, ShoppingBag, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { WanawLogo } from './WanawLogo';

export type PageRoute =
  | 'home'
  | 'sport-kits'
  | 'ambassadors'
  | 'catalog'
  | 'team-orders'
  | 'about'
  | 'contact';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  bagCount: number;
  onOpenBag: () => void;
  onReplayIntro: () => void;
}

const NAV_ITEMS: { id: PageRoute; en: string; am: string }[] = [
  { id: 'home', en: 'Home', am: 'ዋና ገጽ' },
  { id: 'sport-kits', en: 'Sport Kits', am: 'የስፖርት ኪቶች' },
  { id: 'ambassadors', en: 'Ambassadors', am: 'አምባሳደሮች' },
  { id: 'catalog', en: 'Catalog', am: 'ካታሎግ' },
  { id: 'team-orders', en: 'Team Orders', am: 'የቡድን ትዕዛዞች' },
  { id: 'about', en: 'About', am: 'ስለ እኛ' },
  { id: 'contact', en: 'Contact', am: 'አግኙን' },
];

export function Navbar({
  currentPage,
  onNavigate,
  bagCount,
  onOpenBag,
  onReplayIntro,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const handleNav = (page: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(page);
  };

  return (
    <header
      data-site-nav="true"
      className="fixed top-0 inset-x-0 z-40 h-16 bg-[#F5F2EC]/95 backdrop-blur-sm border-b border-black/8"
    >
      <div className="max-w-[1320px] h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Official Wanaw Logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex items-center gap-2 text-[#111315] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111315]"
        >
          <WanawLogo variant="light" className="h-9 w-auto" />
          <span
            className="text-sm font-bold tracking-[0.12em] text-[#8F1D24] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t('SPORT', 'ስፖርት')}
          </span>
        </button>

        {/* Zone 2: Single-line Page Links (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-5 text-[13px] font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#111315] font-semibold'
                    : 'text-[#555860] hover:text-[#111315]'
                }`}
              >
                <span>{lang === 'am' ? item.am : item.en}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#8F1D24] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Compact md-to-xl tablet nav */}
        <nav
          aria-label="Tablet Navigation"
          className="hidden md:flex xl:hidden items-center gap-3.5 text-[12px] font-medium overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#111315] font-semibold'
                    : 'text-[#555860] hover:text-[#111315]'
                }`}
              >
                <span>{lang === 'am' ? item.am : item.en}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#8F1D24] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher + Match Film + Kit Bag + Mobile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Bilingual EN / አማ Toggle */}
          <div
            role="group"
            aria-label={t('Language selector', 'የቋንቋ መምረጫ')}
            className="inline-flex items-center rounded-lg bg-black/[0.06] p-0.5 text-[11px] font-medium shrink-0"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-white text-[#111315] shadow-xs'
                  : 'text-[#555860] hover:text-[#111315]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('am')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                lang === 'am'
                  ? 'bg-[#8F1D24] text-white shadow-xs'
                  : 'text-[#555860] hover:text-[#111315]'
              }`}
            >
              አማ
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onReplayIntro();
            }}
            aria-label={t('Replay matchday intro video', 'የጨዋታ ፊልሙን እንደገና ይመልከቱ')}
            title={t('Watch Matchday Film', 'የጨዋታ ፊልም ይመልከቱ')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-black/12 bg-white/75 hover:bg-white text-[#111315] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[#8F1D24]" />
            <span>{t('Match Film', 'የጨዋታ ፊልም')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-[#111315] hover:bg-[#25282E] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">{t('Kit Bag', 'የኪት ቦርሳ')}</span>
            {bagCount > 0 && (
              <span
                className="tabular-nums text-[#E2B95B]"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                · {bagCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen
                ? t('Close navigation menu', 'ዝርዝር ዝጋ')
                : t('Open navigation menu', 'ዝርዝር ክፈት')
            }
            className="md:hidden w-9 h-9 rounded-lg border border-black/12 grid place-items-center text-[#111315] bg-white/70 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Page Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-[#FAF8F4] border-b border-black/10 px-5 py-3 flex flex-col gap-1 shadow-lg"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#111315] text-white'
                    : 'text-[#374151] hover:bg-black/5'
                }`}
              >
                {lang === 'am' ? item.am : item.en}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onReplayIntro();
            }}
            className="mt-1 w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#8F1D24] bg-[#8F1D24]/8 hover:bg-[#8F1D24]/14 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{t('Watch Match Film', 'የጨዋታ ፊልም ይመልከቱ')}</span>
          </button>
        </nav>
      )}
    </header>
  );
}

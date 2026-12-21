import { useState } from 'react';
import { Check, Eye, Phone, Plus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  CUSTOM_CLUB_KIT_IMAGE,
  KIT_SIZES,
  WANAW_HOTLINE,
  WANAW_KITS,
  WANAW_POSTER_KITS,
  WANAW_WEEKLY_DESIGN_POSTER,
  WANAW_WEEKLY_DESIGN_VIDEO,
  type KitSize,
  type WanawKitItem,
} from '../data/wanawKits';
import { AutoPlayVideo } from './AutoPlayVideo';

interface CatalogSectionProps {
  currency: 'USD' | 'ETB';
  onChangeCurrency: (next: 'USD' | 'ETB') => void;
  onTryOnKit: (kitIndex: number) => void;
  onQuickAddKit: (
    kit: WanawKitItem,
    size: KitSize,
    colorIdx: number,
  ) => void;
  onJumpToTeamOrder: () => void;
}

const FILTER_OPTIONS = [
  { id: 'All', am: 'ሁሉም' },
  { id: 'Pro 1100', am: 'ፕሮ 1100' },
  { id: 'Classic 900', am: 'ክላሲክ 900' },
  { id: 'Heritage', am: 'ቅርስ እትም' },
  { id: 'Match Kits', am: 'የጨዋታ ኪቶች' },
  { id: 'Tracksuits', am: 'ቱታዎች' },
  { id: 'Training', am: 'ልምምድ' },
  { id: 'Fanwear', am: 'የደጋፊ ልብስ' },
  { id: 'Club Value', am: 'የክለብ 799' },
] as const;

type FilterOption = (typeof FILTER_OPTIONS)[number]['id'];

export function CatalogSection({
  currency,
  onChangeCurrency,
  onTryOnKit,
  onQuickAddKit,
  onJumpToTeamOrder,
}: CatalogSectionProps) {
  const { lang, t } = useLanguage();
  const [filter, setFilter] = useState<FilterOption>('All');
  const [selectedColors, setSelectedColors] = useState<Record<string, number>>({});
  const [selectedSizes, setSelectedSizes] = useState<Record<string, KitSize>>({});
  const [addedCardId, setAddedCardId] = useState<string | null>(null);

  const visibleProKits =
    filter === 'All'
      ? WANAW_KITS
      : filter === 'Club Value'
        ? []
        : WANAW_KITS.filter((item) => item.category === filter);

  const showPosterKits = filter === 'All' || filter === 'Club Value';

  const formatPrice = (usd: number, etb: number) =>
    currency === 'ETB'
      ? `${etb.toLocaleString('en-US')} ${t('ETB', 'ብር')}`
      : `$${usd}`;

  const handleAdd = (kit: WanawKitItem, customPriceEtb?: number, customPriceUsd?: number) => {
    const size = selectedSizes[kit.id] ?? 'M';
    const colorIdx = selectedColors[kit.id] ?? 0;
    const itemToAdd =
      customPriceEtb !== undefined && customPriceUsd !== undefined
        ? {
            ...kit,
            id: `${kit.id}-shirt`,
            name: `${kit.name} (Jersey Only)`,
            nameAm: `${kit.nameAm} (ቲሸርት ብቻ)`,
            priceEtb: customPriceEtb,
            priceUsd: customPriceUsd,
          }
        : kit;
    onQuickAddKit(itemToAdd, size, colorIdx);
    const flashKey =
      customPriceEtb !== undefined ? `${kit.id}-shirt` : kit.id;
    setAddedCardId(flashKey);
    window.setTimeout(() => {
      setAddedCardId((prev) => (prev === flashKey ? null : prev));
    }, 1200);
  };

  return (
    <section
      id="catalog"
      className="py-20 sm:py-24 px-5 sm:px-8 max-w-[1280px] mx-auto space-y-16"
    >
      {/* Section Header & Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-black/10">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F1D24]">
            {t('Official Wanaw Sportswear Catalog', 'የዋናው ስፖርት ይፋዊ ካታሎግ')}
          </p>
          <h2
            className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111315] mt-2 leading-[1.02]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t(
              `${WANAW_KITS.length + WANAW_POSTER_KITS.length} Match Kits, Tracksuits, Training & Club Designs`,
              `${WANAW_KITS.length + WANAW_POSTER_KITS.length} የጨዋታ ማልያዎች፣ ቱታዎች፣ የልምምድ እና የክለብ ዲዛይኖች`,
            )}
          </h2>
          <p className="mt-2 text-xs text-[#555860] flex flex-wrap items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-[#8F1D24]" />
            <span>
              {t('Order Hotline:', 'ለማዘዝ፡')} <strong>{WANAW_HOTLINE.shortCode}</strong> ·{' '}
              {WANAW_HOTLINE.phones.join(' / ')}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3">
          {/* Interactive Category Filter */}
          <div
            role="tablist"
            aria-label={t('Filter Wanaw Sport catalog', 'የዋናው ስፖርት ካታሎግ ማጣሪያ')}
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/[0.05] overflow-x-auto max-w-full"
          >
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={filter === opt.id}
                onClick={() => setFilter(opt.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === opt.id
                    ? 'bg-white text-[#111315] shadow-xs'
                    : 'text-[#555860] hover:text-[#111315]'
                }`}
              >
                {lang === 'am' ? opt.am : opt.id}
              </button>
            ))}
          </div>

          {/* Currency Switch */}
          <div className="inline-flex items-center rounded-xl bg-black/[0.05] p-1 text-xs font-semibold shrink-0">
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
          </div>
        </div>
      </div>

      {/* Part 1: 6 Pro Hang-Rack Studio Full Kits (900 & 1100 ETB) */}
      {visibleProKits.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h3
                className="text-2xl sm:text-3xl font-extrabold text-[#111315]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(
                  'Match Kits, Tracksuits, Training & Fanwear',
                  'የጨዋታ ማልያዎች፣ ቱታዎች፣ ልምምድ እና የደጋፊ ልብሶች',
                )}
              </h3>
              <p className="text-xs text-[#5F636B] mt-0.5">
                {t(
                  'All 6 new official hang-rack match kits plus restored Tracksuit, Training & Classic lines',
                  '6ቱ አዲስ የዋናው ማልያዎች እንዲሁም ቱታዎች፣ የልምምድ እና ክላሲክ እትሞች',
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleProKits.map((kit) => {
              const kitIdx = WANAW_KITS.findIndex((k) => k.id === kit.id);
              const colorIdx = selectedColors[kit.id] ?? 0;
              const activeColor = kit.colors[colorIdx] ?? kit.colors[0];
              const activeSize = selectedSizes[kit.id] ?? 'M';
              const isAdded = addedCardId === kit.id;

              return (
                <article
                  key={kit.id}
                  className="group bg-[#FAF8F4] rounded-2xl border border-black/10 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {/* Full Square Studio Photography Frame */}
                  <div className="relative aspect-square bg-[#141619] overflow-hidden">
                    <img
                      src={kit.image}
                      alt={lang === 'am' ? kit.nameAm : kit.name}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03] ${
                        kit.image.includes('assets/aistudio/') ? 'object-center' : 'object-top'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => onTryOnKit(kitIdx)}
                      className="absolute bottom-11 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111315]/92 hover:bg-[#111315] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t('Try in Studio', 'በስቱዲዮ ይመልከቱ')}</span>
                    </button>
                  </div>

                  {/* Card Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B6F76]">
                        <span>{lang === 'am' ? kit.categoryAm : kit.category}</span>
                        <span aria-hidden="true">·</span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>{kit.sku}</span>
                      </div>

                      <div className="mt-1.5 flex items-baseline justify-between gap-3">
                        <h3 className="text-lg font-semibold text-[#111315]">
                          {lang === 'am' ? kit.nameAm : kit.name}
                        </h3>
                        <span
                          className="text-base font-bold tabular-nums text-[#8F1D24] shrink-0"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {formatPrice(kit.priceUsd, kit.priceEtb)}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-[#5F636B]">
                        {lang === 'am' ? kit.fabricAm : kit.fabric}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#7A7E87]">
                        {lang === 'am' ? kit.fitRangeAm : kit.fitRange}
                      </p>
                    </div>

                    {/* Colorways + Sizes + Quick Add */}
                    <div className="pt-3 border-t border-black/8 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {kit.colors.map((c, idx) => (
                            <button
                              key={c.name}
                              type="button"
                              aria-label={`${kit.name} ${c.name}`}
                              onClick={() =>
                                setSelectedColors((prev) => ({
                                  ...prev,
                                  [kit.id]: idx,
                                }))
                              }
                              className={`w-4 h-4 rounded-full border border-black/20 transition-transform cursor-pointer ${
                                colorIdx === idx
                                  ? 'ring-2 ring-[#111315] ring-offset-2 ring-offset-[#FAF8F4] scale-110'
                                  : ''
                              }`}
                              style={{
                                background: `linear-gradient(135deg, ${c.hex} 62%, ${c.accentHex} 62%)`,
                              }}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-medium text-[#5F636B] truncate">
                          {lang === 'am' ? activeColor.nameAm : activeColor.name}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {KIT_SIZES.map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() =>
                                setSelectedSizes((prev) => ({
                                  ...prev,
                                  [kit.id]: sz,
                                }))
                              }
                              className={`w-7 h-7 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                                activeSize === sz
                                  ? 'bg-[#111315] text-white'
                                  : 'bg-black/[0.05] text-[#474A52] hover:text-[#111315]'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdd(kit)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111315] hover:bg-[#25282E] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>{t('Added', 'ታክሏል')}</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>{t('Add to Bag', 'ወደ ቦርሳ ጨምር')}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Part 2: Weekly 7 Best Designs Feature Reel + Custom Club CTA */}
      <div className="rounded-3xl bg-[#111315] text-white p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-black/15">
        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden bg-black aspect-[9/16] max-h-[480px] mx-auto w-full max-w-[290px] border border-white/15">
          <AutoPlayVideo
            src={WANAW_WEEKLY_DESIGN_VIDEO}
            poster={WANAW_WEEKLY_DESIGN_POSTER}
            controls
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E2B95B]">
            {t('Weekly Best Designs · 01/07 – 07/07', 'የሳምንቱ ምርጥ 7 ዲዛይኖች · 01/07 – 07/07')}
          </p>
          <h3
            className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[0.98]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t(
              'Pick Your Design. Send Names, Numbers & Crest.',
              'እርስዎ የትኛውን ይመርጣሉ? ስም፣ ቁጥር እና አርማ ብቻ ይላኩ!',
            )}
          </h3>
          <p className="text-sm text-white/75 leading-relaxed max-w-xl">
            {t(
              'Every Wanaw design is ready for full team sublimation in Addis Ababa. Choose any colorway from the weekly reel or upload your own club badge and sponsor artwork in the Custom Studio.',
              'ከእርስዎ የሚጠበቀው የተጫዋቾች ስም፣ ቁጥር እና አርማ መላክ ብቻ ነው! ማንኛውንም ዲዛይን በፈለጉት ቀለም እና መጠን በአዲስ አበባ ፋብሪካችን እናዘጋጃለን።',
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onJumpToTeamOrder}
              className="px-5 py-3 rounded-xl bg-[#8F1D24] hover:bg-[#A6242C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {t('Open Custom Team Studio', 'ብጁ የቡድን ስቱዲዮ ክፈት')}
            </button>
            <img
              src={CUSTOM_CLUB_KIT_IMAGE}
              alt=""
              className="w-11 h-11 rounded-lg object-cover border border-white/25"
            />
            <span
              className="text-xs font-semibold text-[#E2B95B] tabular-nums"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {t('Hotline: 8289', 'መስመር፡ 8289')}
            </span>
          </div>
        </div>
      </div>

      {/* Part 3: 9 Official Value Designs (799 ETB Full Kit / 410 ETB Jersey Only) */}
      {showPosterKits && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-black/10 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F1D24]">
                {t('Ready-to-Order Club Series', 'ወዲያውኑ የሚታዘዙ የክለብ ማልያዎች')}
              </p>
              <h3
                className="text-3xl sm:text-4xl font-extrabold text-[#111315] mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(
                  '9 Team Designs · 799 ETB Full Kit / 410 ETB Jersey',
                  '9 የቡድን ዲዛይኖች · በቁምጣ 799 ብር / ቲሸርት ብቻ 410 ብር',
                )}
              </h3>
            </div>
            <span className="text-xs font-medium text-[#5F636B]">
              {t(
                'Includes custom name, number & badge printing',
                'የተጫዋች ስም፣ ቁጥር እና አርማ ህትመት ይዘጋጃል',
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WANAW_POSTER_KITS.map((kit) => {
              const activeSize = selectedSizes[kit.id] ?? 'M';
              const fullAdded = addedCardId === kit.id;
              const shirtAdded = addedCardId === `${kit.id}-shirt`;

              return (
                <article
                  key={kit.id}
                  className="group bg-[#FAF8F4] rounded-2xl border border-black/10 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="relative aspect-[9/14] bg-[#E8ECEE] overflow-hidden">
                    <img
                      src={kit.image}
                      alt={lang === 'am' ? kit.nameAm : kit.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-base font-bold text-[#111315] truncate">
                          {lang === 'am' ? kit.nameAm : kit.name}
                        </h4>
                        <span
                          className="text-[11px] text-[#6B6F76] shrink-0"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {kit.sku}
                        </span>
                      </div>
                      <p className="text-xs text-[#555860] mt-0.5">
                        {lang === 'am' ? kit.fitRangeAm : kit.fitRange}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/8">
                      <div className="flex items-center gap-1">
                        {KIT_SIZES.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [kit.id]: sz,
                              }))
                            }
                            className={`w-6 h-6 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                              activeSize === sz
                                ? 'bg-[#111315] text-white'
                                : 'bg-black/[0.06] text-[#474A52]'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleAdd(kit)}
                        className="py-2 px-2.5 rounded-lg bg-[#111315] hover:bg-[#25282E] text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {fullAdded
                          ? t('Added ✓', 'ታክሏል ✓')
                          : `${t('Full', 'በቁምጣ')} · ${formatPrice(kit.priceUsd, kit.priceEtb)}`}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdd(
                            kit,
                            kit.shirtOnlyEtb ?? 410,
                            kit.shirtOnlyUsd ?? 4,
                          )
                        }
                        className="py-2 px-2.5 rounded-lg border border-black/15 bg-white hover:border-[#8F1D24] hover:text-[#8F1D24] text-[#111315] text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {shirtAdded
                          ? t('Added ✓', 'ታክሏል ✓')
                          : `${t('Shirt', 'ቲሸርት')} · ${formatPrice(kit.shirtOnlyUsd ?? 4, kit.shirtOnlyEtb ?? 410)}`}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

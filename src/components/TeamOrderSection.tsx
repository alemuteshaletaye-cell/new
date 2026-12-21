import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, Trash2, Upload } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  SublimationJerseyPreview,
  type BadgePlacement,
  type SponsorPlacement,
  type SublimationPattern,
} from './SublimationJerseyPreview';

interface TeamOrderSectionProps {
  currency: 'USD' | 'ETB';
}

const KIT_TYPES = [
  {
    id: 'match',
    label: 'Classic Match Kit (900 ETB)',
    labelAm: 'ክላሲክ ሙሉ ማልያ (900 ብር)',
    unitUsd: 8,
    unitEtb: 900,
  },
  {
    id: 'multisport',
    label: 'Pro Full Kit (1,100 ETB)',
    labelAm: 'ፕሮ ሙሉ ማልያ (1,100 ብር)',
    unitUsd: 9,
    unitEtb: 1100,
  },
  {
    id: 'tracksuit',
    label: 'Club Value Kit (799 ETB)',
    labelAm: 'የክለብ ሙሉ ማልያ (799 ብር)',
    unitUsd: 7,
    unitEtb: 799,
  },
] as const;

const SWATCH_PALETTE = [
  { label: 'Crimson', labelAm: 'ቀይ', hex: '#8F1D24' },
  { label: 'Emerald', labelAm: 'አረንጓዴ', hex: '#14532D' },
  { label: 'Obsidian', labelAm: 'ጥቁር', hex: '#18181B' },
  { label: 'Cobalt', labelAm: 'ሰማያዊ', hex: '#1D335D' },
  { label: 'Ivory', labelAm: 'ነጭ', hex: '#F2EFE9' },
  { label: 'Gold', labelAm: 'ወርቅማ', hex: '#D4A94B' },
] as const;

const PATTERNS: { id: SublimationPattern; label: string; labelAm: string }[] = [
  { id: 'tibeb', label: 'Tibeb Weave', labelAm: 'የጥበብ ዲዛይን' },
  { id: 'chevron', label: 'Chevron', labelAm: 'ሼቭሮን' },
  { id: 'pinstripe', label: 'Pinstripe', labelAm: 'መስመር' },
  { id: 'solid', label: 'Solid', labelAm: 'ልሙጥ' },
];

const BADGE_ZONES: { id: BadgePlacement; label: string; labelAm: string }[] = [
  { id: 'left-chest', label: 'Left Chest', labelAm: 'ግራ ደረት' },
  { id: 'center-chest', label: 'Center', labelAm: 'መሃል' },
  { id: 'right-chest', label: 'Right Chest', labelAm: 'ቀኝ ደረት' },
];

const SPONSOR_ZONES: { id: SponsorPlacement; label: string; labelAm: string }[] = [
  { id: 'center-chest', label: 'Center Chest', labelAm: 'መሃል ደረት' },
  { id: 'upper-chest', label: 'Upper Chest', labelAm: 'ላይኛው ደረት' },
  { id: 'lower-hem', label: 'Lower Hem', labelAm: 'ታችኛው ጠርዝ' },
  { id: 'right-sleeve', label: 'Sleeve', labelAm: 'እጅጌ' },
];

export function TeamOrderSection({ currency }: TeamOrderSectionProps) {
  const { lang, t } = useLanguage();
  const [kitTypeId, setKitTypeId] = useState<'match' | 'multisport' | 'tracksuit'>('match');
  const [selectedTemplateIdx, setSelectedTemplateIdx] = useState<number>(4);
  const [applyCustomStyling, setApplyCustomStyling] = useState<boolean>(true);
  const [viewSide, setViewSide] = useState<'front' | 'back'>('front');
  const [collarType, setCollarType] = useState<'V-Neck' | 'O-Neck'>('V-Neck');
  const [sleeveType, setSleeveType] = useState<'Short Sleeve' | 'Full Sleeve'>('Short Sleeve');
  const [pattern, setPattern] = useState<SublimationPattern>('tibeb');
  const [quantity, setQuantity] = useState<number>(25);
  const [primaryHex, setPrimaryHex] = useState<string>('#8F1D24');
  const [trimHex, setTrimHex] = useState<string>('#D4A94B');

  const [badgeMode, setBadgeMode] = useState<'wanaw' | 'custom' | 'none'>('wanaw');
  const [badgePlacement, setBadgePlacement] = useState<BadgePlacement>('left-chest');
  const [customBadgeUrl, setCustomBadgeUrl] = useState<string | null>(null);
  const [customBadgeName, setCustomBadgeName] = useState<string>('');

  const [sponsorText, setSponsorText] = useState<string>('WANAW PRO');
  const [sponsorPlacement, setSponsorPlacement] = useState<SponsorPlacement>('center-chest');
  const [sponsorScale, setSponsorScale] = useState<number>(1.0);
  const [customSponsorUrl, setCustomSponsorUrl] = useState<string | null>(null);
  const [customSponsorName, setCustomSponsorName] = useState<string>('');

  const [previewName, setPreviewName] = useState<string>('ABEBE');
  const [previewNumber, setPreviewNumber] = useState<string>('10');

  const [clubName, setClubName] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [quoteRef, setQuoteRef] = useState<string | null>(null);

  const badgeInputRef = useRef<HTMLInputElement | null>(null);
  const sponsorInputRef = useRef<HTMLInputElement | null>(null);

  const selectedKit = KIT_TYPES.find((k) => k.id === kitTypeId) ?? KIT_TYPES[0];
  const discountRate = quantity >= 100 ? 0.2 : quantity >= 30 ? 0.15 : 0.1;

  const totalUsd = Math.round(selectedKit.unitUsd * quantity * (1 - discountRate));
  const totalEtb = Math.round(selectedKit.unitEtb * quantity * (1 - discountRate));

  const readImageFile = (
    e: ChangeEvent<HTMLInputElement>,
    onLoaded: (dataUrl: string, fileName: string) => void,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleBadgeUpload = (e: ChangeEvent<HTMLInputElement>) => {
    readImageFile(e, (url, name) => {
      setCustomBadgeUrl(url);
      setCustomBadgeName(name);
      setBadgeMode('custom');
      setApplyCustomStyling(true);
      setViewSide('front');
    });
  };

  const handleSponsorUpload = (e: ChangeEvent<HTMLInputElement>) => {
    readImageFile(e, (url, name) => {
      setCustomSponsorUrl(url);
      setCustomSponsorName(name);
      setApplyCustomStyling(true);
      setViewSide('front');
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!clubName.trim() || !contactPhone.trim()) return;
    setQuoteRef(`WNW-QT-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const activePatternObj = PATTERNS.find((p) => p.id === pattern) ?? PATTERNS[0];
  const activePatternLabel =
    lang === 'am' ? activePatternObj.labelAm : activePatternObj.label;

  const activeBadgeZoneObj =
    BADGE_ZONES.find((b) => b.id === badgePlacement) ?? BADGE_ZONES[0];
  const activeBadgeZoneLabel =
    lang === 'am' ? activeBadgeZoneObj.labelAm : activeBadgeZoneObj.label;

  const activeSponsorZoneObj =
    SPONSOR_ZONES.find((s) => s.id === sponsorPlacement) ?? SPONSOR_ZONES[0];
  const activeSponsorZoneLabel =
    lang === 'am' ? activeSponsorZoneObj.labelAm : activeSponsorZoneObj.label;

  return (
    <section
      id="team-orders"
      className="py-16 sm:py-20 px-5 sm:px-8 bg-[#EDE9E0] border-y border-black/8"
    >
      <div className="max-w-[1280px] mx-auto space-y-12">
        {/* Top Interactive Studio: Sticky 360° Model (Left) + All Customization Controls (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Sticky Column: Live 360° Athlete Model always visible while editing */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 self-start">
            <SublimationJerseyPreview
              viewSide={viewSide}
              onChangeViewSide={setViewSide}
              collarType={collarType}
              sleeveType={sleeveType}
              primaryHex={primaryHex}
              trimHex={trimHex}
              pattern={pattern}
              badgeMode={badgeMode}
              customBadgeUrl={customBadgeUrl}
              badgePlacement={badgePlacement}
              sponsorText={sponsorText}
              customSponsorUrl={customSponsorUrl}
              sponsorPlacement={sponsorPlacement}
              sponsorScale={sponsorScale}
              previewName={previewName}
              previewNumber={previewNumber}
              selectedTemplateIdx={selectedTemplateIdx}
              onChangeTemplateIdx={setSelectedTemplateIdx}
              applyCustomStyling={applyCustomStyling}
              onToggleCustomStyling={setApplyCustomStyling}
            />
          </div>

          {/* Right Scrollable Column: Studio Header + All Customization Options & Quote Form */}
          <div className="lg:col-span-7 bg-[#FAF8F4] rounded-2xl border border-black/10 p-5 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-black/8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F1D24] mb-1">
                  {t(
                    'ዋናው የስፖርት አልባሳት · Live Sublimation Studio',
                    'ዋናው የስፖርት አልባሳት · የቀጥታ ዲዛይን ስቱዲዮ',
                  )}
                </p>
                <h2
                  className="text-2xl sm:text-[28px] font-bold text-[#111315] leading-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {t(
                    'Custom Team Kit & Sublimation Studio',
                    'ብጁ የቡድን ማልያ እና የሰብሊሜሽን ስቱዲዮ',
                  )}
                </h2>
                <p className="text-xs text-[#5F636B] mt-1">
                  {t(
                    'Adjust any option here and watch the locked 360° athlete update instantly beside you',
                    'ማንኛውንም አማራጭ እዚህ ሲቀይሩ ጎንዎ ያለው ተጫዋች በቀጥታ ይዘምናል — ወደ ላይ መመለስ አያስፈልግም',
                  )}
                </p>
              </div>
            </div>

          {quoteRef ? (
            <div className="py-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-emerald-900 font-semibold text-sm">
                <Check className="w-4 h-4" />
                <span>
                  {t(
                    `Factory Sublimation Quote Logged · ${quoteRef}`,
                    `የፋብሪካ የዋጋ ጥያቄ ተመዝግቧል · ${quoteRef}`,
                  )}
                </span>
              </div>
              <p className="text-sm text-[#374151] leading-relaxed">
                {lang === 'am' ? (
                  <>
                    እናመሰግናለን። ለ<strong>{clubName}</strong> የተዘጋጀው የ{' '}
                    <strong>
                      {quantity} × {selectedKit.labelAm} ({activePatternLabel})
                    </strong>{' '}
                    ትዕዛዝ — አርማው በ<strong>{activeBadgeZoneLabel}</strong> እና ስፖንሰር በ
                    <strong>{activeSponsorZoneLabel}</strong>
                    {customSponsorName ? ` (${customSponsorName})` : ''} — ወደ
                    ቦሌ / ገርጂ ማምረቻ ቢሯችን ተልኳል (sales@habtegarment.com · 8289)።
                  </>
                ) : (
                  <>
                    Thank you. Your custom factory spec for{' '}
                    <strong>
                      {quantity} × {selectedKit.label} ({collarType}, {sleeveType},{' '}
                      {activePatternLabel})
                    </strong>{' '}
                    for <strong>{clubName}</strong> — badge on{' '}
                    <strong>{activeBadgeZoneLabel}</strong> and sponsor on{' '}
                    <strong>{activeSponsorZoneLabel}</strong>
                    {customSponsorName ? ` (${customSponsorName})` : ''} — has been
                    routed to our Bole / Gerji production desk
                    (sales@habtegarment.com · Hotline 8289).
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setQuoteRef(null)}
                className="text-xs font-semibold text-[#111315] underline underline-offset-4 cursor-pointer"
              >
                {t(
                  'Modify sublimation design or submit another order',
                  'ዲዛይኑን ያስተካክሉ ወይም ሌላ ትዕዛዝ ያስገቡ',
                )}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* 1. Sport Package */}
              <div>
                <label className="block text-xs font-semibold text-[#474A52] mb-2">
                  {t('Sport & Garment Package', 'የስፖርት እና የልብስ ዓይነት')}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {KIT_TYPES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setKitTypeId(item.id);
                        setApplyCustomStyling(true);
                        if (item.id === 'match') setSelectedTemplateIdx(4);
                        if (item.id === 'multisport') setSelectedTemplateIdx(0);
                        if (item.id === 'tracksuit') setSelectedTemplateIdx(1);
                      }}
                      className={`px-3 py-2.5 rounded-xl text-left text-xs font-medium border transition-colors cursor-pointer ${
                        kitTypeId === item.id
                          ? 'bg-[#111315] text-white border-[#111315]'
                          : 'bg-white text-[#111315] border-black/12 hover:border-black/30'
                      }`}
                    >
                      {lang === 'am' ? item.labelAm : item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Cut & Sublimation Pattern */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#474A52] mb-1.5">
                    {t('Neckline', 'የአንገት ቅርጽ')}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['V-Neck', 'O-Neck'] as const).map((neck) => (
                      <button
                        key={neck}
                        type="button"
                        onClick={() => {
                          setCollarType(neck);
                          setApplyCustomStyling(true);
                          setViewSide('front');
                        }}
                        className={`py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          collarType === neck
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#111315] border-black/12'
                        }`}
                      >
                        {neck === 'V-Neck' ? t('V-Neck', 'V-አንገት') : t('O-Neck', 'O-አንገት')}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#474A52] mb-1.5">
                    {t('Sleeve Cut', 'የእጅጌ ዓይነት')}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['Short Sleeve', 'Full Sleeve'] as const).map((slv) => (
                      <button
                        key={slv}
                        type="button"
                        onClick={() => {
                          setSleeveType(slv);
                          setApplyCustomStyling(true);
                          setViewSide('front');
                        }}
                        className={`py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          sleeveType === slv
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#111315] border-black/12'
                        }`}
                      >
                        {slv === 'Short Sleeve'
                          ? t('Short', 'አጭር')
                          : t('Full', 'ሙሉ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#474A52] mb-1.5">
                    {t('Sublimation Pattern', 'የሰብሊሜሽን ዲዛይን')}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PATTERNS.map((pat) => (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() => {
                          setPattern(pat.id);
                          setApplyCustomStyling(true);
                        }}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          pattern === pat.id
                            ? 'bg-[#111315] text-white border-[#111315]'
                            : 'bg-white text-[#111315] border-black/12'
                        }`}
                      >
                        {lang === 'am' ? pat.labelAm : pat.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Colors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#474A52] mb-2">
                    {t('Base Kit Color', 'የማልያው ዋና ቀለም')}
                  </label>
                  <div className="flex items-center gap-2">
                    {SWATCH_PALETTE.map((sw) => (
                      <button
                        key={`p-${sw.hex}`}
                        type="button"
                        title={lang === 'am' ? sw.labelAm : sw.label}
                        aria-label={`${t('Base color', 'ዋና ቀለም')} ${lang === 'am' ? sw.labelAm : sw.label}`}
                        onClick={() => {
                          setPrimaryHex(sw.hex);
                          setApplyCustomStyling(true);
                        }}
                        className={`w-6 h-6 rounded-full border border-black/20 cursor-pointer ${
                          primaryHex === sw.hex
                            ? 'ring-2 ring-[#111315] ring-offset-2 ring-offset-[#FAF8F4]'
                            : ''
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#474A52] mb-2">
                    {t('Collar & Trim Color', 'የአንገት እና ጠርዝ ቀለም')}
                  </label>
                  <div className="flex items-center gap-2">
                    {SWATCH_PALETTE.map((sw) => (
                      <button
                        key={`t-${sw.hex}`}
                        type="button"
                        title={lang === 'am' ? sw.labelAm : sw.label}
                        aria-label={`${t('Trim color', 'የጠርዝ ቀለም')} ${lang === 'am' ? sw.labelAm : sw.label}`}
                        onClick={() => {
                          setTrimHex(sw.hex);
                          setApplyCustomStyling(true);
                        }}
                        className={`w-6 h-6 rounded-full border border-black/20 cursor-pointer ${
                          trimHex === sw.hex
                            ? 'ring-2 ring-[#111315] ring-offset-2 ring-offset-[#FAF8F4]'
                            : ''
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. Club Badge & Placement Controls */}
              <div className="rounded-xl border border-black/10 bg-white/75 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#111315]">
                    {t('Club Crest & Badge Placement', 'የክለብ አርማ እና አቀማመጥ')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={badgeInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleBadgeUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => badgeInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-black/15 bg-white hover:bg-[#F5F2EC] text-[11px] font-semibold text-[#111315] cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3 h-3" />
                      <span>
                        {customBadgeUrl
                          ? t('Replace Crest', 'አርማ ቀይር')
                          : t('Upload Crest', 'አርማ ጫን')}
                      </span>
                    </button>
                    {customBadgeUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomBadgeUrl(null);
                          setCustomBadgeName('');
                          setBadgeMode('wanaw');
                        }}
                        aria-label={t('Remove uploaded club crest', 'የተጫነውን አርማ አጥፋ')}
                        className="p-1.5 rounded-lg border border-black/12 text-[#555860] hover:text-[#8F1D24] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="block text-[11px] font-medium text-[#5F636B] mb-1.5">
                      {t('Crest Artwork', 'የአርማ ምርጫ')}
                      {customBadgeName ? ` · ${customBadgeName}` : ''}
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'wanaw', label: 'Wanaw', am: 'ዋናው' },
                          { id: 'custom', label: 'Club Crest', am: 'የክለብ አርማ' },
                          { id: 'none', label: 'None', am: 'የለም' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setBadgeMode(m.id);
                            setApplyCustomStyling(true);
                            setViewSide('front');
                          }}
                          className={`py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                            badgeMode === m.id
                              ? 'bg-[#111315] text-white border-[#111315]'
                              : 'bg-white text-[#111315] border-black/12'
                          }`}
                        >
                          {lang === 'am' ? m.am : m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-medium text-[#5F636B] mb-1.5">
                      {t('Badge Position', 'የአርማው ቦታ')}
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {BADGE_ZONES.map((zone) => (
                        <button
                          key={zone.id}
                          type="button"
                          disabled={badgeMode === 'none'}
                          onClick={() => {
                            setBadgePlacement(zone.id);
                            setApplyCustomStyling(true);
                            setViewSide('front');
                          }}
                          className={`py-1.5 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                            badgeMode === 'none'
                              ? 'opacity-45 cursor-not-allowed bg-white text-[#555860] border-black/8'
                              : badgePlacement === zone.id
                                ? 'bg-[#8F1D24] text-white border-[#8F1D24] cursor-pointer'
                                : 'bg-white text-[#111315] border-black/12 cursor-pointer'
                          }`}
                        >
                          {lang === 'am' ? zone.labelAm : zone.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Custom Sponsor Logo & Placement Controls */}
              <div className="rounded-xl border border-black/10 bg-white/75 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#111315]">
                    {t('Sponsor Logo & Alignment', 'የስፖንሰር ሎጎ እና አቀማመጥ')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={sponsorInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleSponsorUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => sponsorInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-black/15 bg-white hover:bg-[#F5F2EC] text-[11px] font-semibold text-[#111315] cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3 h-3" />
                      <span>
                        {customSponsorUrl
                          ? t('Replace Sponsor Logo', 'ስፖንሰር ሎጎ ቀይር')
                          : t('Upload Sponsor Logo', 'ስፖንሰር ሎጎ ጫን')}
                      </span>
                    </button>
                    {customSponsorUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomSponsorUrl(null);
                          setCustomSponsorName('');
                        }}
                        aria-label={t('Remove uploaded sponsor logo', 'የስፖንሰር ሎጎ አጥፋ')}
                        className="p-1.5 rounded-lg border border-black/12 text-[#555860] hover:text-[#8F1D24] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#5F636B] mb-1">
                      {t('Sponsor Wordmark', 'የስፖንሰር ጽሑፍ')}
                      {customSponsorName ? ` (${customSponsorName})` : ''}
                    </label>
                    <input
                      type="text"
                      maxLength={16}
                      value={sponsorText}
                      onChange={(e) => {
                        setSponsorText(e.target.value);
                        setApplyCustomStyling(true);
                        setViewSide('front');
                      }}
                      placeholder={t(
                        'e.g. ETHIO TELECOM (or upload logo)',
                        'ለምሳሌ ETHIO TELECOM (ወይም ሎጎ ይጫኑ)',
                      )}
                      className="w-full px-3 py-1.5 text-xs rounded-lg bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-medium text-[#5F636B] mb-1">
                      <span>{t('Print Scale', 'የህትመት መጠን')}</span>
                      <span
                        className="tabular-nums text-[#111315] font-semibold"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {Math.round(sponsorScale * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.65}
                      max={1.25}
                      step={0.05}
                      value={sponsorScale}
                      onChange={(e) => {
                        setSponsorScale(Number(e.target.value));
                        setApplyCustomStyling(true);
                      }}
                      className="w-full accent-[#111315] cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] font-medium text-[#5F636B] mb-1.5">
                    {t('Sponsor Placement Zone', 'የስፖንሰር ማስቀመጫ ቦታ')}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {SPONSOR_ZONES.map((zone) => (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => {
                          setSponsorPlacement(zone.id);
                          setApplyCustomStyling(true);
                          setViewSide('front');
                        }}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          sponsorPlacement === zone.id
                            ? 'bg-[#8F1D24] text-white border-[#8F1D24]'
                            : 'bg-white text-[#111315] border-black/12'
                        }`}
                      >
                        {lang === 'am' ? zone.labelAm : zone.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 6. Sample Back Name & Number Proof */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#474A52] mb-1">
                    {t('Sample Back Name', 'የጀርባ ስም ናሙና')}
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    value={previewName}
                    onChange={(e) => {
                      setPreviewName(e.target.value);
                      setViewSide('back');
                    }}
                    placeholder={t('Player Name', 'የተጫዋች ስም')}
                    className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#474A52] mb-1">
                    {t('Sample Squad #', 'የተጫዋች ቁጥር')}
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={previewNumber}
                    onChange={(e) => {
                      setPreviewNumber(e.target.value.replace(/[^0-9]/g, ''));
                      setViewSide('back');
                    }}
                    placeholder="10"
                    className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-black/15 focus:outline-none focus:border-[#111315] tabular-nums"
                  />
                </div>
              </div>

              {/* 7. Quantity & Live Estimate */}
              <div className="rounded-xl bg-[#EDE9E0]/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#474A52] mb-1.5">
                    <span>{t('Squad Quantity', 'የቡድን ብዛት')}</span>
                    <span
                      className="tabular-nums text-[#111315]"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {quantity} {t('Kits', 'ኪቶች')} ({Math.round(discountRate * 100)}%{' '}
                      {t('Off', 'ቅናሽ')})
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={150}
                    step={5}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full accent-[#8F1D24] cursor-pointer"
                  />
                </div>
                <div className="sm:text-right shrink-0">
                  <p className="text-[11px] uppercase tracking-wider text-[#5F636B]">
                    {t('Estimated Total', 'ግምታዊ ጠቅላላ ዋጋ')}
                  </p>
                  <p
                    className="text-xl font-bold tabular-nums text-[#111315]"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {currency === 'ETB'
                      ? `ETB ${totalEtb.toLocaleString('en-US')}`
                      : `$${totalUsd.toLocaleString('en-US')}`}
                  </p>
                </div>
              </div>

              {/* 8. Club & Phone Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  placeholder={t(
                    'Club / School / Organization',
                    'የክለብ / ትምህርት ቤት / ድርጅት ስም',
                  )}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                />
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder={t(
                    'Phone / WhatsApp (+251...)',
                    'ስልክ / ዋትስአፕ (+251...)',
                  )}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#111315] hover:bg-[#25282E] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t('Request Custom Sublimation Quote', 'ብጁ የሰብሊሜሽን ዋጋ ይጠይቁ')}
              </button>
            </form>
          )}
          </div>
        </div>

        {/* Below Studio: About Wanaw Sport, Craftsmanship & Production Tiers */}
        <div
          id="craftsmanship"
          className="pt-10 border-t border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
        >
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F1D24]">
              {t(
                'ዋናው የስፖርት አልባሳት · Habte Garment & Printing PLC (Est. 2004)',
                'ዋናው የስፖርት አልባሳት · ሀብቴ ጋርመንት እና ህትመት (ከ1996 ዓ.ም ጀምሮ)',
              )}
            </p>
            <h3
              className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111315] leading-[1.05]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t(
                'Built in Africa, Designed to Move the World',
                'በአፍሪካ ጠቢባን የተሠራ፣ ለዓለም መድረክ የበቃ',
              )}
            </h3>
            <p className="text-[14.5px] text-[#474A52] leading-relaxed">
              {t(
                'Founded by Habtesilasse Gebrekristos in Addis Ababa, Wanaw Sport combines local garment craftsmanship, job creation, and locally sourced materials with body-mapping, climate-smart moisture-wicking fabrics—supplying clubs, federations, and academies worldwide.',
                'በሀብተስላሴ ገብረክርስቶስ በአዲስ አበባ የተመሠረተው ዋናው ስፖርት የአገር ውስጥ የልብስ ስፌት ጥበብን እና ጥሬ ዕቃዎችን ከዘመናዊ ላብ አድራቂ እና ሰውነትን ተስማሚ ጨርቆች ጋር በማጣመር በመላው ዓለም ለሚገኙ ክለቦች፣ ፌዴሬሽኖች እና አካዳሚዎች ያቀርባል።',
              )}
            </p>
          </div>

          <div className="lg:col-span-7 space-y-6">
            {/* Core Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pb-6 border-b border-black/10">
              <div>
                <h4 className="text-sm font-semibold text-[#111315]">
                  {t('Full-Garment Digital Sublimation', 'ሙሉ የዲጂታል ሰብሊሜሽን ህትመት')}
                </h4>
                <p className="text-xs text-[#555860] mt-1 leading-relaxed">
                  {t(
                    'Zero-peel dye-sublimated badges, custom sponsor artwork, and Tibeb patterns infused directly into 160gsm breathable yarn.',
                    'በ160gsm አየር አስተላላፊ ክር ውስጥ የሚዋሃዱ የማይላጡ አርማዎች፣ የስፖንሰር ዲዛይኖች እና የጥበብ ቅርጾች።',
                  )}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#111315]">
                  {t('In-House Cresting & Heat Transfer', 'በፋብሪካ ውስጥ የአርማ እና የሙቀት ህትመት')}
                </h4>
                <p className="text-xs text-[#555860] mt-1 leading-relaxed">
                  {t(
                    'Upload vector/PNG club crests and sponsor wordmarks to preview chest, hem, and sleeve alignment before factory cutting.',
                    'ከመመረቱ በፊት የክለብዎን አርማ እና የስፖንሰር ምስል በመጫን በደረት፣ በጠርዝ እና በእጅጌ ላይ ያለውን አቀማመጥ በቀጥታ ይመልከቱ።',
                  )}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#111315]">
                  {t('Every Athlete Cut', 'ለሁሉም አትሌቶች የተመጠነ ቅርጽ')}
                </h4>
                <p className="text-xs text-[#555860] mt-1 leading-relaxed">
                  {t(
                    'Tailored sizing for men, women & youth in V-neck or O-neck, short or full sleeve cuts.',
                    'ለወንዶች፣ ለሴቶች እና ለወጣቶች በV-አንገት ወይም በO-አንገት፣ አጭር ወይም ሙሉ እጅጌ ይዘጋጃል።',
                  )}
                </p>
              </div>
            </div>

            {/* Specification Table */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y divide-black/10 sm:divide-y-0">
              <div className="py-2.5 flex items-center justify-between text-sm border-b border-black/10">
                <span className="text-[#555860]">
                  {t('Minimum Team Order', 'ዝቅተኛ የቡድን ትዕዛዝ')}
                </span>
                <span
                  className="font-semibold tabular-nums text-[#111315]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {t('15 Kits', '15 ኪቶች')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between text-sm border-b border-black/10">
                <span className="text-[#555860]">
                  {t('Factory Lead Time', 'የማምረቻ ጊዜ')}
                </span>
                <span
                  className="font-semibold tabular-nums text-[#111315]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {t('7–12 Business Days', '7–12 የሥራ ቀናት')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between text-sm border-b border-black/10">
                <span className="text-[#555860]">
                  {t('Supported Sports', 'የሚደገፉ ስፖርቶች')}
                </span>
                <span className="font-semibold text-[#111315]">
                  {t('Football, Basketball & Athletics', 'እግር ኳስ፣ ቅርጫት ኳስ እና አትሌቲክስ')}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between text-sm border-b border-black/10">
                <span className="text-[#555860]">
                  {t('Volume Tiers', 'የብዛት ቅናሽ ደረጃዎች')}
                </span>
                <span
                  className="font-semibold tabular-nums text-[#111315]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  10% (15+) · 15% (30+) · 20% (100+)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

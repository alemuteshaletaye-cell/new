import { useState, type FormEvent } from 'react';
import { X, Plus, Minus, Trash2, Check, MapPin, Phone, Layers } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { KitSize, WanawKitItem } from '../data/wanawKits';
import { WanawLogo } from './WanawLogo';

export type ActiveDrawer = 'bag' | 'customizer' | 'studio' | null;

export interface SquadCustomization {
  playerName: string;
  squadNumber: string;
  printMethod: 'Sublimation' | 'Heat-Transfer';
  fabricGrade: 'Pro Match 160gsm' | 'Stadium Standard';
}

export interface BagLineItem {
  key: string;
  kit: WanawKitItem;
  size: KitSize;
  colorName: string;
  colorNameAm?: string;
  colorHex: string;
  quantity: number;
  customization?: SquadCustomization;
}

interface WanawDrawersProps {
  activeDrawer: ActiveDrawer;
  onClose: () => void;
  bagItems: BagLineItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  customization: SquadCustomization;
  onChangeCustomization: (next: SquadCustomization) => void;
  currency: 'USD' | 'ETB';
  onChangeCurrency: (next: 'USD' | 'ETB') => void;
}

export function WanawDrawers({
  activeDrawer,
  onClose,
  bagItems,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  customization,
  onChangeCustomization,
  currency,
  onChangeCurrency,
}: WanawDrawersProps) {
  const { lang, t } = useLanguage();
  const [customerName, setCustomerName] = useState('');
  const [clubName, setClubName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Addis Ababa');
  const [orderReceiptId, setOrderReceiptId] = useState<string | null>(null);

  if (!activeDrawer) return null;

  const subtotalUsd = bagItems.reduce(
    (sum, item) => sum + item.kit.priceUsd * item.quantity,
    0,
  );
  const subtotalEtb = bagItems.reduce(
    (sum, item) => sum + item.kit.priceEtb * item.quantity,
    0,
  );
  const totalCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const teamDiscountApplied = totalCount >= 15;

  const formatMoney = (usd: number, etb: number) =>
    currency === 'ETB'
      ? `ETB ${etb.toLocaleString('en-US')}`
      : `$${usd.toLocaleString('en-US')}`;

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) return;
    const code = `WNW-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderReceiptId(code);
    onClearBag();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35"
      onClick={onClose}
      data-drawer-surface="true"
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t('Wanaw Sport Studio Panel', 'የዋናው ስፖርት ስቱዲዮ ፓነል')}
        className="relative h-full w-full max-w-[440px] bg-[#FAF8F4] text-[#111315] shadow-2xl border-l border-black/10 flex flex-col cursor-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-black/10">
          <div>
            <div className="flex items-center gap-2">
              <WanawLogo variant="light" className="h-5 w-auto" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6B6F76]">
                · {t('Addis Ababa', 'አዲስ አበባ')}
              </span>
            </div>
            <h2
              className="text-2xl font-bold tracking-tight text-[#111315] mt-0.5"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {activeDrawer === 'bag' && t('Kit Bag & Team Quote', 'የኪት ቦርሳ እና የቡድን ዋጋ')}
              {activeDrawer === 'customizer' && t('Squad Print Customizer', 'የጀርባ ህትመት ማስተካከያ')}
              {activeDrawer === 'studio' && t('Wanaw Manufacturing Studio', 'የዋናው ማምረቻ ስቱዲዮ')}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg bg-black/5 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => onChangeCurrency('USD')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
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
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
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
              onClick={onClose}
              aria-label={t('Close panel', 'ፓነሉን ዝጋ')}
              className="w-9 h-9 rounded-full grid place-items-center text-[#111315] hover:bg-black/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {activeDrawer === 'bag' && (
            <>
              {orderReceiptId ? (
                <div className="rounded-2xl border border-emerald-900/15 bg-emerald-50/70 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
                    <Check className="w-4 h-4" />
                    <span>
                      {t(
                        `Order Request Confirmed · ${orderReceiptId}`,
                        `የትዕዛዝ ጥያቄው ተረጋግጧል · ${orderReceiptId}`,
                      )}
                    </span>
                  </div>
                  <p className="text-sm text-[#374151] leading-relaxed">
                    {lang === 'am' ? (
                      <>
                        እናመሰግናለን፣ {customerName}። አዲስ አበባ ገርጂ የሚገኘው የማምረቻ
                        ቡድናችን መጠን እና የጨርቅ ናሙና ለማረጋገጥ በ{phone}
                        {clubName ? ` ለ${clubName}` : ''} ያገኝዎታል።
                      </>
                    ) : (
                      <>
                        Thank you, {customerName}. Our Gerji production team in Addis Ababa
                        will contact {phone} to confirm sizing and fabric samples
                        {clubName ? ` for ${clubName}` : ''}.
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setOrderReceiptId(null)}
                    className="text-xs font-semibold text-[#111315] underline underline-offset-4 cursor-pointer"
                  >
                    {t('Start another kit request', 'ሌላ የማልያ ትዕዛዝ ጀምር')}
                  </button>
                </div>
              ) : bagItems.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="text-base font-semibold text-[#111315]">
                    {t('Your kit bag is empty', 'የኪት ቦርሳዎ ባዶ ነው')}
                  </p>
                  <p className="text-sm text-[#5F636B] max-w-xs mx-auto">
                    {t(
                      'Spin the spatial arc to preview Wanaw Sport kits on the model, pick a size and colorway, then click Add to Bag.',
                      'በሞዴሉ ላይ ያሉትን የዋናው ስፖርት ማልያዎች ያሽከርክሩ፣ መጠን እና ቀለም ይምረጡ፣ ከዚያ ወደ ቦርሳ ጨምር የሚለውን ይጫኑ።',
                    )}
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-black/10">
                    {bagItems.map((item) => (
                      <div key={item.key} className="py-4 flex items-start gap-3.5">
                        <div
                          className="w-16 h-16 rounded-xl bg-[#EAE5DC] shrink-0 bg-no-repeat border border-black/10"
                          style={{
                            backgroundImage: `url(${item.kit.image})`,
                            backgroundSize: item.kit.garmentStyle.size,
                            backgroundPosition: `${item.kit.garmentStyle.posX} ${item.kit.garmentStyle.posY}`,
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#111315] truncate">
                              {lang === 'am' ? item.kit.nameAm : item.kit.name}
                            </h3>
                            <span
                              className="text-sm font-semibold tabular-nums text-[#111315]"
                              style={{ fontFamily: 'var(--font-mono)' }}
                            >
                              {formatMoney(
                                item.kit.priceUsd * item.quantity,
                                item.kit.priceEtb * item.quantity,
                              )}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-[#5F636B]">
                            <span
                              className="inline-block w-2.5 h-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: item.colorHex }}
                            />
                            <span>
                              {lang === 'am' && item.colorNameAm
                                ? item.colorNameAm
                                : item.colorName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {t('Size', 'መጠን')} {item.size}
                            </span>
                          </div>
                          {item.customization &&
                            (item.customization.playerName ||
                              item.customization.squadNumber) && (
                              <p className="mt-1 text-xs text-[#8F1D24] font-medium">
                                {t('Print', 'ህትመት')}:{' '}
                                {item.customization.playerName || 'SQUAD'} #
                                {item.customization.squadNumber || '10'} ·{' '}
                                {item.customization.printMethod}
                              </p>
                            )}
                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-black/15 rounded-lg bg-white">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label={t('Decrease quantity', 'ብዛት ቀንስ')}
                                className="w-7 h-7 grid place-items-center text-[#111315] hover:bg-black/5 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span
                                className="px-2.5 text-xs font-semibold tabular-nums"
                                style={{ fontFamily: 'var(--font-mono)' }}
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label={t('Increase quantity', 'ብዛት ጨምር')}
                                className="w-7 h-7 grid place-items-center text-[#111315] hover:bg-black/5 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={t('Remove item', 'አስወግድ')}
                              className="text-xs text-[#6B6F76] hover:text-[#8F1D24] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t('Remove', 'አስወግድ')}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal */}
                  <div className="rounded-xl bg-black/[0.04] p-4 space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[#5F636B]">
                        {t(`Items (${totalCount})`, `ብዛት (${totalCount})`)}
                      </span>
                      <span
                        className="font-semibold tabular-nums"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {formatMoney(subtotalUsd, subtotalEtb)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#5F636B]">
                      <span>{t('Team Tier (15+ kits)', 'የቡድን ቅናሽ (15+ ኪቶች)')}</span>
                      <span>
                        {teamDiscountApplied
                          ? t('15% Factory Discount Eligible', '15% የፋብሪካ ቅናሽ ይገባዎታል')
                          : t(
                              `Add ${15 - totalCount} more for team rate`,
                              `ለቡድን ዋጋ ${15 - totalCount} ተጨማሪ ያክሉ`,
                            )}
                      </span>
                    </div>
                  </div>

                  {/* Checkout / Quote Request Form */}
                  <form onSubmit={handleCheckout} className="space-y-3 pt-2">
                    <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5F636B]">
                      {t('Direct Factory Order & Delivery', 'ቀጥታ የፋብሪካ ትዕዛዝ እና መላኪያ')}
                    </h4>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t('Full Name', 'ሙሉ ስም')}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                    />
                    <input
                      type="text"
                      value={clubName}
                      onChange={(e) => setClubName(e.target.value)}
                      placeholder={t(
                        'Club / School / Organization (Optional)',
                        'ክለብ / ትምህርት ቤት / ድርጅት (አማራጭ)',
                      )}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+251 9..."
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                      />
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder={t('City', 'ከተማ')}
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#111315] text-white text-sm font-semibold hover:bg-[#272A30] transition-colors cursor-pointer"
                    >
                      {t('Confirm Order Request', 'የትዕዛዝ ጥያቄውን አረጋግጥ')}
                    </button>
                  </form>
                </>
              )}
            </>
          )}

          {activeDrawer === 'customizer' && (
            <div className="space-y-5">
              <p className="text-sm text-[#555860] leading-relaxed">
                {t(
                  'Configure custom back printing and textile specs applied to items you add to your Wanaw Sport kit bag.',
                  'ወደ ዋናው ስፖርት ቦርሳዎ ለሚጨምሯቸው ማልያዎች የጀርባ ስም፣ ቁጥር እና የጨርቅ ደረጃ ያስተካክሉ።',
                )}
              </p>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#4B4E57] mb-1.5">
                    {t('Player / Team Name', 'የተጫዋች / የቡድን ስም')}
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    value={customization.playerName}
                    onChange={(e) =>
                      onChangeCustomization({
                        ...customization,
                        playerName: e.target.value.toUpperCase(),
                      })
                    }
                    placeholder="e.g. ABEBE"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4B4E57] mb-1.5">
                    {t('Number', 'ቁጥር')}
                  </label>
                  <input
                    type="text"
                    maxLength={2}
                    value={customization.squadNumber}
                    onChange={(e) =>
                      onChangeCustomization({
                        ...customization,
                        squadNumber: e.target.value.replace(/\D/g, ''),
                      })
                    }
                    placeholder="10"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315] text-center"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B4E57] mb-2">
                  {t('Printing Process', 'የህትመት ዘዴ')}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'Sublimation', am: 'ሰብሊሜሽን' },
                      { id: 'Heat-Transfer', am: 'ሙቀት ህትመት' },
                    ] as const
                  ).map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() =>
                        onChangeCustomization({
                          ...customization,
                          printMethod: method.id,
                        })
                      }
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        customization.printMethod === method.id
                          ? 'bg-[#111315] text-white border-[#111315]'
                          : 'bg-white text-[#111315] border-black/15 hover:border-black/35'
                      }`}
                    >
                      {lang === 'am' ? method.am : method.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4B4E57] mb-2">
                  {t('Textile Grade', 'የጨርቅ ደረጃ')}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'Pro Match 160gsm', am: 'ፕሮ ማች 160gsm' },
                      { id: 'Stadium Standard', am: 'መደበኛ ስታዲየም' },
                    ] as const
                  ).map((grade) => (
                    <button
                      key={grade.id}
                      type="button"
                      onClick={() =>
                        onChangeCustomization({
                          ...customization,
                          fabricGrade: grade.id,
                        })
                      }
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        customization.fabricGrade === grade.id
                          ? 'bg-[#111315] text-white border-[#111315]'
                          : 'bg-white text-[#111315] border-black/15 hover:border-black/35'
                      }`}
                    >
                      {lang === 'am' ? grade.am : grade.id}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live jersey back preview card */}
              <div className="rounded-2xl bg-[#141619] text-white p-6 text-center space-y-1">
                <WanawLogo variant="dark" className="h-7 w-auto mx-auto mb-2" />
                <p className="text-[11px] uppercase tracking-[0.14em] text-white/60">
                  {customization.fabricGrade} · {customization.printMethod}
                </p>
                <p
                  className="text-xl font-bold tracking-[0.16em] pt-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {customization.playerName || 'WANAW'}
                </p>
                <p
                  className="text-6xl font-extrabold leading-none tabular-nums text-[#E2B95B]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {customization.squadNumber || '10'}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-[#111315] text-white text-sm font-semibold hover:bg-[#272A30] transition-colors cursor-pointer"
              >
                {t('Apply to Spatial Studio', 'ወደ 3D ስቱዲዮ ተግብር')}
              </button>
            </div>
          )}

          {activeDrawer === 'studio' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8F1D24]">
                  {t(
                    'Built in Africa, Designed to Move the World',
                    'በአፍሪካ ጠቢባን የተሠራ፣ ለዓለም መድረክ የበቃ',
                  )}
                </p>
                <p className="text-sm text-[#374151] leading-relaxed">
                  {lang === 'am' ? (
                    <>
                      <strong>ዋናው ስፖርት (Wanaw Sport)</strong> የ
                      <strong>ሀብቴ ጋርመንት እና ህትመት ኃ.የተ.የግ.ማ</strong> (ከ1996 ዓ.ም
                      ጀምሮ) የስፖርት አልባሳት ብራንድ ሲሆን ለወንዶች፣ ለሴቶች እና ለወጣቶች
                      ዘመናዊ ማልያዎችን በኢትዮጵያ ያመርታል።
                    </>
                  ) : (
                    <>
                      <strong>Wanaw Sport (ዋናው የስፖርት አልባሳት)</strong> is the athletic
                      apparel brand of <strong>Habte Garment &amp; Printing PLC</strong>{' '}
                      (Est. 2004), manufacturing climate-smart, body-mapping kits
                      for men, women, and youth across Ethiopia and worldwide.
                    </>
                  )}
                </p>
              </div>

              <div className="border-t border-b border-black/10 divide-y divide-black/10">
                <div className="py-3 flex items-center justify-between text-sm">
                  <span className="text-[#5F636B] flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    <span>{t('Team Minimum Order', 'ዝቅተኛ የቡድን ትዕዛዝ')}</span>
                  </span>
                  <span
                    className="font-semibold tabular-nums"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {t('15 Kits', '15 ኪቶች')}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between text-sm">
                  <span className="text-[#5F636B]">
                    {t('Textile Engineering', 'የጨርቅ ቴክኖሎጂ')}
                  </span>
                  <span className="font-semibold">
                    {t('Body-Mapping & Moisture-Wicking', 'ቦዲ ማፒንግ እና ላብ አድራቂ')}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between text-sm">
                  <span className="text-[#5F636B]">
                    {t('In-House Capabilities', 'የፋብሪካ አቅም')}
                  </span>
                  <span className="font-semibold">
                    {t(
                      'Sublimation, Silk Screen & Heat-Transfer',
                      'ሰብሊሜሽን፣ ሲልክ ስክሪን እና ሙቀት ህትመት',
                    )}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5F636B]">
                  {t('Showroom & Direct Contacts', 'ማሳያ ሱቅ እና ቀጥታ አድራሻ')}
                </h3>
                <div className="rounded-xl bg-white border border-black/10 p-4 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 mt-0.5 text-[#8F1D24] shrink-0" />
                    <div>
                      <p className="font-semibold text-[#111315]">
                        {t(
                          'Alem Gebre Building · Gerji, Addis Ababa',
                          'ዓለም ገብሬ ሕንፃ · ገርጂ፣ አዲስ አበባ',
                        )}
                      </p>
                      <p className="text-xs text-[#5F636B]">
                        {t(
                          'Ring Road, Gerji Mebrat Hayl (in front of Yekatit Paper Factory), Bole Sub-city Wereda 07 · Regional outlet in Dire Dawa',
                          'ቀለበት መንገድ፣ ገርጂ መብራት ኃይል (የካቲት ወረቀት ፋብሪካ ፊት ለፊት)፣ ቦሌ ክ/ከ ወረዳ 07 · ድሬዳዋ ቅርንጫፍ',
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-[#111315]">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#14532D]" />
                      <span>{t('Hotline 8289', 'መስመር 8289')} · +251 90 183 5855 / +251 90 113 8283</span>
                    </span>
                    <a
                      href="mailto:sales@habtegarment.com"
                      className="underline underline-offset-4"
                    >
                      sales@habtegarment.com
                    </a>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5F636B]">
                  {t('Club & School Volume Tiers', 'የክለብ እና የትምህርት ቤት የብዛት ቅናሾች')}
                </h3>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white border border-black/10 p-3">
                    <p
                      className="text-xs font-semibold text-[#5F636B]"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {t('15–29 Kits', '15–29 ኪቶች')}
                    </p>
                    <p className="text-base font-bold text-[#111315] mt-0.5">-10%</p>
                  </div>
                  <div className="rounded-xl bg-white border border-black/10 p-3">
                    <p
                      className="text-xs font-semibold text-[#5F636B]"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {t('30–99 Kits', '30–99 ኪቶች')}
                    </p>
                    <p className="text-base font-bold text-[#111315] mt-0.5">-15%</p>
                  </div>
                  <div className="rounded-xl bg-white border border-black/10 p-3">
                    <p
                      className="text-xs font-semibold text-[#5F636B]"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {t('100+ Club', '100+ ክለብ')}
                    </p>
                    <p className="text-base font-bold text-[#111315] mt-0.5">
                      {t('Custom', 'ልዩ ዋጋ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

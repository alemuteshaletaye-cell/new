import { useState, type FormEvent } from 'react';
import { Check, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { WanawLogo } from '../components/WanawLogo';

export function ContactPage() {
  const { lang, t } = useLanguage();
  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [topic, setTopic] = useState<'Team Order' | 'Retail & Sizing' | 'Export / Distribution'>('Team Order');
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !emailOrPhone.trim() || !message.trim()) return;
    setTicketId(`WNW-MSG-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <div className="pt-24 pb-20 px-5 sm:px-8 max-w-[1280px] mx-auto space-y-14">
      <div className="max-w-2xl pt-4 space-y-3">
        <WanawLogo variant="light" className="h-11 w-auto" />
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F1D24]">
          {t('Showrooms, Hotline & Direct Support', 'ማሳያ ሱቆች፣ የስልክ መስመር እና ቀጥታ ድጋፍ')}
        </p>
        <h1
          className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#111315] mt-2 leading-[0.98]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {t(
            'Visit Wanaw Sport or Reach Our Addis Ababa Desk',
            'ዋናው ስፖርትን ይጎብኙ ወይም አዲስ አበባ ቢሯችንን ያግኙ',
          )}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left: Showrooms & Contact Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FAF8F4] rounded-2xl border border-black/8 p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#8F1D24]">
              <MapPin className="w-3.5 h-3.5" />
              <span>{t('Main Store & Factory Office', 'ዋና መሸጫ ሱቅ እና ፋብሪካ ቢሮ')}</span>
            </div>
            <h2 className="text-xl font-semibold text-[#111315]">
              {t(
                'Alem Gebre Building · Gerji, Addis Ababa',
                'ዓለም ገብሬ ሕንፃ · ገርጂ፣ አዲስ አበባ',
              )}
            </h2>
            <p className="text-sm text-[#555860] leading-relaxed">
              {t(
                'Ring Road, Gerji Mebrat Hayl (in front of Yekatit Paper Factory), Bole Sub-city, Wereda 07, Addis Ababa, Ethiopia.',
                'ቀለበት መንገድ፣ ገርጂ መብራት ኃይል (የካቲት ወረቀት ፋብሪካ ፊት ለፊት)፣ ቦሌ ክፍለ ከተማ ወረዳ 07፣ አዲስ አበባ፣ ኢትዮጵያ።',
              )}
            </p>
            <div
              className="pt-3 border-t border-black/8 space-y-1.5 text-xs font-medium text-[#111315] tabular-nums"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#14532D]" />
                <span>{t('Hotline: 8289', 'ነፃ የስልክ መስመር፡ 8289')}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#14532D]" />
                <span>+251 90 183 5855 · +251 90 183 6858 · +251 90 113 8283</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#8F1D24]" />
                <a
                  href="mailto:sales@habtegarment.com"
                  className="underline underline-offset-4"
                >
                  sales@habtegarment.com
                </a>
              </p>
            </div>
          </div>

          <div className="bg-[#FAF8F4] rounded-2xl border border-black/8 p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#14532D]">
              <Globe className="w-3.5 h-3.5" />
              <span>{t('Regional Branch & Global Delivery', 'ክልላዊ ቅርንጫፍ እና ዓለም አቀፍ መላኪያ')}</span>
            </div>
            <h2 className="text-xl font-semibold text-[#111315]">
              {t('Dire Dawa Store & Worldwide Export', 'የድሬዳዋ ቅርንጫፍ እና ዓለም አቀፍ ላኪ')}
            </h2>
            <p className="text-sm text-[#555860] leading-relaxed">
              {lang === 'am' ? (
                <>
                  በድሬዳዋ የችርቻሮ ሽያጭ እና የቡድን ትዕዛዝ መረከቢያ እንዲሁም በአፍሪካ፣
                  በአውሮፓ፣ በሰሜን አሜሪካ እና በአውስትራሊያ መደበኛ መላኪያ። ቴሌግራም፡{' '}
                  <strong>@wanawsportwear</strong>።
                </>
              ) : (
                <>
                  Retail stock and team order pickup in Dire Dawa, alongside
                  scheduled deliveries across Africa, Europe, North America, and
                  Australia. Telegram: <strong>@wanawsportwear</strong>.
                </>
              )}
            </p>
          </div>
        </div>

        {/* Right: Direct Inquiry Form */}
        <div className="lg:col-span-7 bg-[#FAF8F4] rounded-2xl border border-black/10 p-6 sm:p-8 flex flex-col justify-between">
          {ticketId ? (
            <div className="py-10 space-y-4">
              <div className="inline-flex items-center gap-2 text-emerald-900 font-semibold text-sm">
                <Check className="w-4 h-4" />
                <span>
                  {t(`Inquiry Received · ${ticketId}`, `መልዕክትዎ ደርሷል · ${ticketId}`)}
                </span>
              </div>
              <h2
                className="text-3xl font-bold text-[#111315]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(`Thank you, ${name}`, `እናመሰግናለን፣ ${name}`)}
              </h2>
              <p className="text-sm text-[#474A52] leading-relaxed max-w-lg">
                {lang === 'am' ? (
                  <>
                    መልዕክትዎ በአዲስ አበባ ቢሯችን (<strong>sales@habtegarment.com</strong>)
                    ደርሷል። በቅርቡ በ<strong>{emailOrPhone}</strong> እናገኝዎታለን።
                  </>
                ) : (
                  <>
                    Your <strong>{topic}</strong> message has been routed to our
                    Addis Ababa desk (<strong>sales@habtegarment.com</strong>). We
                    will reach out at <strong>{emailOrPhone}</strong> shortly.
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => {
                  setTicketId(null);
                  setMessage('');
                }}
                className="text-xs font-semibold text-[#111315] underline underline-offset-4 cursor-pointer"
              >
                {t('Send another message', 'ሌላ መልዕክት ላክ')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2
                  className="text-2xl font-bold text-[#111315]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {t('Send a Direct Message', 'ቀጥታ መልዕክት ይላኩ')}
                </h2>
                <p className="text-xs text-[#5F636B] mt-0.5">
                  {t(
                    'Speak with our team about club kits, showroom fittings, or international delivery.',
                    'ስለ ክለብ ማልያዎች፣ ስለ መሸጫ ሱቅ ልኬት ወይም ስለ ዓለም አቀፍ መላኪያ ያናግሩን።',
                  )}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#474A52] mb-2">
                  {t('Inquiry Topic', 'የመልዕክቱ ርዕስ')}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'Team Order', am: 'የቡድን ትዕዛዝ' },
                      { id: 'Retail & Sizing', am: 'ችርቻሮ እና መጠን' },
                      { id: 'Export / Distribution', am: 'ኤክስፖርት / ስርጭት' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTopic(item.id)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        topic === item.id
                          ? 'bg-[#111315] text-white border-[#111315]'
                          : 'bg-white text-[#111315] border-black/12'
                      }`}
                    >
                      {lang === 'am' ? item.am : item.id}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('Your Full Name', 'ሙሉ ስምዎ')}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                />
                <input
                  type="text"
                  required
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder={t('Phone (+251...) or Email', 'ስልክ (+251...) ወይም ኢሜይል')}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315]"
                />
              </div>

              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t(
                  'Tell us about your team kit count, sizing needs, or delivery city...',
                  'ስለ ቡድንዎ ማልያ ብዛት፣ የመጠን ፍላጎት ወይም መላኪያ ከተማ ይንገሩን...',
                )}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-black/15 focus:outline-none focus:border-[#111315] resize-none"
              />

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#111315] hover:bg-[#25282E] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t('Send Message to Wanaw Sport', 'መልዕክቱን ለዋናው ስፖርት ላክ')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

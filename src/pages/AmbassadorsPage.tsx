import { useState, type FormEvent } from 'react';
import { ArrowRight, Award, Check, Shirt, Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { PageRoute } from '../components/Navbar';
import { WanawLogo } from '../components/WanawLogo';

interface AmbassadorsPageProps {
  onNavigate: (page: PageRoute) => void;
  onTryOnKit: (kitIndex: number) => void;
}

interface AmbassadorProfile {
  id: string;
  code: string;
  name: string;
  nameAm: string;
  roleLine: string;
  roleLineAm: string;
  quote: string;
  quoteAm: string;
  bio: string;
  bioAm: string;
  highlights: { en: string; am: string }[];
  imageUrl: string;
  imageAlt: string;
  imagePosition: string;
  originTag: string;
  originTagAm: string;
  kitIndex: number;
}

const AMBASSADORS: AmbassadorProfile[] = [
  {
    id: 'diouf',
    code: '01',
    name: 'El Hadji Diouf',
    nameAm: 'ኤል ሃጂ ዲዩፍ',
    roleLine: 'CAF Ambassador | African Legend | Global Star',
    roleLineAm: 'የCAF አምባሳደር | የአፍሪካ ኮከብ | ዓለም አቀፍ ተጫዋች',
    quote: 'Wanaw is the future of African football.',
    quoteAm: 'የአፍሪካ እግር ኳስ ነገ በዋናው እጅ ነው።',
    bio: "El Hadji Diouf is the global face of Wanaw's next chapter. From Liverpool to Dakar, Diouf embodies everything we believe: resilience, excellence, identity.",
    bioAm:
      'ኤል ሃጂ ዲዩፍ የዋናው ቀጣይ ምዕራፍ ዓለም አቀፍ ገጽታ ነው። ከሊቨርፑል እስከ ዳካር ዲዩፍ የምናምንበትን ጽናት፣ ብቃት እና ማንነት ይወክላል።',
    highlights: [
      { en: 'CAF Ambassador', am: 'የCAF አምባሳደር' },
      { en: 'African Legend', am: 'የአፍሪካ ታላቅ ተጫዋች' },
      { en: 'Global Star', am: 'ዓለም አቀፍ ኮከብ' },
    ],
    imageUrl: './assets/ambassadors/diouf.jpg',
    imageAlt: 'El Hadji Diouf controlling the ball mid-air in Senegal match action',
    imagePosition: 'object-top',
    originTag: 'Dakar · Global Icon',
    originTagAm: 'ዳካር · ዓለም አቀፍ ኮከብ',
    kitIndex: 0,
  },
  {
    id: 'shimelis',
    code: '02',
    name: 'Shimelis Bekele',
    nameAm: 'ሽመልስ በቀለ',
    roleLine: 'Professional Athlete | Ethiopian National Team Star',
    roleLineAm: 'ፕሮፌሽናል ተጫዋች | የኢትዮጵያ ብሔራዊ ቡድን ኮከብ',
    quote: 'We need a brand that speaks for us. Wanaw is that brand.',
    quoteAm: 'የእኛን ማንነት የሚገልጽ ብራንድ ያስፈልገናል፤ ያም ዋናው ነው።',
    bio: "Captain and leader of Ethiopia's national team for over a decade. One of the most beloved active players in African football. Advocate for youth training, mentorship, and representation.",
    bioAm:
      'ከአስር ዓመታት በላይ የኢትዮጵያ ብሔራዊ ቡድን አምበል እና መሪ። በአፍሪካ እግር ኳስ ከሚወደዱ ተጫዋቾች አንዱና ለወጣቶች ስልጠና እና ውክልና የሚታገል ተምሳሌት።',
    highlights: [
      { en: 'National Team Captain', am: 'የብሔራዊ ቡድን አምበል' },
      { en: '10+ Years Leadership', am: '10+ ዓመት አመራር' },
      { en: 'Youth Advocate', am: 'የወጣቶች ደጋፊ' },
    ],
    imageUrl: './assets/ambassadors/shimeles.jpg',
    imageAlt: 'Shimelis Bekele wearing a navy and electric-blue Wanaw jersey',
    imagePosition: 'object-top',
    originTag: 'Addis Ababa · Walia Captain',
    originTagAm: 'አዲስ አበባ · የዋሊያ አምበል',
    kitIndex: 0,
  },
  {
    id: 'selam',
    code: '03',
    name: 'Selam Zeray',
    nameAm: 'ሰላም ዘራይ',
    roleLine: 'CAF Certified Instructor | Coach & Educator | Tactical Leader',
    roleLineAm: 'የCAF አሰልጣኝ እና አስተማሪ | የታክቲክ መሪ',
    quote:
      'Wanaw understands the demands of performance and delivers beyond them.',
    quoteAm: 'ዋናው የሜዳውን ፈተና ጠንቅቆ ያውቃል፤ ከሚጠበቀውም በላይ ይሠራል።',
    bio: "Head Football Coach of The Liberian Women's National Team. Recognized for advancing women's participation in sports. Regularly trains federation-level referees and youth coaches. Champion for education, equality, and visibility in African sport.",
    bioAm:
      'የላይቤሪያ ሴቶች ብሔራዊ ቡድን ዋና አሰልጣኝ። የሴቶችን የስፖርት ተሳትፎ በማሳደግ የምትታወቅ፣ የፌዴሬሽን ዳኞችንና የወጣት አሰልጣኞችን የምታሰለጥን የስፖርት መሪ።',
    highlights: [
      { en: 'CAF Certified', am: 'የCAF የምስክር ወረቀት' },
      { en: "Women's Advocate", am: 'የሴቶች ስፖርት ደጋፊ' },
      { en: 'Federation Trainer', am: 'የፌዴሬሽን አሰልጣኝ' },
    ],
    imageUrl: './assets/ambassadors/selam.jpg',
    imageAlt: 'Coach Selam Zeray in a Wanaw striped training jersey',
    imagePosition: 'object-top',
    originTag: 'CAF Tactician · Monrovia & Addis',
    originTagAm: 'የCAF አሰልጣኝ · ሞንሮቪያ እና አዲስ',
    kitIndex: 1,
  },
  {
    id: 'ashenafi',
    code: '04',
    name: 'Ashenafi Girma',
    nameAm: 'አሸናፊ ግርማ',
    roleLine:
      'Football Legend | Former National Team Player & Coach | Champion Maker',
    roleLineAm: 'የእግር ኳስ ታላቅ | የቀድሞ ብሔራዊ ተጫዋች እና አሰልጣኝ',
    quote:
      "Wanaw is not just sportswear. It's a movement for African athletes.",
    quoteAm: 'ዋናው ልብስ ብቻ አይደለም፤ የአፍሪካ አትሌቶች የጋራ ጉዞ ነው።',
    bio: "Regarded as one of the best players in Ethiopia's football history. Canada's B coaching license and earlier CAF's C and B coaching licenses. Runs the Ashenafi Girma Soccer Academy in Toronto.",
    bioAm:
      'በኢትዮጵያ እግር ኳስ ታሪክ ውስጥ ካሉ ምርጥ ተጫዋቾች አንዱ። የካናዳ B እና የCAF B/C የአሰልጣኝነት ፈቃድ ያለው ሲሆን በቶሮንቶ የአሸናፊ ግርማ እግር ኳስ አካዳሚን ይመራል።',
    highlights: [
      { en: 'Football Legend', am: 'የእግር ኳስ ኮከብ' },
      { en: 'Academy Founder', am: 'የአካዳሚ መሥራች' },
      { en: 'International Coach', am: 'ዓለም አቀፍ አሰልጣኝ' },
    ],
    imageUrl: './assets/ambassadors/ashenafi.jpg',
    imageAlt: 'Ashenafi Girma portrait in a cobalt-blue Wanaw top',
    imagePosition: 'object-top',
    originTag: 'Ethiopia · Toronto Academy',
    originTagAm: 'ኢትዮጵያ · የቶሮንቶ አካዳሚ',
    kitIndex: 2,
  },
];

const CORE_VALUES = [
  {
    code: '01',
    title: 'Resilience',
    titleAm: 'ጽናት',
    desc: 'Overcoming challenges with determination and strength',
    descAm: 'ተግዳሮቶችን በቁርጠኝነት እና በጥንካሬ ማሸነፍ',
  },
  {
    code: '02',
    title: 'Pride',
    titleAm: 'ኩራት',
    desc: 'Celebrating African heritage and excellence',
    descAm: 'የአፍሪካን ቅርስ እና ብቃት ማክበር',
  },
  {
    code: '03',
    title: 'Leadership',
    titleAm: 'አመራር',
    desc: 'Inspiring the next generation of athletes',
    descAm: 'ቀጣዩን የአትሌቶች ትውልድ ማነሳሳት',
  },
  {
    code: '04',
    title: 'Excellence',
    titleAm: 'ልህቀት',
    desc: 'Setting the highest standards in performance',
    descAm: 'በአፈጻጸም ከፍተኛውን ደረጃ ማስቀመጥ',
  },
] as const;

export function AmbassadorsPage({
  onNavigate,
  onTryOnKit,
}: AmbassadorsPageProps) {
  const { lang, t } = useLanguage();
  const [focusedId, setFocusedId] = useState<string>(AMBASSADORS[0].id);
  const [showPartnerForm, setShowPartnerForm] = useState(false);
  const [partnerName, setPartnerName] = useState('');
  const [partnerRole, setPartnerRole] = useState<
    'Athlete' | 'Coach / Tactician' | 'Academy / Club' | 'Cultural Creator'
  >('Athlete');
  const [partnerContact, setPartnerContact] = useState('');
  const [partnerNotes, setPartnerNotes] = useState('');
  const [partnerSubmittedRef, setPartnerSubmittedRef] = useState<string | null>(
    null,
  );

  const focusedAmbassador =
    AMBASSADORS.find((a) => a.id === focusedId) ?? AMBASSADORS[0];

  const handleSelectSpotlight = (id: string) => {
    setFocusedId(id);
    const el = document.getElementById(`ambassador-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handlePartnerSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!partnerName.trim() || !partnerContact.trim()) return;
    setPartnerSubmittedRef(`WNW-AMB-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  return (
    <div className="pt-16 bg-[#F5F2EC] text-[#111315]">
      {/* Hero Band: LED BY LEGENDS */}
      <section className="bg-[#111315] text-white px-5 sm:px-8 pt-14 pb-16 sm:pt-18 sm:pb-20 border-b border-white/10">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3">
              <WanawLogo variant="dark" className="h-9 w-auto" />
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E2B95B]">
                {t('Wanaw Ambassador Program', 'የዋናው አምባሳደሮች ፕሮግራም')}
              </span>
            </div>

            <h1
              className="text-5xl sm:text-7xl font-extrabold tracking-tight uppercase leading-[0.94]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t('Led by', 'በኮከቦች')}{' '}
              <span className="text-[#E2B95B]">{t('Legends', 'የታጀበ')}</span>
            </h1>

            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl">
              {t(
                'At Wanaw, our ambassadors are more than faces—they are symbols of resilience, pride, and leadership across African sport.',
                'በዋናው አምባሳደሮቻችን ከምስል በላይ ናቸው—በአፍሪካ ስፖርት ውስጥ የጽናት፣ የኩራት እና የአመራር ምልክቶች ናቸው።',
              )}
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {AMBASSADORS.map((amb) => {
              const isSelected = amb.id === focusedAmbassador.id;
              return (
                <button
                  key={amb.id}
                  type="button"
                  onClick={() => handleSelectSpotlight(amb.id)}
                  className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? 'bg-[#8F1D24] border-[#8F1D24] text-white'
                      : 'bg-white/[0.04] border-white/12 text-white/85 hover:bg-white/[0.09]'
                  }`}
                >
                  <img
                    src={amb.imageUrl}
                    alt={amb.imageAlt}
                    className={`w-12 h-12 rounded-lg object-cover ${amb.imagePosition} shrink-0 border border-white/15`}
                  />
                  <div className="min-w-0">
                    <span
                      className="block text-[10px] font-bold tabular-nums text-[#E2B95B]"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {amb.code}
                    </span>
                    <span className="block text-sm font-bold leading-tight truncate">
                      {lang === 'am' ? amb.nameAm : amb.name}
                    </span>
                    <span className="block text-[11px] text-white/65 truncate mt-0.5">
                      {lang === 'am' ? amb.originTagAm : amb.originTag}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ambassador Dossiers Grid */}
      <section className="py-16 sm:py-22 px-5 sm:px-8 bg-[#FAF8F4]">
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/10 pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F1D24]">
                {t('Voices of African Football', 'የአፍሪካ እግር ኳስ ድምጾች')}
              </p>
              <h2
                className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111315] mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {t(
                  'Players, Captains & Tacticians',
                  'ተጫዋቾች፣ አምበሎች እና አሰልጣኞች',
                )}
              </h2>
            </div>
            <p className="text-xs font-medium text-[#555860]">
              {t(
                '04 Official Wanaw Ambassadors · Pan-African & Global Diaspora',
                '04 ይፋዊ የዋናው አምባሳደሮች · በአፍሪካ እና በዓለም ዙሪያ',
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            {AMBASSADORS.map((amb) => {
              const isFocused = amb.id === focusedId;
              return (
                <article
                  key={amb.id}
                  id={`ambassador-${amb.id}`}
                  onClick={() => setFocusedId(amb.id)}
                  className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all cursor-pointer ${
                    isFocused
                      ? 'bg-white border-[#111315] shadow-lg'
                      : 'bg-[#F5F2EC] border-black/10 hover:border-black/30'
                  }`}
                >
                  <div>
                    <div className="relative aspect-[3/2] bg-[#16191D] overflow-hidden border-b border-black/10">
                      <img
                        src={amb.imageUrl}
                        alt={amb.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full object-cover ${amb.imagePosition} transition-transform duration-200 hover:scale-[1.02]`}
                      />
                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
                      <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-3">
                        <span
                          className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E2B95B] tabular-nums"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {amb.code} · {lang === 'am' ? amb.originTagAm : amb.originTag}
                        </span>
                        <WanawLogo variant="dark" className="h-5 w-auto opacity-90 shrink-0" />
                      </div>
                    </div>

                    <div className="p-6 sm:p-8 space-y-5">
                      <div>
                        <h3
                          className="text-3xl sm:text-4xl font-extrabold text-[#111315] leading-tight"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {lang === 'am' ? amb.nameAm : amb.name}
                        </h3>
                        <p className="text-xs font-medium text-[#555860] mt-1">
                          {lang === 'am' ? amb.roleLineAm : amb.roleLine}
                        </p>
                      </div>

                      <blockquote
                        className="text-xl sm:text-2xl font-bold text-[#111315] leading-snug pt-4 border-t border-black/10"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        &ldquo;{lang === 'am' ? amb.quoteAm : amb.quote}&rdquo;
                      </blockquote>

                      <p className="text-sm text-[#474A52] leading-relaxed">
                        {lang === 'am' ? amb.bioAm : amb.bio}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-4 border-t border-black/10 space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                      {amb.highlights.map((h) => (
                        <div
                          key={h.en}
                          className="px-2.5 py-2 rounded-lg bg-[#EDE9E0]/90 text-[11px] font-semibold text-[#111315] text-center truncate"
                          title={lang === 'am' ? h.am : h.en}
                        >
                          {lang === 'am' ? h.am : h.en}
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#555860]">
                        <Award className="w-3.5 h-3.5 text-[#8F1D24]" />
                        <span>{t('Wanaw Official Roster', 'የዋናው ይፋዊ ዝርዝር')}</span>
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTryOnKit(amb.kitIndex);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315] hover:text-[#8F1D24] transition-colors cursor-pointer"
                      >
                        <Shirt className="w-3.5 h-3.5" />
                        <span>{t('Try Signature Kit', 'ማልያውን ይሞክሩ')}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Mission Manifesto Band with Framed Ethiopian Kit Visual */}
      <section className="py-16 sm:py-20 px-5 sm:px-8 bg-[#EDE9E0] border-y border-black/10">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-square rounded-2xl overflow-hidden border border-black/15 shadow-md bg-[#111315]">
              <img
                src="./assets/ambassadors/mission.jpg"
                alt={t(
                  'Presentation of the framed green Ethiopia national Wanaw match jersey',
                  'የተቀረጸ አረንጓዴ የኢትዮጵያ ብሔራዊ ቡድን ዋናው ማልያ ርክክብ',
                )}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F1D24]">
              {t('Our Mission', 'ተልዕኳችን')}
            </p>
            <blockquote
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111315] leading-[1.06]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              &ldquo;
              {t(
                'Each one embodies our mission to elevate African talent, create world-class performance wear, and prove that Africa is ready and built to deliver.',
                'እያንዳንዳቸው የአፍሪካን ተሰጥኦ ከፍ የማድረግ፣ ዓለም አቀፍ ደረጃውን የጠበቀ የስፖርት አልባሳት የመፍጠር እና አፍሪካ ለስኬት ዝግጁ መሆኗን የማሳየት ተልዕኳችንን ይወክላሉ።',
              )}
              &rdquo;
            </blockquote>
            <p className="text-xs font-medium text-[#555860]">
              {t(
                'Official Wanaw national jersey presentation celebrating Ethiopian football and FIFA partnership.',
                'የኢትዮጵያን እግር ኳስ እና የFIFA አጋርነት የሚያከብር ይፋዊ የዋናው ማልያ ርክክብ።',
              )}
            </p>
          </div>
        </div>
      </section>

      {/* What Our Ambassadors Represent */}
      <section className="py-16 sm:py-20 px-5 sm:px-8 bg-[#FAF8F4]">
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8F1D24]">
              {t('Shared Principles', 'የጋራ እሴቶቻችን')}
            </p>
            <h2
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111315] mt-1"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {t(
                'What Our Ambassadors Represent',
                'አምባሳደሮቻችን የሚወክሉት እሴት',
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CORE_VALUES.map((val) => (
              <div
                key={val.title}
                className="bg-[#F5F2EC] rounded-2xl border border-black/10 p-6 flex flex-col justify-between gap-5"
              >
                <span
                  className="text-xs font-bold text-[#8F1D24] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {val.code}
                </span>
                <div>
                  <h3
                    className="text-2xl font-extrabold text-[#111315]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {lang === 'am' ? val.titleAm : val.title}
                  </h3>
                  <p className="text-xs text-[#555860] mt-1.5 leading-relaxed">
                    {lang === 'am' ? val.descAm : val.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* JOIN THE MOVEMENT / Partner With Us Interactive Section */}
      <section className="py-16 sm:py-22 px-5 sm:px-8 bg-[#111315] text-white">
        <div className="max-w-[1280px] mx-auto space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E2B95B]">
                  {t(
                    'Ambassador & Academy Partnerships',
                    'የአምባሳደርነት እና የአካዳሚ አጋርነት',
                  )}
                </p>
                <h2
                  className="text-4xl sm:text-6xl font-extrabold tracking-tight uppercase leading-[0.96]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {t('Join the Movement', 'ከእኛ ጋር ይሰለፉ')}
                </h2>
                <p className="text-sm sm:text-base text-white/75 max-w-xl">
                  {t(
                    'Become part of the Wanaw family. Represent Africa. Deliver excellence.',
                    'የዋናው ቤተሰብ አካል ይሁኑ። አፍሪካን በኩራት ይወክሉ።',
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowPartnerForm((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#8F1D24] hover:bg-[#A6242C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Users className="w-4 h-4" />
                  <span>
                    {showPartnerForm
                      ? t('Hide Partnership Form', 'ቅጹን ደብቅ')
                      : t('Partner With Us', 'ከእኛ ጋር ይስሩ')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('team-orders')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 hover:border-white/55 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t('Order Custom Squad Kits', 'የቡድን ማልያዎችን ይዘዙ')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[3/2] rounded-2xl overflow-hidden border border-white/15 bg-[#1B1E24]">
                <img
                  src="./assets/ambassadors/movement.jpg"
                  alt={t(
                    "Coach Selam Zeray with Liberia Women's National Team staff in Wanaw apparel",
                    'አሰልጣኝ ሰላም ዘራይ ከላይቤሪያ ሴቶች ብሔራዊ ቡድን አባላት ጋር በዋናው አልባሳት',
                  )}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          {showPartnerForm && (
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-6 sm:p-8 max-w-3xl">
              {partnerSubmittedRef ? (
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 text-[#E2B95B] text-sm font-semibold">
                    <Check className="w-4 h-4" />
                    <span>
                      {t(
                        `Ambassador Inquiry Received · ${partnerSubmittedRef}`,
                        `የአጋርነት ጥያቄዎ ደርሷል · ${partnerSubmittedRef}`,
                      )}
                    </span>
                  </div>
                  <p className="text-sm text-white/80 leading-relaxed">
                    {lang === 'am' ? (
                      <>
                        እናመሰግናለን <strong>{partnerName}</strong>። በአዲስ አበባ
                        የሚገኘው የአትሌቶች እና የአጋርነት ግንኙነት ቢሯችን በ
                        <strong>{partnerContact}</strong> ያገኝዎታል።
                      </>
                    ) : (
                      <>
                        Thank you, <strong>{partnerName}</strong> ({partnerRole}
                        ). Our Addis Ababa athlete &amp; partnership relations
                        desk will reach out via <strong>{partnerContact}</strong>.
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setPartnerSubmittedRef(null);
                      setPartnerName('');
                      setPartnerContact('');
                      setPartnerNotes('');
                    }}
                    className="text-xs font-semibold text-white underline underline-offset-4 cursor-pointer"
                  >
                    {t('Submit another inquiry', 'ሌላ ጥያቄ ያስገቡ')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePartnerSubmit} className="space-y-4">
                  <h3
                    className="text-xl font-bold text-white"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {t(
                      'Apply for Wanaw Brand Ambassadorship or Academy Support',
                      'ለዋናው አምባሳደርነት ወይም የአካዳሚ ድጋፍ ያመልክቱ',
                    )}
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        { id: 'Athlete', am: 'አትሌት' },
                        { id: 'Coach / Tactician', am: 'አሰልጣኝ' },
                        { id: 'Academy / Club', am: 'አካዳሚ / ክለብ' },
                        { id: 'Cultural Creator', am: 'የባህል ፈጣሪ' },
                      ] as const
                    ).map((role) => (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => setPartnerRole(role.id)}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          partnerRole === role.id
                            ? 'bg-white text-[#111315] border-white'
                            : 'bg-transparent text-white/80 border-white/20 hover:border-white/45'
                        }`}
                      >
                        {lang === 'am' ? role.am : role.id}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder={t('Full Name / Organization', 'ሙሉ ስም / ድርጅት')}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:border-white"
                    />
                    <input
                      type="text"
                      required
                      value={partnerContact}
                      onChange={(e) => setPartnerContact(e.target.value)}
                      placeholder={t(
                        'Phone / Email / Instagram',
                        'ስልክ / ኢሜይል / ኢንስታግራም',
                      )}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:border-white"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={partnerNotes}
                    onChange={(e) => setPartnerNotes(e.target.value)}
                    placeholder={t(
                      'Share your club, academy, federation, or athletic achievements...',
                      'ስለ ክለብዎ፣ አካዳሚዎ ወይም የስፖርት ስኬትዎ ያጋሩ...',
                    )}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:border-white"
                  />

                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-white hover:bg-[#E2B95B] text-[#111315] text-xs font-bold transition-colors cursor-pointer"
                  >
                    {t('Submit Partnership Request', 'የአጋርነት ጥያቄውን ላክ')}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

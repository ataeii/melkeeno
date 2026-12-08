'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { toast } from 'react-toastify';

const SearchMap = dynamic(() => import('@/components/SearchMap'), { ssr: false });

const fa = (n) => Number(n).toLocaleString('fa-IR');
const toman = (n) => {
  if (!n) return null;
  if (n >= 1e9) return `${fa(+(n / 1e9).toFixed(2))} میلیارد تومان`;
  if (n >= 1e6) return `${fa(Math.round(n / 1e6))} میلیون تومان`;
  return `${fa(n)} تومان`;
};

const EXAMPLES = [
  'آپارتمان حدود ۱۰۰ متری در جنت‌آباد با آسانسور برای اجاره',
  'خرید آپارتمان ۲ خوابه در پونک، تا ۱۵ میلیارد',
  'یک خانه‌ی نقلی برای خانواده‌ی چهار نفره در غرب تهران',
];

const GREETING =
  'من خانه یار هستم. دستیار هوشمند شما برای یافتن خانه. به من بگو دنبال چه خونه ای هستی تا برات پیداش کنم؛ مثلاً: آپارتمان حدود ۱۰۰ متری در جنت‌آباد با آسانسور برای اجاره.';
const REJECT_REASONS = ['گران است', 'محله مناسب نیست', 'متراژ مناسب نیست', 'قدیمی است', 'امکانات کم است', 'عکس‌ها دلچسب نیست'];

const Verdict = ({ v, pct }) => {
  if (v === 'below_market') return <span className='text-xs bg-green-100 text-green-700 rounded-full px-2 py-1'>🟢 زیر قیمت بازار{pct ? ` (${fa(Math.abs(pct))}٪)` : ''}</span>;
  if (v === 'above_market') return <span className='text-xs bg-red-100 text-red-600 rounded-full px-2 py-1'>🔴 بالای قیمت بازار</span>;
  if (v === 'fair') return <span className='text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-1'>⚪️ قیمت منصفانه</span>;
  return null;
};

// ---------------------------------------------------------------- swipe card
const AMENITIES = [
  ['has_parking', 'پارکینگ'], ['has_elevator', 'آسانسور'], ['has_warehouse', 'انباری'],
  ['has_balcony', 'بالکن'], ['has_pool', 'استخر'], ['has_sauna', 'سونا'],
  ['has_jacuzzi', 'جکوزی'], ['is_furnished', 'مبله'],
];

const ago = (iso) => {
  if (!iso) return null;
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (d < 1) return 'امروز';
  if (d < 31) return `${fa(d)} روز پیش`;
  return `${fa(Math.floor(d / 30))} ماه پیش`;
};

// One big card built for a decision at first glance: a full photo gallery on
// one side, every key fact on the other (stacked on phones).
function ListingCard({ unit, index, total, onDecide, disabled }) {
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [img, setImg] = useState(0);
  const start = useRef(null);
  const images = unit.images?.length ? unit.images : [];
  const go = (d) => setImg((i) => (i + d + images.length) % images.length);

  const down = (e) => {
    if (disabled || e.target.closest('[data-nodrag]')) return;
    start.current = { x: e.clientX, y: e.clientY };
    setDrag({ x: 0, y: 0, active: true });
  };
  const move = (e) => {
    if (!start.current) return;
    setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, active: true });
  };
  const up = () => {
    if (!start.current) return;
    const { x, y } = drag;
    start.current = null;
    setDrag({ x: 0, y: 0, active: false });
    if (x > 110) onDecide('contact');
    else if (x < -110) onDecide('reject');
    else if (y < -110) onDecide('later');
  };

  const isBuy = unit.listing_type === 'buy';
  const price = isBuy ? toman(unit.price) : unit.rent ? `${toman(unit.rent)} / ماه` : null;
  const deposit = !isBuy && unit.deposit ? `ودیعه: ${toman(unit.deposit)}` : null;
  const perM2 = isBuy && unit.price_per_m2 ? `متری ${toman(unit.price_per_m2)}` : null;
  const hint = drag.x > 40 ? 'contact' : drag.x < -40 ? 'reject' : drag.y < -40 ? 'later' : null;
  const amenities = AMENITIES.filter(([k]) => unit[k] === 1 || unit[k] === true);
  const missing = AMENITIES.filter(([k]) => k !== 'is_furnished' && unit[k] === 0).slice(0, 3);
  const floorTxt = unit.floor != null ? `طبقه ${fa(unit.floor)}${unit.total_floors ? ` از ${fa(unit.total_floors)}` : ''}` : null;
  const posted = ago(unit.published_at);
  const src = unit.source === 'kilid' ? 'کلید' : unit.source === 'divar' ? 'دیوار' : null;
  const who = unit.advertiser_type === 'owner' ? 'مالک' : unit.advertiser_type === 'office' ? 'مشاور' : unit.agency_name || null;

  const Spec = ({ label, value }) =>
    value ? (
      <div className='bg-gray-50 rounded-lg px-3 py-2 text-center'>
        <div className='text-[11px] text-gray-500'>{label}</div>
        <div className='font-bold text-gray-900 text-sm'>{value}</div>
      </div>
    ) : null;

  return (
    <div
      className='relative select-none touch-pan-y'
      style={{
        transform: `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 30}deg)`,
        transition: drag.active ? 'none' : 'transform .25s',
      }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div className='bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]'>
        {/* ---- gallery ---- */}
        <div className='bg-gray-100 min-w-0' dir='ltr'>
          <div className='relative h-64 sm:h-80 md:h-[26rem]'>
            {images[img] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[img]} alt={unit.title || 'ملک'} draggable={false} className='w-full h-full object-cover' />
            ) : (
              <div className='w-full h-full flex items-center justify-center text-gray-400'>بدون عکس</div>
            )}
            <span className='absolute top-3 left-3 bg-black/60 text-white text-xs rounded-full px-3 py-1' dir='rtl'>
              {fa(index + 1)} از {fa(total)}
            </span>
            {images.length > 1 && (
              <>
                <button data-nodrag type='button' onClick={() => go(-1)} aria-label='قبلی' className='absolute left-2 top-1/2 -translate-y-1/2 bg-black/55 text-white w-9 h-9 rounded-full text-lg'>‹</button>
                <button data-nodrag type='button' onClick={() => go(1)} aria-label='بعدی' className='absolute right-2 top-1/2 -translate-y-1/2 bg-black/55 text-white w-9 h-9 rounded-full text-lg'>›</button>
                <span className='absolute bottom-3 right-3 bg-black/60 text-white text-xs rounded-full px-3 py-1' dir='rtl'>
                  {fa(img + 1)}/{fa(images.length)} عکس
                </span>
              </>
            )}
            {hint && (
              <div dir='rtl' className={`absolute inset-0 flex items-center justify-center text-3xl font-extrabold text-white ${hint === 'contact' ? 'bg-green-600/60' : hint === 'reject' ? 'bg-red-600/60' : 'bg-blue-600/60'}`}>
                {hint === 'contact' ? '📞 اطلاعات تماس' : hint === 'reject' ? '✕ رد' : '🔖 برای بعد ذخیره کن'}
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div data-nodrag className='flex gap-1.5 overflow-x-auto p-2 bg-gray-900/5'>
              {images.map((src2, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={src2}
                  alt=''
                  draggable={false}
                  onClick={() => setImg(i)}
                  className={`h-14 w-20 shrink-0 object-cover rounded-md cursor-pointer border-2 ${i === img ? 'border-blue-600' : 'border-transparent opacity-70'}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* ---- facts ---- */}
        <div className='p-4 space-y-3 min-w-0' dir='rtl'>
          <h3 className='font-bold text-gray-900 leading-snug'>{unit.title || 'ملک'}</h3>
          <div>
            <div className='text-2xl font-extrabold text-blue-700'>{price || 'قیمت توافقی'}</div>
            <div className='text-xs text-gray-500 flex flex-wrap gap-x-3'>
              {perM2 && <span>{perM2}</span>}
              {deposit && <span>{deposit}</span>}
            </div>
          </div>

          <div className='flex flex-wrap items-center gap-2'>
            <Verdict v={unit.price_verdict} pct={unit.price_verdict_pct} />
            {unit.price_range_min && unit.price_range_max && isBuy && (
              <span className='text-xs text-gray-500'>قیمت منصفانه: {toman(unit.price_range_min)} تا {toman(unit.price_range_max)}</span>
            )}
          </div>

          <div className='grid grid-cols-3 gap-2'>
            <Spec label='متراژ' value={unit.area_m2 > 0 ? `${fa(unit.area_m2)} متر` : null} />
            <Spec label='خواب' value={unit.rooms > 0 ? fa(unit.rooms) : null} />
            <Spec label='ساخت' value={unit.year_built > 0 ? fa(unit.year_built) : null} />
            <Spec label='طبقه' value={floorTxt?.replace('طبقه ', '')} />
            <Spec label='محله' value={unit.district} />
            <Spec label='آگهی‌دهنده' value={who} />
          </div>

          {(amenities.length > 0 || missing.length > 0) && (
            <div className='flex flex-wrap gap-1.5 text-xs'>
              {amenities.map(([k, label]) => (
                <span key={k} className='bg-green-50 text-green-700 rounded-full px-2 py-1'>✓ {label}</span>
              ))}
              {missing.map(([k, label]) => (
                <span key={k} className='bg-gray-100 text-gray-500 rounded-full px-2 py-1 line-through'>{label}</span>
              ))}
            </div>
          )}

          {unit.description && <p className='text-xs text-gray-600 leading-6 line-clamp-4'>{unit.description}</p>}

          <div className='flex items-center justify-between text-xs text-gray-400'>
            <span>{[posted && `ثبت: ${posted}`, src && `منبع: ${src}`].filter(Boolean).join(' · ')}</span>
            <Link href={`/properties/listing/${unit.token}`} target='_blank' data-nodrag className='text-blue-600 underline'>
              جزئیات و تحلیل قیمت ↗
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

// --------------------------------------------------------------- paywall card
function Paywall({ status }) {
  const card = status?.card || { number: '6219861810410752', bank: 'بانک سامان (بلو)', owner: 'محمد هادی عطائی' };
  const copy = () => navigator.clipboard?.writeText(card.number).then(() => toast.success('شماره کارت کپی شد'));
  return (
    <div className='bg-white border border-blue-200 rounded-xl p-4 space-y-3 text-sm' dir='rtl'>
      <p className='font-bold text-base'>دوره‌ی رایگان {fa(status?.trialDays || 3)} روزه‌ی شما تمام شد</p>
      <p className='text-gray-700 leading-7'>
        برای ادامه‌ی استفاده از خانه‌یار، اشتراک ماهانه‌ی <b>{fa(status?.price || 100000)} تومان</b> را به شماره کارت زیر واریز کنید، سپس تصویر رسید را از
        {' '}<a href='/contact' className='text-blue-600 underline'>صفحه‌ی تماس</a> برای ما بفرستید (همراه با شماره‌ی موبایل حساب‌تان). اشتراک پس از بررسی فعال می‌شود.
      </p>
      <div className='bg-blue-50 rounded-lg p-3 space-y-1'>
        <div className='font-mono text-lg font-bold tracking-wider text-blue-800' dir='ltr'>{card.number.replace(/(\d{4})(?=\d)/g, '$1 ')}</div>
        <div className='text-gray-700'>{card.bank} — به نام {card.owner}</div>
      </div>
      <button onClick={copy} className='bg-blue-600 text-white rounded-lg px-4 py-2 font-semibold'>کپی شماره کارت</button>
    </div>
  );
}

// ------------------------------------------------------------------- main
export default function AgentApp({ initialQuery = '', heading = null }) {
  const { status: auth } = useSession();
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [deck, setDeck] = useState([]); // shortlist
  const [pos, setPos] = useState(0);
  const [stats, setStats] = useState({ contact: 0, later: 0, reject: 0 });
  const [sending, setSending] = useState(false);
  const [access, setAccess] = useState(null);
  const [paywall, setPaywall] = useState(false);
  const [contact, setContact] = useState(null); // revealed contact for current card
  const [rejectedToken, setRejectedToken] = useState(null);
  const [customReason, setCustomReason] = useState('');
  const [choice, setChoice] = useState(null); // { question, options, message } -- the one multiple-choice question
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'map'
  const endRef = useRef(null);

  const loadStatus = useCallback(() => fetch('/api/agent/status').then((r) => r.json()).then(setAccess).catch(() => {}), []);

  // Resume the latest inquiry after login / reload.
  useEffect(() => {
    if (auth !== 'authenticated') return;
    loadStatus();
    if (initialQuery) return; // a fresh query starts a new inquiry instead of resuming
    fetch('/api/agent/session')
      .then((r) => r.json())
      .then(({ session }) => {
        if (!session) return;
        setSessionId(session.id);
        // earlier messages are deliberately not restored -- only the shortlist is
        const decided = new Set((session.decisions || []).map((d) => d.token));
        const left = (session.shortlist || []).filter((u) => !decided.has(u.token));
        setDeck(left);
        setPos(0);
        const s = { contact: 0, later: 0, reject: 0 };
        (session.decisions || []).forEach((d) => (s[d.action] += 1));
        setStats(s);
      })
      .catch(() => {});
  }, [auth, loadStatus, initialQuery]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [messages, sending]);

  const send = useCallback(
    async (msg, opts = {}) => {
      const { forceNew = false, listingType = null, resend = false } = opts;
      const message = (msg ?? text).trim();
      if (!message) return;
      if (auth !== 'authenticated') {
        toast.info('برای شروع، وارد حساب خود شوید');
        router.push(`/login?callbackUrl=${encodeURIComponent(`/assistant?q=${message}`)}`);
        return;
      }
      setText('');
      setSending(true);
      setChoice(null);
      if (!resend) setMessages((m) => [...m, { role: 'user', content: message }]);
      try {
        const res = await fetch('/api/agent/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: forceNew ? null : sessionId, message, listingType }),
        });
        const data = await res.json();
        if (res.status === 402) {
          setPaywall(true);
          setMessages((m) => m.slice(0, -1));
          setText(message);
          loadStatus();
          return;
        }
        if (!res.ok) throw new Error(data.message);
        if (data.choice) {
          setMessages((m) => [...m, { role: 'assistant', content: data.choice.question }]);
          setChoice({ ...data.choice, message, forceNew });
          return;
        }
        if (data.sessionId) setSessionId(data.sessionId);
        setMessages((m) => [...m, { role: 'assistant', content: data.reply }]);
        if (data.shortlist) {
          setDeck(data.shortlist);
          setPos(0);
          setContact(null);
          setRejectedToken(null);
        }
        loadStatus();
      } catch (e) {
        setMessages((m) => m.slice(0, -1));
        setText(message);
        toast.error(e.message || 'خطا در ارتباط با دستیار');
      } finally {
        setSending(false);
      }
    },
    [auth, text, sessionId, router, loadStatus]
  );

  // The query typed on the home page (or a promo link) arrives as ?q=.
  // Not logged in -> log in first and come back here with the same query.
  const startedRef = useRef(false);
  useEffect(() => {
    if (!initialQuery || startedRef.current || auth === 'loading') return;
    startedRef.current = true;
    if (auth !== 'authenticated') {
      router.replace(`/login?callbackUrl=${encodeURIComponent(`/assistant?q=${initialQuery}`)}`);
      return;
    }
    router.replace('/assistant'); // so a refresh resumes the inquiry instead of re-sending
    send(initialQuery, { forceNew: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth, initialQuery]);

  const pickType = (opt) => {
    const c = choice;
    if (!c) return;
    setMessages((m) => [...m, { role: 'user', content: opt.label }]);
    send(c.message, { forceNew: c.forceNew, listingType: opt.value, resend: true });
  };

  const current = deck[pos];
  const next = () => {
    setContact(null);
    setPos((p) => p + 1);
  };

  const decide = async (action, reason) => {
    if (!current || !sessionId) return;
    const token = current.token;
    const res = await fetch('/api/agent/decision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, token, action, reason }),
    })
      .then((r) => r.json())
      .catch(() => null);
    if (!res?.ok) return toast.error('ثبت انتخاب ممکن نشد');
    setStats((s) => ({ ...s, [action]: s[action] + 1 }));
    if (action === 'contact') {
      setContact(res.contact || {});
      return;
    }
    if (action === 'later') toast.success('در «ذخیره‌شده‌ها» نگه داشتیم');
    setRejectedToken(action === 'reject' ? token : null);
    next();
  };

  const sendReason = async (reason) => {
    const token = rejectedToken;
    setRejectedToken(null);
    setCustomReason('');
    if (!token || !reason.trim()) return;
    fetch('/api/agent/decision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, token, action: 'reject', reason }),
    }).catch(() => {});
    toast.success('ممنون، در انتخاب‌های بعدی کمک می‌کند');
  };

  const newSearch = () => {
    setSessionId(null);
    setMessages([]);
    setDeck([]);
    setPos(0);
    setContact(null);
    setRejectedToken(null);
    setStats({ contact: 0, later: 0, reject: 0 });
  };

  const deckActive = current && !paywall;
  const deckDone = deck.length > 0 && pos >= deck.length;

  return (
    <section id='assistant' className='bg-gradient-to-b from-blue-700 to-blue-900 text-white py-8 min-h-[70vh]' dir='rtl'>
      <div className='max-w-5xl mx-auto px-3'>
        {heading}
        <div className='bg-white text-gray-900 rounded-2xl shadow-2xl p-3 space-y-2'>
          {/* chat */}
          {(
            <div className={`${current && !paywall ? 'max-h-20' : 'max-h-60'} overflow-y-auto space-y-2 pr-1`}>
              {messages.length === 0 && (
              <div className='flex justify-end items-end gap-2'>
                <div className='rounded-2xl rounded-bl-sm px-3 py-2 text-sm leading-7 max-w-[90%] bg-gray-100 text-gray-900'>{GREETING}</div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src='/images/khaneyar-mascot.jpg' alt='' className='h-8 w-8 rounded-full shrink-0 border border-gray-200' />
              </div>
              )}
              {messages.filter((m) => m.role === 'assistant').slice(-1).map((m, i) => (
                <div key={i} className={`flex items-end gap-2 ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`rounded-2xl px-3 py-2 text-sm leading-7 max-w-[85%] ${
                      m.role === 'user' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                    }`}
                  >
                    {m.content}
                  </div>
                  {m.role !== 'user' && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src='/images/khaneyar-mascot.jpg' alt='' className='h-8 w-8 rounded-full shrink-0 border border-gray-200' />
                  )}
                </div>
              ))}
              {choice && (
                <div className='flex flex-wrap justify-end gap-2'>
                  {choice.options.map((o) => (
                    <button key={o.value} onClick={() => pickType(o)} className='bg-blue-600 text-white rounded-full px-4 py-2 text-sm font-semibold hover:bg-blue-700'>
                      {o.label}
                    </button>
                  ))}
                </div>
              )}
              {sending && <div className='text-gray-400 text-sm'>دستیار در حال نوشتن…</div>}
              <div ref={endRef} />
            </div>
          )}

          {/* deck */}
          {deckActive && (
            <div className='space-y-3'>
              {rejectedToken && (
                <div className='bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-2'>
                  <p className='text-sm font-semibold'>دستیار: چرا آن را رد کردید؟ (برای پیشنهاد بهتر)</p>
                  <div className='flex flex-wrap gap-2'>
                    {REJECT_REASONS.map((r) => (
                      <button key={r} onClick={() => sendReason(r)} className='text-xs bg-white border border-gray-300 hover:border-blue-500 rounded-full px-3 py-1'>
                        {r}
                      </button>
                    ))}
                    <button onClick={() => setRejectedToken(null)} className='text-xs text-gray-400 px-2'>بی‌خیال</button>
                  </div>
                  <div className='flex gap-2'>
                    <input
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      placeholder='یا خودتان بنویسید…'
                      maxLength={200}
                      className='flex-1 border border-gray-200 rounded-lg px-3 py-1 text-sm'
                    />
                    <button onClick={() => sendReason(customReason)} className='text-sm bg-blue-600 text-white rounded-lg px-3'>ثبت</button>
                  </div>
                </div>
              )}

              <div className='flex items-center justify-between'>
                <div className='inline-flex rounded-lg border border-gray-200 overflow-hidden text-sm'>
                  <button onClick={() => setViewMode('cards')} className={`px-3 py-1.5 ${viewMode === 'cards' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}>🃏 کارتی</button>
                  <button onClick={() => setViewMode('map')} className={`px-3 py-1.5 ${viewMode === 'map' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}>🗺 نقشه</button>
                </div>
                <span className='text-xs text-gray-500'>{fa(deck.length - pos)} ملک مانده</span>
              </div>

              {viewMode === 'map' && (
                <div className='h-80 rounded-xl overflow-hidden border border-gray-200'>
                  <SearchMap
                    points={deck.slice(pos)}
                    activeToken={current.token}
                    onMarkerClick={(token) => {
                      const i = deck.findIndex((u, idx) => idx >= pos && u.token === token);
                      if (i > pos) {
                        const d = [...deck];
                        const [u] = d.splice(i, 1);
                        d.splice(pos, 0, u);
                        setDeck(d);
                        setContact(null);
                      }
                    }}
                    colorMode='price'
                    fitToPoints
                    bigDots
                  />
                </div>
              )}

              <ListingCard key={current.token} unit={current} index={pos} total={deck.length} onDecide={decide} disabled={!!contact} />

              {contact ? (
                <div className='bg-green-50 border border-green-200 rounded-xl p-4 space-y-2 text-sm'>
                  <p className='font-bold text-green-800'>اطلاعات تماس</p>
                  {contact.advertiserName && <p>آگهی‌دهنده: {contact.advertiserName}</p>}
                  {contact.phone ? (
                    <a href={`tel:${contact.phone}`} className='block text-lg font-bold text-blue-700' dir='ltr'>{contact.phone}</a>
                  ) : (
                    <p className='text-gray-700 leading-7'>
                      شماره‌ی تماس این آگهی در دسترس ما نیست. برای تماس از صفحه‌ی اصلی آگهی در {contact.source === 'kilid' ? 'کلید' : 'دیوار'} استفاده کنید:
                    </p>
                  )}
                  {contact.sourceUrl && (
                    <a href={contact.sourceUrl} target='_blank' rel='noopener noreferrer' className='inline-block bg-blue-600 text-white rounded-lg px-4 py-2 font-semibold'>
                      مشاهده‌ی آگهی در {contact.source === 'kilid' ? 'کلید' : 'دیوار'} ↗
                    </a>
                  )}
                  <button onClick={next} className='block w-full mt-2 border border-gray-300 rounded-lg py-2 font-semibold'>ملک بعدی ←</button>
                </div>
              ) : (
                <div className='grid grid-cols-3 gap-2'>
                  <button onClick={() => decide('reject')} className='bg-red-50 text-red-700 border border-red-200 rounded-xl py-3 font-bold text-sm hover:bg-red-100'>✕ رد می‌کنم</button>
                  <button onClick={() => decide('later')} className='bg-blue-50 text-blue-700 border border-blue-200 rounded-xl py-3 font-bold text-sm hover:bg-blue-100'>🔖 برای بعد ذخیره کن</button>
                  <button onClick={() => decide('contact')} className='bg-green-600 text-white rounded-xl py-3 font-bold text-sm hover:bg-green-700'>📞 اطلاعات تماس</button>
                </div>
              )}
              <p className='text-center text-xs text-gray-400'>می‌توانید کارت را بکشید: چپ = رد · راست = تماس · بالا = بعداً</p>
            </div>
          )}

          {deckDone && !paywall && (
            <div className='text-center space-y-3 py-2'>
              <p className='font-bold'>همه‌ی ۱۰ پیشنهاد را دیدید 🎉</p>
              <p className='text-sm text-gray-600'>
                {fa(stats.contact)} تماس · {fa(stats.later)} ذخیره · {fa(stats.reject)} رد
              </p>
              <div className='flex flex-wrap justify-center gap-2'>
                <Link href='/properties/saved' className='bg-blue-50 text-blue-700 rounded-lg px-4 py-2 text-sm font-semibold'>ذخیره‌شده‌ها</Link>
                <button onClick={newSearch} className='bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-semibold'>جستجوی جدید</button>
              </div>
              <p className='text-xs text-gray-500'>یا زیر بنویسید چه چیزی را عوض کنم تا پیشنهادهای تازه بیاورم.</p>
            </div>
          )}

          {paywall && <Paywall status={access} />}

          {/* input */}
          {!paywall && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className='flex items-center gap-2'
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src='/images/khaneyar-mascot.jpg' alt='خانه‌یار، دستیار هوش مصنوعی جستجوی خانه' width={48} height={48} className='h-12 w-12 rounded-xl shrink-0 border border-gray-200' />
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={500}
                disabled={sending}
                placeholder={messages.length ? 'درخواست بعدی‌تان…' : 'مثلاً: آپارتمان حدود ۱۰۰ متری در جنت‌آباد با آسانسور برای اجاره'}
                className='flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
              <button type='submit' disabled={sending || !text.trim()} className='bg-blue-600 text-white rounded-xl px-5 font-bold disabled:opacity-50'>
                {sending ? '…' : 'بفرست'}
              </button>
            </form>
          )}

          {messages.length === 0 && !paywall && (
            <div className='flex gap-2 overflow-x-auto whitespace-nowrap pb-1'>
              {EXAMPLES.map((ex) => (
                <button key={ex} onClick={() => setText(ex)} className='text-xs bg-blue-50 text-blue-800 rounded-full px-3 py-1.5 hover:bg-blue-100 shrink-0'>{ex}</button>
              ))}
            </div>
          )}

          <div className='flex items-center justify-between text-xs text-gray-500'>
            <span>
              {auth === 'authenticated' && access
                ? access.paid
                  ? `اشتراک فعال تا ${new Date(access.paidUntil).toLocaleDateString('fa-IR')}`
                  : access.trialActive && access.trialEnds
                    ? `دوره‌ی رایگان تا ${new Date(access.trialEnds).toLocaleDateString('fa-IR')}`
                    : access.trialActive
                      ? `${fa(access.trialDays)} روز استفاده‌ی رایگان از اولین جستجو`
                      : 'دوره‌ی رایگان تمام شده است'
                : `${fa(3)} روز استفاده‌ی رایگان با ورود به حساب`}
            </span>
            {messages.length > 0 && <button onClick={newSearch} className='underline'>جستجوی جدید</button>}
          </div>
        </div>
      </div>
    </section>
  );
}

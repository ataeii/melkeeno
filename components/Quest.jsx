'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import TehranMap from '@/components/TehranMap';
import QuestOnboarding from '@/components/QuestOnboarding';
import { REGIONS, districtRegions } from '@/lib/tehranRegions';

const ResultsMap = dynamic(() => import('@/components/ResultsMap'), { ssr: false });
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const STORE = 'khanedade-quest';
const fa = (n) => Number(n).toLocaleString('fa-IR');
const money = (n) => (n >= 1e9 ? `${fa(+(n / 1e9).toFixed(1))} میلیارد` : `${fa(Math.round(n / 1e6))} میلیون`);
const EMPTY = { type: null, vibes: [], regions: [], rooms: 0, budget: null, deposit: null, must: [], note: '' };

const TYPES = [
  { k: 'buy', t: 'می‌خواهم بخرم', s: 'خانه‌ی خودم', e: '🏡' },
  { k: 'rent', t: 'اجاره / رهن', s: 'ماهانه یا رهن کامل', e: '🔑' },
  { k: 'short_term', t: 'اقامت کوتاه', s: 'روزانه، سفر', e: '🧳' },
];
const VIBES = [
  { k: 'quiet', t: 'آرام و پرنور', e: '🌿' }, { k: 'new', t: 'نوساز و مدرن', e: '🏙️' }, { k: 'comfort', t: 'آسانسور و پارکینگ', e: '🚗' },
  { k: 'spacious', t: 'جادار', e: '🛋️' }, { k: 'luxury', t: 'لوکس (استخر، سونا)', e: '💎' }, { k: 'budget', t: 'خوش‌قیمت', e: '💰' },
];
const BUDGET = {
  buy: { min: 1e9, max: 30e9, step: 5e8, def: 8e9, label: 'سقف قیمت خرید' },
  rent: { min: 5e6, max: 150e6, step: 5e6, def: 40e6, label: 'سقف اجاره‌ی ماهانه' },
  short_term: { min: 5e5, max: 10e6, step: 5e5, def: 3e6, label: 'سقف قیمت هر شب' },
};
const DEPOSIT = { min: 5e7, max: 3e9, step: 5e7, def: 5e8 };
const MUST = [['parking', 'پارکینگ', '🅿️', 'has_parking'], ['elevator', 'آسانسور', '🛗', 'has_elevator'], ['warehouse', 'انباری', '📦', 'has_warehouse'], ['balcony', 'بالکن', '🌇', 'has_balcony']];
const NOTES = ['نزدیک مترو', 'مناسب خانواده', 'بازسازی‌شده', 'ویو خوب', 'طبقه‌ی بالا'];
const WORK = ['خواسته‌های تو را به فیلتر جستجو تبدیل می‌کنم', 'در آگهی‌های جمع‌آوری‌شده از دیوار و کلید می‌گردم', 'آگهی‌های تکراری را حذف می‌کنم', 'قیمت هر ملک را با بازار مقایسه می‌کنم', 'بهترین ۱۰ ملک را انتخاب می‌کنم'];

const img = (l) => l?.images?.[0] || l?.image_url || null;
const hideBroken = (e) => { e.currentTarget.style.display = 'none'; };

function Tile({ on, onClick, e, t, s, photo }) {
  return (
    <button onClick={onClick} className={`group relative text-right rounded-2xl border-2 bg-white overflow-hidden transition-all hover:shadow-lg ${on ? 'border-gray-900 shadow-md' : 'border-gray-200'}`}>
      <div className='relative h-24 bg-gray-100 flex items-center justify-center text-5xl'>
        {e}{photo && <img src={photo} alt='' referrerPolicy='no-referrer' onError={hideBroken} className='absolute inset-0 w-full h-full object-cover' />}
        {on && <span className='absolute top-2 right-2 bg-blue-500 text-white rounded-full w-6 h-6 text-sm flex items-center justify-center font-bold'>✓</span>}
      </div>
      <div className='p-3'><div className='font-bold text-gray-900'>{t}</div>{s && <div className='text-xs text-gray-500'>{s}</div>}</div>
    </button>
  );
}

export default function Quest() {
  const router = useRouter();
  const { status } = useSession();
  const [step, setStep] = useState(0);
  const [a, setA] = useState(EMPTY);
  const [photos, setPhotos] = useState({});
  const [rows, setRows] = useState([]);
  const [regionOf, setRegionOf] = useState({});
  const [res, setRes] = useState(null);
  const [workIdx, setWorkIdx] = useState(0);
  const [err, setErr] = useState('');
  const [ob, setOb] = useState(null); // onboarding done? null = unknown
  const [active, setActive] = useState(null);
  const [prev, setPrev] = useState(null); // last search still inside its 90 days
  const topRef = useRef(null);
  const autoLaunch = useRef(false);
  const set = (p) => setA((x) => ({ ...x, ...p }));
  const toggle = (key, v, max = 9) => setA((x) => ({ ...x, [key]: x[key].includes(v) ? x[key].filter((i) => i !== v) : x[key].length < max ? [...x[key], v] : x[key] }));
  const go = (n) => { setStep(n); topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const bud = a.type ? BUDGET[a.type] : null;
  const budget = a.budget ?? bud?.def;
  const deposit = a.deposit ?? DEPOSIT.def;

  // Type-card photos, and the onboarding / saved-answers hand-off after login.
  useEffect(() => { (async () => {
    const p = {};
    for (const t of ['buy', 'rent', 'short_term']) {
      try { const r = await fetch(`${API}/api/listings-page?${new URLSearchParams({ listing_type: t, limit: '1', sort: 'discount' })}`); p[t] = img((await r.json())?.[0]); } catch {}
    }
    setPhotos(p);
  })(); }, []);

  useEffect(() => {
    if (status !== 'authenticated') return;
    (async () => {
      let done = false;
      try { done = (await (await fetch('/api/onboarding')).json()).done; } catch {}
      setOb(done);
      if (done) { try { setPrev((await (await fetch('/api/quest/history')).json()).search); } catch {} }
      let saved = null; try { saved = JSON.parse(sessionStorage.getItem(STORE) || 'null'); } catch {}
      if (saved?.a) { setA(saved.a); setRows([]); autoLaunch.current = !!saved.launch; sessionStorage.removeItem(STORE); }
      if (!done) go(9);
      else if (saved?.launch) run(saved.a);
    })();
  }, [status]);

  // All listings of the chosen type (up to 300): drives region counts and the live match counter.
  useEffect(() => { if (!a.type) return; let dead = false; (async () => {
    try {
      const coords = await (await fetch(`${API}/api/district-coords`)).json();
      const all = [];
      for (let off = 0; off < 300; off += 100) {
        const r = await fetch(`${API}/api/listings-page?${new URLSearchParams({ listing_type: a.type, limit: '100', offset: String(off), sort: 'discount' })}`);
        const page = await r.json(); all.push(...page); if (page.length < 100) break;
      }
      if (!dead) { setRegionOf(districtRegions(coords)); setRows(all); }
    } catch {}
  })(); return () => { dead = true; }; }, [a.type]);

  const stats = useMemo(() => {
    const s = {};
    for (const l of rows) {
      const k = regionOf[(l.district || '').trim()]; if (!k) continue;
      s[k] ||= { n: 0, by: {} }; s[k].n++; s[k].by[l.district] = (s[k].by[l.district] || 0) + 1;
    }
    for (const v of Object.values(s)) v.tops = Object.entries(v.by).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([d]) => d);
    return s;
  }, [rows, regionOf]);

  const count = useMemo(() => {
    if (!rows.length) return null;
    return rows.filter((l) => {
      const p = l.price || l.rent;
      if (step >= 5 && budget && p && p > budget) return false;
      if (a.type === 'rent' && step >= 5 && l.deposit != null && l.deposit > deposit) return false;
      if (a.rooms && !(l.rooms >= a.rooms)) return false;
      if (a.regions.length && !a.regions.includes(regionOf[(l.district || '').trim()])) return false;
      return a.must.every((m) => l[MUST.find((x) => x[0] === m)[3]]);
    }).length;
  }, [rows, a, budget, deposit, regionOf, step]);

  const filtersOf = (ans) => {
    const b = ans.budget ?? BUDGET[ans.type]?.def;
    return { listing_type: ans.type, ...(ans.rooms ? { min_rooms: ans.rooms } : {}), ...(b ? { max_price: b } : {}), ...(ans.must.length ? { amenities: ans.must.join(',') } : {}) };
  };

  // Login required: remember the answers, send the visitor to sign in, resume afterwards.
  function launch() {
    if (status !== 'authenticated') {
      try { sessionStorage.setItem(STORE, JSON.stringify({ a, launch: true })); } catch {}
      router.push(`/login?callbackUrl=${encodeURIComponent('/')}`);
      return;
    }
    if (ob === false) { try { sessionStorage.setItem(STORE, JSON.stringify({ a, launch: true })); } catch {} go(9); return; }
    run(a);
  }

  async function run(ans) {
    go(7); setErr(''); setRes(null); setWorkIdx(0); setActive(null);
    const tick = setInterval(() => setWorkIdx((i) => Math.min(i + 1, WORK.length - 1)), 1300);
    try {
      let extra = {};
      if (ans.note.trim()) extra = await (await fetch('/api/quest/note', { method: 'POST', body: JSON.stringify({ text: ans.note }) })).json();
      const body = { answers: ans, filters: { ...filtersOf(ans), q: extra.q || undefined }, criteria: { max_deposit: ans.type === 'rent' ? (ans.deposit ?? DEPOSIT.def) : undefined }, vibes: ans.vibes, regions: ans.regions, districts: extra.district ? [extra.district] : [] };
      const [resp] = await Promise.all([fetch('/api/quest/search', { method: 'POST', body: JSON.stringify(body) }), new Promise((ok) => setTimeout(ok, 6800))]);
      const r = await resp.json();
      if (resp.status === 401) { sessionStorage.setItem(STORE, JSON.stringify({ a: ans, launch: true })); router.push(`/login?callbackUrl=${encodeURIComponent('/')}`); return; }
      if (resp.status === 403 && r.onboarding) { setOb(false); sessionStorage.setItem(STORE, JSON.stringify({ a: ans, launch: true })); go(9); return; }
      if (!resp.ok) throw new Error(r.message || 'خطا');
      setRes(r); setWorkIdx(WORK.length); setTimeout(() => go(8), 700);
    } catch (e) { setErr(e.message || 'خطا'); } finally { clearInterval(tick); }
  }

  const pct = Math.round((Math.min(step, 7) / 7) * 100);
  const Next = ({ label, onClick, ok = true }) => (
    <button disabled={!ok} onClick={onClick} className='mt-8 w-full sm:w-auto sm:px-14 bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-40 font-bold text-lg rounded-xl py-3.5 transition-colors'>{label}</button>
  );
  const Q = ({ children, hint }) => (<div className='mb-6'><h2 className='text-2xl sm:text-3xl font-extrabold text-gray-900 leading-snug'>{children}</h2>{hint && <p className='mt-2 text-gray-500 text-sm'>{hint}</p>}</div>);
  const Counter = ({ big }) => (<div className={`inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 py-2 font-semibold text-gray-800 ${big ? 'mt-4' : 'mt-5'}`}>🎯 {count === null ? '…' : count === 0 ? 'ملکی دقیقاً مطابق نیست؛ نزدیک‌ترین‌ها را می‌آورم' : `${fa(count)} ملک دقیقاً مطابق است؛ بقیه‌ی نزدیک‌ترین‌ها را هم می‌آورم`}</div>);

  return (
    <div ref={topRef} dir='rtl' className='scroll-mt-16 min-h-[calc(100vh-64px)] bg-white text-gray-900'>
      {step > 0 && step < 8 && <div className='h-1 bg-gray-100'><div className='h-full bg-blue-500 transition-all duration-500' style={{ width: `${pct}%` }} /></div>}
      <div className={`${step === 8 ? 'max-w-6xl' : 'max-w-4xl'} mx-auto px-4 py-8 sm:py-12`}>
        {step === 0 && (
          <div className='text-center py-10'>
            <div className='text-6xl mb-4'>🏠</div>
            <h1 className='text-3xl sm:text-5xl font-extrabold leading-tight'>خانه‌ی مناسبت را<br /><span className='text-blue-500'>ایجنت خانه‌یار</span> پیدا می‌کند</h1>
            <p className='mt-5 text-lg text-gray-600 max-w-xl mx-auto'>به چند سؤال تصویری جواب بده. ایجنت ما در آگهی‌های دیوار و کلید می‌گردد، قیمت‌ها را با بازار می‌سنجد و ۱۰ ملک مناسب را روی لیست و نقشه نشانت می‌دهد.</p>
            <div className='mt-5 flex justify-center gap-2 text-sm flex-wrap'>{['⏱ کمتر از ۲ دقیقه', '🖼 بدون تایپ', '🤖 جستجوی ایجنتی'].map((x) => <span key={x} className='border border-gray-200 rounded-full px-3 py-1 text-gray-700'>{x}</span>)}</div>
            <Next label='شروع کنیم' onClick={() => go(1)} />
            {prev?.items?.length > 0 && (<div className='mt-6 max-w-md mx-auto border border-gray-200 rounded-2xl p-4 text-right'>
              <div className='font-bold'>جستجوی قبلی‌ات هنوز اینجاست</div>
              <div className='text-sm text-gray-500 mt-1'>{fa(prev.items.length)} ملک · {fa(prev.saved.length)} ذخیره‌شده · تا ۹۰ روز در پروفایلت نگه‌داری می‌شود</div>
              <button onClick={() => { setA(prev.answers || EMPTY); setRes({ id: prev.id, items: prev.items, sources: {}, considered: prev.items.length, exactCount: 0, closest: false, resumed: true, saved: prev.saved }); go(8); }} className='mt-3 border border-gray-900 rounded-xl px-5 py-2 font-semibold hover:bg-gray-50'>ادامه‌ی جستجو</button></div>)}
          </div>
        )}

        {step === 1 && (<><Q>اول بگو دنبال چی هستی؟</Q>
          <div className='grid sm:grid-cols-3 gap-4'>{TYPES.map((t) => <Tile key={t.k} {...t} photo={photos[t.k]} on={a.type === t.k} onClick={() => { set({ type: t.k, budget: null, regions: [] }); setTimeout(() => go(2), 250); }} />)}</div></>)}

        {step === 2 && (<><Q hint='تا ۳ تا انتخاب کن؛ فقط برای مرتب‌کردن بهترین‌ها استفاده می‌شود'>کدام حال‌وهوا به دلت می‌نشیند؟</Q>
          <div className='grid grid-cols-2 sm:grid-cols-3 gap-4'>{VIBES.map((v) => <Tile key={v.k} {...v} on={a.vibes.includes(v.k)} onClick={() => toggle('vibes', v.k, 3)} />)}</div>
          <Next label={a.vibes.length ? 'ادامه' : 'فرقی نمی‌کند، ادامه'} onClick={() => go(3)} /></>)}

        {step === 3 && (<><Q hint='روی نقشه بزن؛ می‌توانی تا ۴ ناحیه انتخاب کنی'>کدام قسمت تهران؟</Q>
          <div className='max-w-3xl mx-auto'><TehranMap selected={a.regions} onToggle={(k) => toggle('regions', k, 4)} stats={stats} /></div>
          <div className='mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2'>{REGIONS.map((r) => (
            <button key={r.key} onClick={() => toggle('regions', r.key, 4)} className={`text-right rounded-xl border-2 px-3 py-2 transition-all ${a.regions.includes(r.key) ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}>
              <div className='flex justify-between font-bold text-sm'><span>{r.label}</span><span className='text-xs text-gray-500 font-normal'>{stats[r.key] ? `${fa(stats[r.key].n)} آگهی` : '—'}</span></div>
              {stats[r.key]?.tops?.length > 0 && <div className='text-xs text-gray-500 mt-0.5 line-clamp-1'>{stats[r.key].tops.join('، ')}</div>}
            </button>))}</div>
          <Next label={a.regions.length ? 'ادامه' : 'همه‌جا بگرد'} onClick={() => go(4)} /></>)}

        {step === 4 && (<><Q>چند اتاق خواب لازم داری؟</Q>
          <div className='grid grid-cols-4 gap-3'>{[[1, '🛏'], [2, '🛏🛏'], [3, '🛏🛏🛏'], [4, '🏰']].map(([n, e]) => (
            <button key={n} onClick={() => set({ rooms: a.rooms === n ? 0 : n })} className={`rounded-2xl border-2 py-6 font-bold transition-all ${a.rooms === n ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}><div className='text-2xl'>{e}</div><div className='text-lg mt-1'>{fa(n)}{n === 4 ? '+' : ''} خواب</div></button>))}</div>
          <Next label={a.rooms ? 'ادامه' : 'فرقی نمی‌کند'} onClick={() => go(5)} /></>)}

        {step === 5 && bud && (<><Q hint={a.type === 'rent' ? 'هم رهن (پول پیش) و هم اجاره‌ی ماهانه را مشخص کن؛ اگر رهن کامل می‌خواهی اجاره را روی کمترین مقدار بگذار' : undefined}>بودجه‌ات چقدر است؟</Q>
          <div className='space-y-4'>
          {a.type === 'rent' && (
            <div className='border border-gray-200 rounded-3xl p-6 shadow-sm'>
              <div className='text-sm text-gray-500'>سقف رهن (ودیعه / پول پیش)</div>
              <div className='text-4xl font-extrabold my-2'>{money(deposit)} <span className='text-lg font-semibold text-gray-500'>تومان</span></div>
              <input type='range' min={DEPOSIT.min} max={DEPOSIT.max} step={DEPOSIT.step} value={deposit} onChange={(e) => set({ deposit: +e.target.value })} className='w-full accent-blue-500 h-3' dir='ltr' />
              <div className='flex justify-between text-xs text-gray-500 mt-1' dir='ltr'><span>{money(DEPOSIT.min)}</span><span>{money(DEPOSIT.max)}</span></div>
            </div>)}
          <div className='border border-gray-200 rounded-3xl p-6 shadow-sm'>
            <div className='text-sm text-gray-500'>{bud.label}</div>
            <div className='text-4xl font-extrabold my-2'>{money(budget)} <span className='text-lg font-semibold text-gray-500'>تومان</span></div>
            <input type='range' min={bud.min} max={bud.max} step={bud.step} value={budget} onChange={(e) => set({ budget: +e.target.value })} className='w-full accent-blue-500 h-3' dir='ltr' />
            <div className='flex justify-between text-xs text-gray-500 mt-1' dir='ltr'><span>{money(bud.min)}</span><span>{money(bud.max)}</span></div>
            <Counter big />
          </div></div><Next label='ادامه' onClick={() => go(6)} /></>)}

        {step === 6 && (<><Q hint='این‌ها شرط حتمی هستند'>چه امکاناتی حتماً باید داشته باشد؟</Q>
          <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>{MUST.map(([k, t, e]) => (
            <button key={k} onClick={() => toggle('must', k)} className={`rounded-2xl border-2 py-5 font-bold transition-all ${a.must.includes(k) ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}><div className='text-3xl'>{e}</div>{t}</button>))}</div>
          <div className='mt-6'><div className='text-sm text-gray-500 mb-2'>چیز دیگری هم هست؟ (اختیاری)</div>
            <input value={a.note} onChange={(e) => set({ note: e.target.value })} placeholder='مثلاً: نزدیک مترو و مدرسه، ویو به کوه…' className='w-full rounded-xl border-2 border-gray-200 focus:border-gray-900 px-5 py-3 outline-none' />
            <div className='flex flex-wrap gap-2 mt-3'>{NOTES.map((n) => <button key={n} onClick={() => set({ note: a.note ? `${a.note}، ${n}` : n })} className='border border-gray-200 hover:border-gray-900 rounded-full px-3 py-1 text-sm'>+ {n}</button>)}</div></div>
          <Counter />
          <Next label={status === 'authenticated' ? 'ایجنت را به کار بینداز ✨' : 'ورود و شروع جستجو ✨'} onClick={launch} />
          {status !== 'authenticated' && <p className='text-xs text-gray-500 mt-2'>برای دیدن نتایج، با شماره‌ی موبایل وارد می‌شوی؛ پاسخ‌هایت حفظ می‌شود.</p>}</>)}

        {step === 7 && (
          <div className='text-center py-10'>
            <div className='text-6xl mb-3 animate-pulse'>🤖</div>
            <h2 className='text-2xl font-extrabold mb-6'>ایجنت خانه‌یار در حال جستجوست…</h2>
            <ul className='max-w-md mx-auto text-right space-y-3'>{WORK.map((w, i) => (
              <li key={w} className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-all duration-500 ${i <= workIdx ? 'border-gray-200 bg-gray-50 opacity-100' : 'border-transparent opacity-30'}`}>
                <span className='w-6 text-center'>{i < workIdx || workIdx === WORK.length ? '✅' : i === workIdx ? <span className='inline-block animate-spin'>⏳</span> : '•'}</span>{w}</li>))}</ul>
            {err && <div className='mt-6 bg-red-50 text-red-700 rounded-xl p-3'>{err} <button className='underline mr-2' onClick={() => run(a)}>تلاش دوباره</button></div>}
          </div>
        )}

        {step === 8 && res && <Results key={res.id || 'r'} res={res} a={a} active={active} setActive={setActive} onRestart={() => { setRes(null); setA(EMPTY); go(1); }} />}
        {step === 9 && <QuestOnboarding onDone={() => { setOb(true); let s = null; try { s = JSON.parse(sessionStorage.getItem(STORE) || 'null'); } catch {} if (s?.a) { sessionStorage.removeItem(STORE); setA(s.a); run(s.a); } else go(1); }} />}
      </div>
      {step > 1 && step < 7 && <div className='text-center pb-6'><button onClick={() => go(step - 1)} className='text-gray-500 hover:text-gray-900 text-sm underline'>← مرحله‌ی قبل</button></div>}
    </div>
  );
}


const REJECT_REASONS = [['expensive', 'خیلی گران است'], ['small', 'کوچک است'], ['area', 'محله‌اش را نمی‌خواهم'], ['parking', 'پارکینگ ندارد'], ['elevator', 'آسانسور ندارد'], ['old', 'قدیمی است'], ['photos', 'ظاهرش را دوست ندارم'], ['other', 'دلیل دیگر']];
const SAVE_REASONS = [['price', 'قیمتش'], ['location', 'محله‌اش'], ['size', 'متراژش'], ['features', 'امکاناتش'], ['look', 'ظاهرش']];
const TIER = (l) => (l.exact ? ['مطابق کامل', 'bg-green-600 text-white'] : l.match >= 75 ? ['تطابق خوب', 'bg-green-50 text-green-700'] : l.match >= 55 ? ['نزدیک به خواسته', 'bg-amber-50 text-amber-800'] : ['تا حدی نزدیک', 'bg-gray-100 text-gray-600']);
const PRIVACY = 'پاسخ دادن اختیاری است؛ ولی از پاسخ تو برای پیدا کردن خانه‌های بهتر برای خودت استفاده می‌کنیم. همه‌ی پاسخ‌ها تا ۹۰ روز در پروفایلت نگه‌داری می‌شود.';

function Modal({ children, onClose }) {
  return (
    <div className='fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40' onClick={onClose}>
      <div className='bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto' dir='rtl' onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function ReasonPicker({ list, onSubmit, submitLabel, skipLabel, onSkip }) {
  const [reason, setReason] = useState('');
  const [text, setText] = useState('');
  return (
    <>
      <div className='flex flex-wrap gap-2 mt-4'>{list.map(([k, l]) => (
        <button key={k} onClick={() => setReason(reason === k ? '' : k)} className={`rounded-full border-2 px-3 py-1.5 text-sm font-semibold transition-all ${reason === k ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-400'}`}>{l}</button>))}</div>
      <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder='اگر دوست داری با کلمه‌های خودت بنویس (اختیاری)' className='w-full mt-4 rounded-xl border-2 border-gray-200 focus:border-gray-900 px-4 py-2.5 outline-none text-sm' />
      <div className='flex gap-2 mt-5'>
        <button onClick={() => (reason || text ? onSubmit(reason, text) : onSkip())} className='flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl py-2.5'>{reason || text ? submitLabel : skipLabel}</button>
        <button onClick={onSkip} className='border border-gray-300 rounded-xl px-4 py-2.5 text-gray-600'>انصراف</button>
      </div>
      <p className='text-xs text-gray-400 mt-3 leading-6'>{PRIVACY}</p>
    </>
  );
}

// Photo carousel: arrows, dots, swipe. Broken images are skipped; with no working photo nothing renders.
function Gallery({ images }) {
  const [bad, setBad] = useState(new Set());
  const [i, setI] = useState(0);
  const touch = useRef(null);
  useEffect(() => { // find dead photo URLs up front so the counter and dots only count photos that load
    (images || []).forEach((u) => { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.onerror = () => setBad((s) => new Set(s).add(u)); im.src = u; });
  }, [(images || []).join('|')]);
  const good = (images || []).filter((u) => !bad.has(u));
  if (!good.length) return (
    <div className='h-24 bg-gray-50 flex items-center justify-center gap-2 text-gray-400 text-xs border-b border-gray-100'>
      <span className='text-2xl'>🏠</span><span>عکس این آگهی دیگر در دسترس نیست؛ عکس‌ها را در آگهی اصلی ببینید</span>
    </div>);
  const n = good.length, cur = Math.min(i, n - 1);
  const go = (d, e) => { e?.stopPropagation(); setI((cur + d + n) % n); };
  return (
    <div className='relative h-52 bg-gray-100 select-none' onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - (touch.current ?? 0); if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
      <img key={good[cur]} src={good[cur]} alt={`عکس ${fa(cur + 1)} از ${fa(n)}`} referrerPolicy='no-referrer' onError={() => setBad((s) => new Set(s).add(good[cur]))} className='w-full h-full object-cover' />
      {n > 1 && (<>
        <button onClick={(e) => go(1, e)} aria-label='عکس بعدی' className='absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow text-xl flex items-center justify-center hover:bg-white'>‹</button>
        <button onClick={(e) => go(-1, e)} aria-label='عکس قبلی' className='absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow text-xl flex items-center justify-center hover:bg-white'>›</button>
        <span className='absolute bottom-2 left-2 bg-black/60 text-white text-xs rounded-full px-2 py-0.5'>{fa(cur + 1)}/{fa(n)}</span>
        <div className='absolute bottom-2 inset-x-0 flex justify-center gap-1' dir='ltr'>{good.slice(0, 8).map((u, k) => <span key={u} className={`h-1.5 rounded-full transition-all ${k === cur ? 'w-4 bg-white' : 'w-1.5 bg-white/60'}`} />)}</div>
      </>)}
    </div>
  );
}

const agoFa = (v) => {
  if (!v) return null;
  const d = typeof v === 'number' ? new Date(v < 1e12 ? v * 1000 : v) : new Date(v);
  if (isNaN(d)) return null;
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  return days < 0 ? null : days === 0 ? 'امروز' : days < 31 ? `${fa(days)} روز پیش` : days < 365 ? `${fa(Math.round(days / 30))} ماه پیش` : null;
};

// The facts a person needs to approve or reject a home at a glance.
function Facts({ l }) {
  const p = l.price || l.rent || 0;
  const ppm = l.listing_type === 'buy' ? (l.price_per_m2 || (p && l.area_m2 ? p / l.area_m2 : 0)) : 0;
  const pct = l.price_verdict_pct ? Math.abs(Math.round(l.price_verdict_pct)) : null;
  const verdict = l.price_verdict === 'below_market' ? [`${pct ? fa(pct) + '٪ ' : ''}زیر قیمت بازار محله`, 'text-green-700 bg-green-50']
    : l.price_verdict === 'above_market' ? [`${pct ? fa(pct) + '٪ ' : ''}بالاتر از بازار محله`, 'text-red-700 bg-red-50']
    : l.price_verdict === 'fair' ? ['قیمت نزدیک بازار محله', 'text-gray-700 bg-gray-100'] : null;
  const cells = [
    ['متراژ', l.area_m2 ? `${fa(l.area_m2)} متر` : null],
    ['خواب', l.rooms != null ? fa(l.rooms) : null],
    ['طبقه', l.floor != null ? `${fa(l.floor)}${l.total_floors ? ' از ' + fa(l.total_floors) : ''}` : null],
    ['سال ساخت', l.year_built ? fa(l.year_built).replace(/٬/g, '') : null],
    ['هر متر', ppm ? `${money(ppm)}` : null],
    ['آگهی', agoFa(l.published_at)],
  ].filter(([, v]) => v);
  const am = [['پارکینگ', l.has_parking, '🅿️'], ['آسانسور', l.has_elevator, '🛗'], ['انباری', l.has_warehouse, '📦'], ['بالکن', l.has_balcony, '🌇']];
  return (
    <div className='mt-3'>
      {verdict && <div className={`text-xs font-bold rounded-lg px-2.5 py-1.5 mb-2 ${verdict[1]}`}>{verdict[0]}{l.price_range_min && l.price_range_max ? ` · بازه‌ی معمول ${money(l.price_range_min)} تا ${money(l.price_range_max)}` : ''}</div>}
      {cells.length > 0 && <dl className='grid grid-cols-3 gap-x-2 gap-y-2 text-center'>{cells.map(([k, v]) => (
        <div key={k} className='bg-gray-50 rounded-lg py-1.5'><dd className='font-bold text-sm text-gray-900'>{v}</dd><dt className='text-[11px] text-gray-500'>{k}</dt></div>))}</dl>}
      <div className='mt-2 flex flex-wrap gap-1.5'>{am.map(([k, on, e]) => (
        <span key={k} className={`text-xs rounded-full px-2 py-0.5 border ${on ? 'border-green-200 bg-green-50 text-green-700 font-semibold' : 'border-gray-200 text-gray-400 line-through'}`}>{e} {k}</span>))}
        {(l.has_pool || l.has_sauna || l.has_jacuzzi) && <span className='text-xs rounded-full px-2 py-0.5 border border-purple-200 bg-purple-50 text-purple-700 font-semibold'>💎 {[l.has_pool && 'استخر', l.has_sauna && 'سونا', l.has_jacuzzi && 'جکوزی'].filter(Boolean).join('، ')}</span>}
      </div>
      {l.description && <p className='mt-2 text-xs text-gray-500 leading-6 line-clamp-3'>{l.description}</p>}
      <div className='mt-2 text-[11px] text-gray-400'>{l.advertiser_type === 'owner' ? 'آگهی از طرف مالک' : l.advertiser_type === 'agency' || l.agency_name ? `آگهی از طرف مشاور${l.agency_name ? ' · ' + l.agency_name : ''}` : ''}</div>
    </div>
  );
}

export function Results({ res, a, active, setActive, onRestart }) {
  const [items, setItems] = useState(res.items);
  const [saved, setSaved] = useState(new Set(res.saved || []));
  const [sheet, setSheet] = useState(null); // { token, kind: 'reject' | 'save' | 'contact', contact? }
  const [view, setView] = useState('all');
  const [note, setNote] = useState('');
  const dv = { buy: 'buy-apartment', rent: 'rent-apartment', short_term: 'rent-temporary' }[a.type] || 'buy-apartment';
  const shown = view === 'saved' ? items.filter((l) => saved.has(l.token)) : items;
  const refs = useRef({});
  const pick = (token) => { setActive(token); refs.current[token]?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const approx = shown.some((l) => l.approxPos);
  const numberOf = (token) => items.findIndex((x) => x.token === token) + 1;

  async function post(path, body) {
    try { const r = await fetch(path, { method: 'POST', body: JSON.stringify({ id: res.id, ...body }) }); return r.ok ? await r.json() : null; } catch { return null; }
  }
  const send = (body) => post('/api/quest/feedback', body);

  async function toggleSave(l) {
    if (saved.has(l.token)) { setSaved((s) => { const n = new Set(s); n.delete(l.token); return n; }); send({ token: l.token, action: 'unsave' }); return; }
    setSaved((s) => new Set(s).add(l.token));
    send({ token: l.token, action: 'save' });
    setSheet({ token: l.token, kind: 'save' });
  }
  async function openContact(l) {
    setSheet({ token: l.token, kind: 'contact', loading: true });
    setSaved((s) => new Set(s).add(l.token)); // asking for the number is a strong "I like it"
    const r = await post('/api/quest/contact', { token: l.token });
    setSheet({ token: l.token, kind: 'contact', contact: r?.contact || { phone: null, sourceUrl: l.url, source: l.source }, failed: !r });
  }
  async function submitWhy(reason, text) {
    const { token, kind } = sheet; setSheet(null);
    if (reason || text) send({ token, action: 'save', reason, text });
    if (kind === 'contact') { setNote('ممنون! نظرت را برای پیشنهادهای بهتر ذخیره کردم.'); setTimeout(() => setNote(''), 3500); }
  }
  async function submitReject(reason, text) {
    const { token } = sheet; setSheet(null);
    const idx = items.findIndex((x) => x.token === token);
    setItems((xs) => xs.filter((x) => x.token !== token));
    setNote('دارم یک جایگزین بهتر پیدا می‌کنم…');
    const r = await send({ token, action: 'reject', reason, text });
    if (r?.replacement) setItems((xs) => { const n = [...xs]; n.splice(Math.min(idx, n.length), 0, r.replacement); return n; });
    setNote(r?.replacement ? 'ملک جدیدی جایگزین شد؛ پیشنهادها را با نظر تو دقیق‌تر کردم.' : 'ملک دیگری برای جایگزینی پیدا نشد.');
    setTimeout(() => setNote(''), 4000);
  }
  const cur = sheet && items.find((x) => x.token === sheet.token);

  return (
    <div>
      <div className='flex flex-wrap items-end justify-between gap-3 mb-1'>
        <div>
          <h2 className='text-2xl sm:text-3xl font-extrabold'>{items.length ? (res.closest ? `${fa(items.length)} ملک نزدیک به خواسته‌ات` : `${fa(items.length)} ملک مناسب برایت پیدا کردم`) : 'ملکی پیدا نشد'}</h2>
          <p className='text-gray-500 mt-1 text-sm'>
            {res.resumed ? 'نتیجه‌ی جستجوی قبلی تو؛ ذخیره‌ها و ردها حفظ شده است.' : `از میان ${fa(res.considered)} آگهی. ${res.closest ? 'ملکی دقیقاً با همه‌ی شرط‌هایت نبود؛ زیر هر ملک نوشته‌ام کجا فرق دارد.' : ''}`}
          </p>
        </div>
        <div className='inline-flex rounded-full border border-gray-200 p-1 text-sm font-semibold'>
          {[['all', `همه (${fa(items.length)})`], ['saved', `ذخیره‌شده‌ها (${fa(saved.size)})`]].map(([k, l]) => (
            <button key={k} onClick={() => setView(k)} className={`px-4 py-1.5 rounded-full ${view === k ? 'bg-gray-900 text-white' : 'text-gray-600'}`}>{l}</button>))}</div>
      </div>
      {res.summary && <p className='mt-3 text-gray-700 leading-8 border-r-4 border-blue-500 pr-3'>{res.summary}</p>}
      <p className='mt-2 mb-5 text-xs text-gray-400'>ذخیره یا ردکردن هر ملک به من کمک می‌کند دقیق‌تر شوم؛ همه‌چیز تا ۹۰ روز در پروفایلت می‌ماند.{note && <span className='mr-2 text-blue-600 font-semibold'>{note}</span>}</p>

      <div className='grid lg:grid-cols-5 gap-5 items-start'>
        <div className='lg:col-span-3 lg:order-2 lg:sticky lg:top-20'>
          <div className='h-72 lg:h-[calc(100vh-8rem)] rounded-2xl overflow-hidden border border-gray-200 shadow-sm'>
            <ResultsMap items={shown} activeToken={active} onPick={pick} />
          </div>
          {approx && <p className='text-xs text-gray-400 mt-2'>برای برخی آگهی‌ها، جای پین مرکز محله است نه آدرس دقیق.</p>}
        </div>
        <div className='lg:col-span-2 lg:order-1 space-y-4'>
          {shown.length === 0 && <p className='text-center text-gray-500 py-8'>{view === 'saved' ? 'هنوز ملکی را ذخیره نکرده‌ای.' : 'ملکی نمانده است.'}</p>}
          {shown.map((l, i) => {
            const [tier, tierCls] = TIER(l);
            const n = numberOf(l.token);
            return (
              <article key={l.token} ref={(el) => { refs.current[l.token] = el; }} onClick={() => setActive(l.token)} onMouseEnter={() => setActive(l.token)} className={`bg-white rounded-2xl overflow-hidden border-2 transition-all ${active === l.token ? 'border-gray-900 shadow-lg' : 'border-gray-200 shadow-sm'}`}>
                <Gallery images={l.images?.length ? l.images : img(l) ? [img(l)] : []} />
                <div className='p-4'>
                  <div className='flex items-center justify-between gap-2'>
                    <div className='flex items-center gap-2'>
                      <span className='w-7 h-7 rounded-full bg-blue-500 text-white text-sm font-extrabold flex items-center justify-center'>{fa(n)}</span>
                      <span className={`text-xs font-bold rounded-full px-2.5 py-1 ${tierCls}`}>{tier}</span>
                      {n === 1 && !l.resumed && view === 'all' && <span className='text-xs font-bold text-blue-600'>پیشنهاد اول</span>}
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); toggleSave(l); }} aria-label='ذخیره' aria-pressed={saved.has(l.token)} className={`w-10 h-10 rounded-full border flex items-center justify-center text-xl transition-all ${saved.has(l.token) ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-gray-200 text-gray-400 hover:text-gray-900 hover:border-gray-900'}`}>{saved.has(l.token) ? '♥' : '♡'}</button>
                  </div>
                  <div className='mt-3 flex items-baseline gap-2 flex-wrap'>
                    <span className='text-2xl font-extrabold'>{money(l.price || l.rent || 0)}</span>
                    <span className='text-sm text-gray-500'>تومان{l.listing_type === 'rent' ? ' / ماه' : ''}</span>
                    {l.listing_type === 'rent' && l.deposit ? <span className='text-sm text-gray-500'>· رهن {money(l.deposit)}</span> : null}
                  </div>
                  <div className='text-sm text-gray-700 mt-1 line-clamp-1 font-semibold'>{l.title}</div>
                  <div className='text-sm text-gray-400'>{l.district}</div>
                  <Facts l={l} />
                  {(l.gaps || []).length > 0 && <div className='mt-2 text-xs text-amber-700'>فرق با خواسته‌ات: {l.gaps.slice(0, 2).join(' · ')}</div>}
                  <div className='mt-4 flex gap-2'>
                    <button onClick={(e) => { e.stopPropagation(); openContact(l); }} className='flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl py-2.5'>📞 اطلاعات تماس</button>
                    <button onClick={(e) => { e.stopPropagation(); setSheet({ token: l.token, kind: 'reject' }); }} className='rounded-xl border-2 border-gray-200 hover:border-gray-900 px-4 font-bold text-gray-600'>✕ رد</button>
                  </div>
                  {l.url && <a href={l.url} target='_blank' rel='noopener noreferrer' onClick={(e) => e.stopPropagation()} className='block text-center text-xs text-gray-400 hover:text-gray-700 mt-2'>مشاهده‌ی آگهی اصلی در {l.source === 'kilid' ? 'کلید' : 'دیوار'} ↗</a>}
                </div>
              </article>);
          })}
        </div>
      </div>
      <div className='mt-10 text-center space-y-3'>
        <div className='text-gray-500 text-sm'>می‌خواهی خودت هم بگردی؟</div>
        <div className='flex justify-center gap-3 flex-wrap'>
          <a href={`https://divar.ir/s/tehran/${dv}`} target='_blank' rel='noopener noreferrer' className='border border-gray-300 hover:border-gray-900 rounded-xl px-5 py-2'>جستجوی بیشتر در دیوار ↗</a>
          <a href='https://kilid.com' target='_blank' rel='noopener noreferrer' className='border border-gray-300 hover:border-gray-900 rounded-xl px-5 py-2'>جستجوی بیشتر در کلید ↗</a>
          <button onClick={onRestart} className='bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl px-6 py-2'>🔄 جستجوی تازه</button></div></div>

      {sheet?.kind === 'reject' && (<Modal onClose={() => setSheet(null)}>
        <h3 className='text-lg font-extrabold'>چرا این ملک را نمی‌خواهی؟</h3>
        <ReasonPicker list={REJECT_REASONS} submitLabel='ثبت و جایگزین کن' skipLabel='رد کن، بدون دلیل' onSubmit={submitReject} onSkip={() => (sheet ? submitRejectOrClose() : null)} />
      </Modal>)}
      {sheet?.kind === 'save' && (<Modal onClose={() => setSheet(null)}>
        <h3 className='text-lg font-extrabold'>ذخیره شد! چه چیزش را دوست داشتی؟</h3>
        <ReasonPicker list={SAVE_REASONS} submitLabel='ثبت' skipLabel='بعداً' onSubmit={submitWhy} onSkip={() => setSheet(null)} />
      </Modal>)}
      {sheet?.kind === 'contact' && (<Modal onClose={() => setSheet(null)}>
        <h3 className='text-lg font-extrabold'>اطلاعات تماس آگهی‌دهنده</h3>
        {sheet.loading ? <p className='mt-4 text-gray-500'>در حال گرفتن شماره…</p> : (
          <div className='mt-3 rounded-2xl bg-gray-50 border border-gray-200 p-4'>
            {sheet.contact?.phone
              ? <a href={`tel:${sheet.contact.phone}`} className='block text-2xl font-extrabold tracking-wide text-gray-900' dir='ltr'>{sheet.contact.phone}</a>
              : <p className='text-sm text-gray-600 leading-7'>شماره‌ای برای این آگهی ثبت نشده است؛ از صفحه‌ی آگهی اصلی تماس بگیر.</p>}
            {sheet.contact?.advertiserName && <div className='text-sm text-gray-500 mt-1'>{sheet.contact.advertiserName}</div>}
            {sheet.contact?.sourceUrl && <a href={sheet.contact.sourceUrl} target='_blank' rel='noopener noreferrer' className='inline-block mt-2 text-sm text-blue-600 underline'>باز کردن آگهی در {sheet.contact.source === 'kilid' ? 'کلید' : 'دیوار'} ↗</a>}
          </div>)}
        {!sheet.loading && (<>
          <p className='mt-5 font-bold'>اگر برایت مشکلی ندارد بگو چرا این ملک را پسندیدی؟</p>
          <ReasonPicker list={SAVE_REASONS} submitLabel='ثبت نظر' skipLabel='بستن' onSubmit={submitWhy} onSkip={() => setSheet(null)} /></>)}
      </Modal>)}
    </div>
  );

  function submitRejectOrClose() { submitReject('', ''); }
}

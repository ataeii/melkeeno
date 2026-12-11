'use client';
import { useState } from 'react';
import { QUESTIONS } from '@/lib/onboarding';

// One-time "About you" questions, shown right after the first sign-in.
export default function QuestOnboarding({ onDone }) {
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const q = QUESTIONS[i];

  async function pick(val) {
    const next = { ...ans, [q.key]: val };
    setAns(next);
    if (i < QUESTIONS.length - 1) { setTimeout(() => setI(i + 1), 180); return; }
    setBusy(true); setErr('');
    try {
      const r = await fetch('/api/onboarding', { method: 'POST', body: JSON.stringify(next) });
      if (!r.ok) throw new Error((await r.json()).message || 'خطا');
      onDone();
    } catch (e) { setErr(e.message); setBusy(false); }
  }

  return (
    <div className='max-w-xl mx-auto text-center py-6'>
      <div className='text-4xl mb-2'>👋</div>
      <h1 className='text-2xl font-extrabold text-gray-900'>خوش آمدی! چند سؤال کوتاه</h1>
      <p className='text-gray-500 text-sm mt-1'>تا پیشنهادهای ما به تو نزدیک‌تر باشد. فقط یک‌بار پرسیده می‌شود.</p>
      <div className='flex gap-1 my-6'>{QUESTIONS.map((x, n) => <div key={x.key} className={`h-1.5 flex-1 rounded-full ${n <= i ? 'bg-blue-500' : 'bg-gray-200'}`} />)}</div>
      <h2 className='text-xl font-bold text-gray-900 mb-5'>{q.title}</h2>
      <div className='grid gap-3'>{q.opts.map(([k, label]) => (
        <button key={k} disabled={busy} onClick={() => pick(k)} className={`rounded-xl border-2 py-3.5 px-4 font-semibold transition-all ${ans[q.key] === k ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-900'}`}>{label}</button>))}
      </div>
      {err && <p className='text-red-600 mt-4 text-sm'>{err}</p>}
      {i > 0 && <button onClick={() => setI(i - 1)} className='mt-6 text-sm text-gray-500 underline'>← سؤال قبلی</button>}
    </div>
  );
}

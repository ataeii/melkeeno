'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EXAMPLES = [
  'آپارتمان حدود ۱۰۰ متری در جنت‌آباد با آسانسور برای اجاره',
  'خرید آپارتمان ۲ خوابه در پونک، تا ۱۵ میلیارد',
  'یک خانه‌ی نقلی برای خانواده‌ی چهار نفره در غرب تهران',
];

// Home-page entry to the AI agent: just a query box. Sending opens the
// dedicated /assistant page, where the whole conversation happens.
export default function AgentHero() {
  const router = useRouter();
  const [text, setText] = useState('');

  const go = (q) => {
    const query = (q ?? text).trim();
    router.push(query ? `/assistant?q=${encodeURIComponent(query)}` : '/assistant');
  };

  return (
    <section id='assistant' className='bg-gradient-to-b from-blue-700 to-blue-900 text-white py-3 sm:py-4' dir='rtl'>
      <div className='max-w-3xl mx-auto px-3'>
        <h2 className='text-center text-lg sm:text-xl font-extrabold leading-8 mb-3'>
          من خانه یار هستم. دستیار هوشمند شما برای یافتن خانه. به من بگو دنبال چه خونه ای هستی تا برات پیداش کنم.
        </h2>
        <div className='bg-white text-gray-900 rounded-2xl shadow-2xl p-3 space-y-2'>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              go();
            }}
            className='flex items-center gap-2'
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src='/images/khaneyar-mascot.jpg' alt='خانه‌یار، دستیار هوش مصنوعی جستجوی خانه' width={48} height={48} className='h-12 w-12 rounded-xl shrink-0 border border-gray-200' />
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              placeholder='مثلاً: آپارتمان حدود ۱۰۰ متری در جنت‌آباد با آسانسور برای اجاره'
              className='flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
            <button type='submit' className='bg-blue-600 text-white rounded-xl px-5 font-bold'>بفرست</button>
          </form>
          <div className='flex gap-2 overflow-x-auto whitespace-nowrap pb-1'>
            {EXAMPLES.map((ex) => (
              <button key={ex} onClick={() => go(ex)} className='text-xs bg-blue-50 text-blue-800 rounded-full px-3 py-1.5 hover:bg-blue-100 shrink-0'>
                {ex}
              </button>
            ))}
          </div>
          <p className='text-xs text-gray-500'>۳ جستجوی رایگان با ورود به حساب</p>
        </div>
      </div>
    </section>
  );
}

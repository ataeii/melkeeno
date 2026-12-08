import Link from 'next/link';

// A small hint card pointing to the AI agent, with the query pre-filled for
// the page it sits on. Server-safe (plain Link).
export default function AgentPromo({ query, title, className = '' }) {
  const href = query ? `/assistant?q=${encodeURIComponent(query)}` : '/assistant';
  return (
    <Link
      href={href}
      dir='rtl'
      className={`flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 px-4 py-3 text-sm transition-colors ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src='/images/khaneyar-mascot.jpg' alt='' className='h-10 w-10 rounded-xl bg-white shrink-0' />
      <span className='flex-1 leading-6'>
        <b className='text-blue-800'>{title || 'خانه‌ات را به خانه‌یار، دستیار هوش مصنوعی، بسپار'}</b>
        <span className='block text-gray-600 text-xs'>چند جمله بنویس؛ ۱۰ ملک مناسب را یکی‌یکی نشانت می‌دهد.</span>
      </span>
      <span className='text-blue-700 font-semibold whitespace-nowrap'>امتحان کن ←</span>
    </Link>
  );
}

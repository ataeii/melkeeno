'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ActivateAgentButton({ id }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const go = async () => {
    setBusy(true);
    const res = await fetch('/api/admin/users/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    setBusy(false);
    if (res.ok) router.refresh();
    else alert('ناموفق بود');
  };
  return (
    <button onClick={go} disabled={busy} className='text-xs border rounded px-2 py-1 hover:bg-gray-50 disabled:opacity-50'>
      {busy ? '...' : 'فعال‌سازی ۳۰ روز'}
    </button>
  );
}

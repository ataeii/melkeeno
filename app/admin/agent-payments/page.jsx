'use client';
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Spinner from '@/components/Spinner';
import AdminFilterTabs from '@/components/AdminFilterTabs';

const BADGE = {
  pending: ['در انتظار بررسی', 'bg-amber-100 text-amber-800'],
  approved: ['تایید‌شده', 'bg-green-100 text-green-700'],
  rejected: ['رد شده', 'bg-red-100 text-red-600'],
};

export default function AdminAgentPayments() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [filter, setFilter] = useState('pending');

  const load = () => {
    fetch('/api/admin/agent-payments')
      .then(async (r) => {
        if (r.status === 403) {
          setForbidden(true);
          return [];
        }
        return r.json();
      })
      .then(setRows)
      .catch(() => toast.error('خطا در بارگذاری'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const act = async (id, status) => {
    const r = await fetch('/api/admin/agent-payments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (r.ok) {
      toast.success(status === 'approved' ? 'اشتراک ۳۰ روزه فعال شد' : 'رد شد');
      load();
    } else toast.error('خطایی رخ داد');
  };

  if (loading) return <Spinner loading />;
  if (forbidden) return <p className='text-center py-16'>شما به این بخش دسترسی ندارید.</p>;

  const shown = filter === 'all' ? rows : rows.filter((r) => r.status === filter);

  return (
    <section dir='rtl' className='max-w-3xl mx-auto px-4 py-8'>
      <h1 className='text-2xl font-bold mb-6'>اشتراک دستیار هوشمند</h1>
      <AdminFilterTabs
        tabs={['pending', 'approved', 'rejected'].map((k) => ({ key: k, label: BADGE[k][0] }))}
        rows={rows}
        value={filter}
        onChange={setFilter}
      />
      {shown.length === 0 && <p className='text-gray-500'>موردی در این دسته نیست.</p>}
      <div className='space-y-3'>
        {shown.map((r) => (
          <div key={r._id} className='border rounded-lg p-4 bg-white flex flex-wrap gap-4 items-start'>
            <a href={`/api/admin/agent-payments/receipt?id=${r._id}`} target='_blank' rel='noreferrer' className='shrink-0'>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/admin/agent-payments/receipt?id=${r._id}`} alt='رسید' className='w-28 h-28 object-cover rounded border' />
            </a>
            <div className='flex-1 min-w-[180px] text-sm space-y-1'>
              <div className='font-semibold'>{r.name || '—'} · {r.phone}</div>
              <div className='text-gray-500'>{new Date(r.createdAt).toLocaleString('fa-IR')} · {Number(r.amountToman).toLocaleString('fa-IR')} تومان</div>
              {r.paidUntil && <div className='text-gray-500'>اشتراک تا {new Date(r.paidUntil).toLocaleDateString('fa-IR')}</div>}
              <span className={`inline-block text-xs rounded-full px-2 py-1 ${BADGE[r.status][1]}`}>{BADGE[r.status][0]}</span>
            </div>
            {r.status === 'pending' && (
              <div className='flex gap-2'>
                <button onClick={() => act(r._id, 'approved')} className='bg-green-600 text-white rounded px-3 py-2 text-sm'>تایید</button>
                <button onClick={() => act(r._id, 'rejected')} className='bg-red-600 text-white rounded px-3 py-2 text-sm'>رد</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

'use client';

// Status filter tabs with counts for the admin lists.
// tabs: [{ key, label }], rows: array with .status, value/onChange: selected key ('all' = everything).
export default function AdminFilterTabs({ tabs, rows, value, onChange }) {
  const count = (key) => (key === 'all' ? rows.length : rows.filter((r) => r.status === key).length);
  return (
    <div className='flex flex-wrap gap-2 mb-5'>
      {[{ key: 'all', label: 'همه' }, ...tabs].map((t) => {
        const active = value === t.key;
        const n = count(t.key);
        return (
          <button
            key={t.key}
            onClick={() => onChange(t.key)}
            className={`text-sm rounded-full px-4 py-1.5 border ${
              active ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {t.label}{' '}
            <span className={`text-xs font-bold ${active ? 'text-white' : t.key === 'pending' && n > 0 ? 'text-amber-600' : 'text-gray-500'}`}>
              {Number(n).toLocaleString('fa-IR')}
            </span>
          </button>
        );
      })}
    </div>
  );
}

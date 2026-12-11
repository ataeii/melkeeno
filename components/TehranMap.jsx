'use client';
import { useState } from 'react';
import { REGIONS } from '@/lib/tehranRegions';
import { TEHRAN_GEO } from '@/lib/tehranGeo';

// The real outline of Tehran city (OpenStreetMap boundary), cut into compass regions. Click to select.
const [VW, VH] = TEHRAN_GEO.viewBox;
const ORDER = ['northwest', 'north', 'northeast', 'west', 'center', 'east', 'southwest', 'south', 'southeast'];

export default function TehranMap({ selected, onToggle, stats }) {
  const [hover, setHover] = useState(null);
  const name = (k) => REGIONS.find((r) => r.key === k)?.label;
  const fill = (k) => (selected.includes(k) ? '#FF385C' : hover === k ? '#FFC7D0' : '#F2F2F2');
  const ink = (k) => (selected.includes(k) ? '#fff' : '#222');
  const halo = (k) => (selected.includes(k) ? '#FF385C' : '#fff');
  const hs = (k) => ({ onClick: () => onToggle(k), onMouseEnter: () => setHover(k), onMouseLeave: () => setHover(null), style: { cursor: 'pointer' }, role: 'button', 'aria-pressed': selected.includes(k), 'aria-label': name(k) });
  return (
    <figure className='w-full'>
      <svg viewBox={`0 0 ${VW} ${VH + 26}`} className='w-full drop-shadow-sm select-none' role='group' aria-label='نقشه‌ی تهران به تفکیک ناحیه'>
        {ORDER.filter((k) => TEHRAN_GEO.regions[k]).map((k) => {
          const g = TEHRAN_GEO.regions[k];
          return (
            <g key={k} {...hs(k)}>
              <path d={g.d} fill={fill(k)} stroke='#fff' strokeWidth='1.6' strokeLinejoin='round' fillRule='evenodd' style={{ transition: 'fill .2s' }} />
              <text x={g.label[0]} y={g.label[1]} textAnchor='middle' fontSize='15' fontWeight='800' fill={ink(k)} stroke={halo(k)} strokeWidth='3' paintOrder='stroke'>{name(k)}</text>
              {stats?.[k] && <text x={g.label[0]} y={g.label[1] + 14} textAnchor='middle' fontSize='11' fill={ink(k)} stroke={halo(k)} strokeWidth='2' paintOrder='stroke' opacity='.9'>{stats[k].n.toLocaleString('fa-IR')} آگهی</text>}
            </g>);
        })}
        <path d={TEHRAN_GEO.outline} fill='none' stroke='#8a8a8a' strokeWidth='1.4' strokeLinejoin='round' pointerEvents='none' />
        <text x={VW / 2} y={VH + 16} textAnchor='middle' fontSize='9.5' fill='#8a8a8a'>مرز شهر تهران؛ تقسیم‌بندی جهت‌ها تقریبی است · داده‌ی مرز © OpenStreetMap</text>
      </svg>
    </figure>
  );
}

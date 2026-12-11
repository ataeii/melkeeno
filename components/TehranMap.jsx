'use client';
import { useMemo, useState } from 'react';
import { REGIONS } from '@/lib/tehranRegions';

// Schematic compass map of Tehran: eight wedges around a central oval. Click to select.
const CX = 200, CY = 235, RX = 188, RY = 205, IX = 54, IY = 60;
const ORDER = ['east', 'northeast', 'north', 'northwest', 'west', 'southwest', 'south', 'southeast']; // counter-clockwise from east
const pt = (rx, ry, deg) => [CX + rx * Math.cos((deg * Math.PI) / 180), CY - ry * Math.sin((deg * Math.PI) / 180)];

function wedge(deg) {
  const a = [], b = [];
  for (let d = deg - 22.5; d <= deg + 22.5 + 0.01; d += 7.5) { a.push(pt(RX, RY, d)); b.unshift(pt(IX, IY, d)); }
  return 'M' + [...a, ...b].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L') + ' Z';
}

export default function TehranMap({ selected, onToggle, stats }) {
  const [hover, setHover] = useState(null);
  const shapes = useMemo(() => ORDER.map((k, i) => ({ k, d: wedge(i * 45), label: pt(RX * 0.74, RY * 0.74, i * 45) })), []);
  const name = (k) => REGIONS.find((r) => r.key === k)?.label;
  const fill = (k) => (selected.includes(k) ? '#FF385C' : hover === k ? '#FFE0E5' : '#F7F7F7');
  const text = (k) => (selected.includes(k) ? '#fff' : '#222');
  const handlers = (k) => ({ onClick: () => onToggle(k), onMouseEnter: () => setHover(k), onMouseLeave: () => setHover(null), style: { cursor: 'pointer' }, role: 'button', 'aria-pressed': selected.includes(k), 'aria-label': name(k) });

  return (
    <svg viewBox='0 0 400 470' className='w-full max-w-md mx-auto drop-shadow-sm select-none' direction='ltr'>
      <text x='200' y='22' textAnchor='middle' fontSize='15' fill='#717171'>⛰ ارتفاعات البرز</text>
      <ellipse cx={CX} cy={CY} rx={RX + 6} ry={RY + 6} fill='#fff' stroke='#DDDDDD' strokeWidth='2' />
      {shapes.map(({ k, d, label }) => (
        <g key={k} {...handlers(k)}>
          <path d={d} fill={fill(k)} stroke='#fff' strokeWidth='3' style={{ transition: 'fill .2s' }} />
          <text x={label[0]} y={label[1] - 2} textAnchor='middle' fontSize='15' fontWeight='700' fill={text(k)}>{name(k)}</text>
          {stats?.[k] && <text x={label[0]} y={label[1] + 16} textAnchor='middle' fontSize='12' fill={text(k)} opacity='.85'>{stats[k].n.toLocaleString('fa-IR')} آگهی</text>}
        </g>
      ))}
      <g {...handlers('center')}>
        <ellipse cx={CX} cy={CY} rx={IX} ry={IY} fill={fill('center')} stroke='#fff' strokeWidth='3' style={{ transition: 'fill .2s' }} />
        <text x={CX} y={CY - 2} textAnchor='middle' fontSize='15' fontWeight='700' fill={text('center')}>مرکز</text>
        {stats?.center && <text x={CX} y={CY + 16} textAnchor='middle' fontSize='12' fill={text('center')} opacity='.85'>{stats.center.n.toLocaleString('fa-IR')} آگهی</text>}
      </g>
      <text x='200' y='462' textAnchor='middle' fontSize='12' fill='#717171'>نقشه‌ی شماتیک تهران؛ جهت‌ها تقریبی است</text>
    </svg>
  );
}

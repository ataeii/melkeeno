'use client';
import { useEffect, useRef } from 'react';
import Map, { Marker } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

// Numbered pins that match the card numbers. Active pin is dark and larger.
export default function ResultsMap({ items, activeToken, onPick }) {
  const ref = useRef(null);
  const pts = items.map((l, i) => ({ ...l, n: i + 1 })).filter((l) => l.lat != null && l.lng != null);
  const key = pts.map((p) => p.token).join('|');

  useEffect(() => {
    const m = ref.current;
    if (!m || !pts.length) return;
    if (pts.length === 1) { m.flyTo({ center: [pts[0].lng, pts[0].lat], zoom: 13.5, duration: 500 }); return; }
    const lngs = pts.map((p) => p.lng), lats = pts.map((p) => p.lat);
    m.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], { padding: 60, maxZoom: 14, duration: 500 });
  }, [key]);

  return (
    <Map ref={ref} initialViewState={{ longitude: 51.39, latitude: 35.7, zoom: 10.5 }} mapStyle='https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json' style={{ width: '100%', height: '100%' }} attributionControl={{ compact: true }}>
      {pts.map((p) => {
        const on = p.token === activeToken;
        return (
          <Marker key={p.token} longitude={p.lng} latitude={p.lat} anchor='center' onClick={(e) => { e.originalEvent.stopPropagation(); onPick(p.token); }}>
            <div className={`flex items-center justify-center rounded-full font-extrabold shadow-lg border-2 border-white cursor-pointer transition-all ${on ? 'w-10 h-10 text-base bg-gray-900 text-white z-10' : 'w-8 h-8 text-sm bg-blue-500 text-white'}`} style={{ transform: on ? 'scale(1.1)' : undefined }}>{p.n.toLocaleString('fa-IR')}</div>
          </Marker>
        );
      })}
    </Map>
  );
}

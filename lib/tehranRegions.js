// Compass regions of Tehran. Districts are bucketed by the bearing of their centre point from the
// city centre (approximate, by design: it is a "where in the city" picker, not an administrative map).
export const REGIONS = [
  { key: 'north', label: 'شمال' },
  { key: 'northeast', label: 'شمال‌شرق' },
  { key: 'east', label: 'شرق' },
  { key: 'southeast', label: 'جنوب‌شرق' },
  { key: 'south', label: 'جنوب' },
  { key: 'southwest', label: 'جنوب‌غرب' },
  { key: 'west', label: 'غرب' },
  { key: 'northwest', label: 'شمال‌غرب' },
  { key: 'center', label: 'مرکز' },
];
const C = { lat: 35.700, lng: 51.400 };
const SECTORS = ['east', 'northeast', 'north', 'northwest', 'west', 'southwest', 'south', 'southeast']; // counter-clockwise from east

export function regionOf(lat, lng) {
  if (lat == null || lng == null) return null;
  const dx = (lng - C.lng) * Math.cos((C.lat * Math.PI) / 180);
  const dy = lat - C.lat;
  if (Math.hypot(dx, dy) < 0.032) return 'center';
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI; // -180..180, 0 = east
  return SECTORS[Math.round(((deg + 360) % 360) / 45) % 8];
}

export function districtRegions(coords) {
  const m = {};
  for (const [d, ll] of Object.entries(coords || {})) m[d] = regionOf(ll[0], ll[1]);
  return m;
}

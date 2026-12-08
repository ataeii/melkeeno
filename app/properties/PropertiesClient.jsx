'use client';
import { toEnglishDigits } from '@/lib/digits';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import PropertyCard from '@/components/PropertyCard';
import SaveSearchButton from '@/components/SaveSearchButton';
import Link from 'next/link';
import { fetchListingsPage, fetchListingPoints, fetchListing, fetchMeta, nearbyServices } from '@/lib/api';
import { FaHospital, FaSchool, FaTimes } from 'react-icons/fa';

const SearchMap = dynamic(() => import('@/components/SearchMap'), { ssr: false });

const FILTER_DEFAULTS = {
  listing_type: 'buy',
  q: '', // free-text keyword search (title, description, district, advertiser)
  district: '',
  rooms: '',
  min_area: '',
  min_price: '',
  max_price: '',
  amenities: [],
  // Price vs. market ('' | 'below' | 'fair' | 'above'), from the pricing engine's
  // per-listing verdict. `sure` keeps only medium/high-confidence verdicts --
  // most verdicts are low-confidence, and a "below market" list made of those
  // is mostly noise.
  market: '',
  sure: true,
  advertiser: '', // '' | 'owner' | 'office' (first-party listings only)
  sort: 'price_asc',
};

// Keys that count toward the "فیلترها (N)" badge -- listing_type and sort
// are always "set" to something by design, so they don't count as refinements.
const REFINEMENT_KEYS = ['q', 'district', 'rooms', 'min_area', 'min_price', 'max_price', 'amenities', 'market', 'advertiser'];

const AMENITY_OPTIONS = [
  { key: 'parking', label: 'پارکینگ' },
  { key: 'elevator', label: 'آسانسور' },
  { key: 'warehouse', label: 'انباری' },
  { key: 'balcony', label: 'بالکن' },
  { key: 'furnished', label: 'مبله' },
  { key: 'pool', label: 'استخر' },
  { key: 'jacuzzi', label: 'جکوزی' },
  { key: 'sauna', label: 'سونا' },
];

// Listings load from the server one page at a time (the market-price filter
// and the discount sort also run server-side, across ALL listings). The map is
// fed separately with a minimal point for every match.
const PAGE_SIZE = 30;

// Filters -> API query params (shared by the page, map-points and load-more calls).
const buildParams = (filters) => {
  const params = { listing_type: filters.listing_type || 'buy' };
  if (filters.q) params.q = filters.q;
  if (filters.district) params.district = filters.district;
  if (filters.rooms === '4+') params.min_rooms = 4;
  else if (filters.rooms) params.rooms = filters.rooms;
  if (filters.min_area) params.min_area = filters.min_area;
  if (filters.min_price) params.min_price = filters.min_price;
  if (filters.max_price) params.max_price = filters.max_price;
  if (filters.amenities.length > 0) params.amenities = filters.amenities.join(',');
  if (filters.advertiser) params.advertiser = filters.advertiser;
  // Short-term rentals have no market verdict.
  if (filters.market && params.listing_type !== 'short_term') {
    params.market = filters.market;
    params.sure = filters.sure ? 'true' : 'false';
  }
  return params;
};

const PropertiesClient = ({ initialListings = [], initialTotal = 0, initialDistricts = [] }) => {
  const router = useRouter();
  const [listings, setListings] = useState(initialListings);
  const [total, setTotal] = useState(initialTotal || initialListings.length);
  const [points, setPoints] = useState([]);
  const [activeDetail, setActiveDetail] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  // Map dot colours: 'market' = price relative to the neighbourhood (default: rich areas aren't red
  // just for being rich), 'price' = absolute cheapest -> priciest.
  const [colorMode, setColorMode] = useState('market');
  const requestId = useRef(0);
  // English slugs are raw Kilid URL fragments, not neighbourhood names.
  const cleanDistricts = (list) => list.filter((d) => d && !/[A-Za-z]/.test(d)).map((d) => d.trim());
  const [districts, setDistricts] = useState(cleanDistricts(initialDistricts));
  const [districtText, setDistrictText] = useState('');
  const [activeToken, setActiveToken] = useState(null);
  const [hoveredToken, setHoveredToken] = useState(null);
  const [filters, setFilters] = useState(FILTER_DEFAULTS);
  const [qText, setQText] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobileView, setMobileView] = useState('list'); // 'list' | 'map' -- only used below the md breakpoint
  const [loading, setLoading] = useState(initialListings.length === 0);
  const [error, setError] = useState(null);
  const [servicesInfo, setServicesInfo] = useState(null);
  const [servicesLoading, setServicesLoading] = useState(false);

  // Load meta on mount (unless the server already provided it)
  useEffect(() => {
    if (initialDistricts.length) return;
    fetchMeta()
      .then((data) => {
        if (data.districts) setDistricts(cleanDistricts(data.districts));
      })
      .catch(() => {});
  }, [initialDistricts.length]);

  // First page (and total) whenever filters or sort change; stale responses
  // from an earlier filter are dropped via requestId.
  useEffect(() => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    fetchListingsPage({ ...buildParams(filters), sort: filters.sort, limit: PAGE_SIZE, offset: 0 })
      .then(({ items, total: count }) => {
        if (id !== requestId.current) return;
        setListings(items);
        setTotal(count);
      })
      .catch(() => {
        if (id !== requestId.current) return;
        setError('خطا در بارگذاری آگهی‌ها');
        setListings([]);
        setTotal(0);
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });
  }, [filters]);

  // Map points for every match -- independent of sort, so changing the sort
  // doesn't reload the map.
  const pointsKey = JSON.stringify(buildParams(filters));
  useEffect(() => {
    let cancelled = false;
    fetchListingPoints(JSON.parse(pointsKey))
      .then((pts) => {
        if (!cancelled) setPoints(pts);
      })
      .catch(() => {
        if (!cancelled) setPoints([]);
      });
    return () => {
      cancelled = true;
    };
  }, [pointsKey]);

  const loadMore = async () => {
    if (loadingMore || listings.length >= total) return;
    setLoadingMore(true);
    const id = requestId.current;
    try {
      const { items } = await fetchListingsPage({
        ...buildParams(filters),
        sort: filters.sort,
        limit: PAGE_SIZE,
        offset: listings.length,
      });
      if (id === requestId.current) {
        setListings((prev) => {
          const seen = new Set(prev.map((l) => l.token));
          return [...prev, ...items.filter((l) => !seen.has(l.token))];
        });
      }
    } catch (e) {
      setError('خطا در بارگذاری آگهی‌های بیشتر');
    } finally {
      setLoadingMore(false);
    }
  };

  // A listing picked on the map may not be on a loaded page yet -- fetch its details.
  useEffect(() => {
    if (!activeToken || listings.some((l) => l.token === activeToken)) {
      setActiveDetail(null);
      return;
    }
    let cancelled = false;
    fetchListing(activeToken)
      .then((d) => {
        if (!cancelled) setActiveDetail(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeToken, listings]);

  const activeListing =
    listings.find((l) => l.token === activeToken) || (activeDetail?.token === activeToken ? activeDetail : null);

  useEffect(() => {
    if (!activeListing || !activeListing.lat || !activeListing.lng) {
      setServicesInfo(null);
      return;
    }
    let cancelled = false;
    setServicesLoading(true);
    nearbyServices({ lat: activeListing.lat, lng: activeListing.lng })
      .then((data) => {
        if (!cancelled) setServicesInfo(data);
      })
      .catch(() => {
        if (!cancelled) setServicesInfo(null);
      })
      .finally(() => {
        if (!cancelled) setServicesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeListing?.lat, activeListing?.lng]);

  // ?q= / ?type= in the URL (links from the site-wide /search page) seed the filters once.
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const q = (sp.get('q') || '').slice(0, 80);
    const type = sp.get('type');
    if (!q && !type) return;
    setQText(q);
    setFilters((prev) => ({
      ...prev,
      q,
      listing_type: ['buy', 'rent', 'short_term'].includes(type) ? type : prev.listing_type,
    }));
  }, []);

  // Keyword box: applied after a short pause in typing so every keystroke doesn't hit the API.
  useEffect(() => {
    const t = setTimeout(() => {
      const next = qText.trim();
      setFilters((prev) => (prev.q === next ? prev : { ...prev, q: next }));
    }, 400);
    return () => clearTimeout(t);
  }, [qText]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      // Short-term rentals have no market verdict, so drop the options that need one.
      if (key === 'listing_type' && value === 'short_term') {
        next.market = '';
        if (next.sort === 'discount') next.sort = 'price_asc';
      }
      return next;
    });
  };

  const toggleAmenity = (key) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(key) ? prev.amenities.filter((a) => a !== key) : [...prev.amenities, key],
    }));
  };

  const handleReset = () => {
    setQText('');
    setFilters(FILTER_DEFAULTS);
  };

  const activeFilterCount = REFINEMENT_KEYS.reduce((count, key) => {
    const value = filters[key];
    return count + (Array.isArray(value) ? value.length : value ? 1 : 0);
  }, 0);

  const scrollToCard = (token) => {
    const el = document.getElementById(token);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleMarkerClick = (token) => {
    setActiveToken(token);
    scrollToCard(token);
  };

  const handleCardClick = (token) => {
    // On phones there is no side-by-side map, so tapping a card opens its details.
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches) {
      router.push(`/properties/listing/${token}`);
      return;
    }
    setActiveToken(token);
  };

  const selectClass =
    'border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 cursor-pointer';

  return (
    <div className='flex flex-col h-screen overflow-hidden'>
      {/* Filter bar -- compact row always visible/sticky (type, sort, a
          "فیلترها (N)" toggle showing how many refinements are active), the
          rest collapsed into a panel opened on demand instead of every
          filter always taking up a row. */}
      <div className='sticky top-0 z-20 bg-white shadow-md' dir='rtl'>
        <div className='px-4 py-3 flex flex-wrap items-center gap-2'>
          {/* جستجوی کلیدواژه */}
          <input
            type='search'
            value={qText}
            onChange={(e) => setQText(e.target.value)}
            maxLength={80}
            placeholder='جستجو در آگهی ها'
            aria-label='جستجوی آگهی‌ها با کلیدواژه'
            className='border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-64'
          />

          <Link
            href={`/assistant?q=${encodeURIComponent([filters.listing_type === 'rent' ? 'اجاره' : filters.listing_type === 'short_term' ? 'اجاره کوتاه‌مدت' : 'خرید', filters.rooms ? `${filters.rooms} خواب` : '', filters.district ? `در ${filters.district}` : '', filters.q].filter(Boolean).join(' '))}`}
            className='border border-blue-600 bg-blue-600 text-white hover:bg-blue-700 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap'
          >
            ✨ خانه‌یار
          </Link>
          <SaveSearchButton params={{ ...buildParams(filters), amenities: filters.amenities.join(',') }} />

          {/* نوع */}
          <select
            className={selectClass}
            value={filters.listing_type}
            onChange={(e) => handleFilterChange('listing_type', e.target.value)}
          >
            <option value='buy'>خرید</option>
            <option value='rent'>اجاره</option>
            <option value='short_term'>اجاره کوتاه‌مدت</option>
          </select>

          {/* مرتب‌سازی */}
          <select
            className={selectClass}
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
          >
            <option value='price_asc'>ارزان‌ترین</option>
            <option value='price_desc'>گران‌ترین</option>
            <option value='area_desc'>بزرگ‌ترین</option>
            {filters.listing_type !== 'short_term' && <option value='discount'>مناسب‌ترین قیمت</option>}
          </select>

          {/* فیلترها (باز/بسته) */}
          <button
            onClick={() => setFiltersOpen((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold border transition-colors ${
              filtersOpen ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300'
            }`}
          >
            فیلترها
            {activeFilterCount > 0 && (
              <span className='bg-blue-600 text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center'>
                {activeFilterCount}
              </span>
            )}
          </button>

          {activeFilterCount > 0 && (
            <button
              onClick={handleReset}
              className='px-3 py-2 text-sm bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors'
            >
              پاک کردن
            </button>
          )}

          {/* Count badge */}
          <span className='mr-auto bg-amber-100 text-amber-800 text-sm font-bold px-3 py-1 rounded-full'>
            {loading ? '...' : `${total.toLocaleString('fa-IR')} آگهی`}
          </span>
        </div>

        {/* Collapsible refinement panel */}
        {filtersOpen && (
          <div className='px-4 pb-3 pt-1 border-t border-gray-100 flex flex-wrap items-center gap-2'>
            {/* محله -- type to narrow the list; empty = all */}
            <input
              type='text'
              list='district-options'
              placeholder='جستجوی محله…'
              className={`${selectClass} w-44`}
              value={districtText}
              onChange={(e) => {
                const v = e.target.value;
                setDistrictText(v);
                if (!v.trim()) handleFilterChange('district', '');
                else if (districts.includes(v.trim())) handleFilterChange('district', v.trim());
              }}
            />
            <datalist id='district-options'>
              {districts.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>

            {/* اتاق */}
            <select
              className={selectClass}
              value={filters.rooms}
              onChange={(e) => handleFilterChange('rooms', e.target.value)}
            >
              <option value=''>همه اتاق‌ها</option>
              <option value='1'>۱ خواب</option>
              <option value='2'>۲ خواب</option>
              <option value='3'>۳ خواب</option>
              <option value='4+'>۴ خواب و بیشتر</option>
            </select>

            {/* متراژ */}
            <select
              className={selectClass}
              value={filters.min_area}
              onChange={(e) => handleFilterChange('min_area', e.target.value)}
            >
              <option value=''>همه متراژ‌ها</option>
              <option value='40'>۴۰+ متر</option>
              <option value='60'>۶۰+ متر</option>
              <option value='80'>۸۰+ متر</option>
              <option value='100'>۱۰۰+ متر</option>
            </select>

            {/* حداقل قیمت */}
            <input
              type='text'
              inputMode='numeric'
              dir='ltr'
              placeholder='حداقل قیمت (تومان)'
              className={`${selectClass} w-40`}
              value={filters.min_price}
              onChange={(e) => handleFilterChange('min_price', toEnglishDigits(e.target.value).replace(/[^0-9]/g, ''))}
            />

            {/* حداکثر قیمت -- type any value, or pick a preset */}
            <input
              type='text'
              inputMode='numeric'
              dir='ltr'
              list='max-price-presets'
              placeholder='حداکثر قیمت (تومان)'
              className={`${selectClass} w-40`}
              value={filters.max_price}
              onChange={(e) => handleFilterChange('max_price', toEnglishDigits(e.target.value).replace(/[^0-9]/g, ''))}
            />
            <datalist id='max-price-presets'>
              <option value='5000000000'>تا ۵ میلیارد</option>
              <option value='10000000000'>تا ۱۰ میلیارد</option>
              <option value='20000000000'>تا ۲۰ میلیارد</option>
              <option value='50000000000'>تا ۵۰ میلیارد</option>
            </datalist>

            <select
              className={selectClass}
              value={filters.advertiser}
              onChange={(e) => handleFilterChange('advertiser', e.target.value)}
            >
              <option value=''>آگهی‌دهنده: همه</option>
              <option value='owner'>مالک</option>
              <option value='office'>آژانس املاک</option>
            </select>

            {/* قیمت نسبت به بازار -- only buy/rent listings have a verdict */}
            {filters.listing_type !== 'short_term' && (
              <div className='w-full flex flex-wrap items-center gap-2'>
                <select
                  className={selectClass}
                  value={filters.market}
                  onChange={(e) => handleFilterChange('market', e.target.value)}
                >
                  <option value=''>قیمت نسبت به بازار: همه</option>
                  <option value='below'>زیر قیمت بازار</option>
                  <option value='fair'>نزدیک قیمت بازار</option>
                  <option value='above'>بالاتر از قیمت بازار</option>
                </select>
                {filters.market && (
                  <label className='flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer'>
                    <input
                      type='checkbox'
                      checked={filters.sure}
                      onChange={(e) => handleFilterChange('sure', e.target.checked)}
                    />
                    فقط برآوردهای مطمئن‌تر (با آگهی‌های مشابه بیشتر)
                  </label>
                )}
                {filters.market === 'below' && (
                  <p className='w-full text-[11px] text-gray-400 leading-relaxed'>
                    برآورد بازار از مقایسه با آگهی‌های مشابه همان محدوده به دست می‌آید. قیمتی که خیلی پایین‌تر از بازار
                    است همیشه فرصت نیست؛ ممکن است پیش‌فروش، ملک نیازمند بازسازی یا اشتباه آگهی باشد. پیش از هر اقدامی
                    آگهی را بررسی کنید.
                  </p>
                )}
              </div>
            )}

            {/* امکانات */}
            <div className='w-full flex flex-wrap items-center gap-2 mt-1'>
              <span className='text-xs text-gray-400'>امکانات:</span>
              {AMENITY_OPTIONS.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => toggleAmenity(key)}
                  className={`px-3 py-2 rounded-full text-xs font-semibold border transition-colors ${
                    filters.amenities.includes(key)
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile list/map toggle -- below md, the 50/50 split is too small to
          be usable in portrait, so only one full-width panel shows at a
          time instead. */}
      <div className='md:hidden flex border-b border-gray-100 bg-white' dir='rtl'>
        <button
          onClick={() => setMobileView('list')}
          className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
            mobileView === 'list' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'
          }`}
        >
          لیست
        </button>
        <button
          onClick={() => setMobileView('map')}
          className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
            mobileView === 'map' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'
          }`}
        >
          نقشه
        </button>
      </div>

      {/* Main split view */}
      <div className='flex flex-1 overflow-hidden'>
        {/* Left panel: listing cards */}
        <div
          className={`${mobileView === 'map' ? 'hidden' : 'block'} md:block w-full md:w-1/2 flex-shrink-0 h-full overflow-y-auto bg-gray-50`}
          dir='rtl'
        >
          <h1 className='px-3 pt-3 text-base font-extrabold text-navy-800'>
            آگهی‌های خرید و اجاره آپارتمان در تهران
          </h1>
          <a href='/properties/rent' className='block px-3 text-xs text-blue-700 font-semibold hover:underline'>
            اجاره آپارتمان به تفکیک محله ←
          </a>
          {loading && listings.length === 0 && (
            <div className='flex items-center justify-center h-32 text-gray-400'>
              <span>در حال بارگذاری...</span>
            </div>
          )}
          {error && (
            <div className='flex items-center justify-center h-32 text-red-500'>
              <span>{error}</span>
            </div>
          )}
          {!loading && !error && listings.length === 0 && (
            <div className='flex items-center justify-center h-32 text-gray-400'>
              <span>آگهی‌ای یافت نشد</span>
            </div>
          )}
          <div className='p-3 flex flex-col gap-3'>
            {listings.map((listing) => (
              <div
                key={listing.token}
                onMouseEnter={() => setHoveredToken(listing.token)}
                onMouseLeave={() => setHoveredToken(null)}
              >
                <PropertyCard
                  property={listing}
                  onClick={handleCardClick}
                  className={
                    activeToken === listing.token
                      ? 'border-2 border-blue-600 ring-2 ring-blue-100'
                      : hoveredToken === listing.token
                      ? 'border-2 border-amber-400 ring-2 ring-amber-100'
                      : 'border border-transparent'
                  }
                />
              </div>
            ))}
            {listings.length < total && (
              <button
                type='button'
                onClick={loadMore}
                disabled={loadingMore}
                className='mx-auto my-2 bg-white border border-gray-200 hover:border-blue-500 text-blue-600 text-sm font-semibold px-5 py-2.5 rounded-lg'
              >
                {loadingMore ? 'در حال بارگذاری...' : `نمایش آگهی‌های بیشتر (${(total - listings.length).toLocaleString('fa-IR')} آگهی دیگر)`}
              </button>
            )}
          </div>
        </div>

        {/* Right panel: map */}
        <div className={`${mobileView === 'list' ? 'hidden' : 'block'} md:block w-full md:flex-1 relative`}>
          <SearchMap
            points={points}
            activeListing={activeListing}
            activeToken={activeToken}
            onMarkerClick={handleMarkerClick}
            hoveredToken={hoveredToken}
            onMarkerHover={setHoveredToken}
            colorMode={filters.listing_type === 'short_term' ? 'price' : colorMode}
          />

          {/* Colour mode + legend */}
          <div
            dir='rtl'
            className='absolute bottom-6 right-3 z-10 bg-white/95 rounded-xl shadow-md border border-gray-100 px-3 py-2 text-[11px] text-gray-600'
          >
            {filters.listing_type !== 'short_term' && (
              <div className='flex items-center gap-1 mb-1.5'>
                <span className='text-gray-400'>رنگ نقطه‌ها:</span>
                {[
                  { key: 'price', label: 'قیمت' },
                  { key: 'market', label: 'نسبت به محله' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    type='button'
                    onClick={() => setColorMode(key)}
                    className={`px-2 py-0.5 rounded-full border font-semibold ${
                      colorMode === key
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {colorMode === 'market' && filters.listing_type !== 'short_term' ? (
              <div>
                <div className='flex items-center gap-2'>
                  <span>ارزان‌تر از محله</span>
                  <i className='inline-block h-2 w-24 rounded' style={{ background: 'linear-gradient(to left, hsl(135,70%,28%), hsl(68,70%,28%), hsl(0,70%,28%))' }} />
                  <span>گران‌تر از محله</span>
                </div>
                <p className='mt-1 text-gray-400 max-w-[250px] leading-relaxed'>
                  رنگ نشان می‌دهد قیمت هر ملک نسبت به آگهی‌های مشابه همان محله چقدر کمتر یا بیشتر است. نقطه‌های کم‌رنگ برآورد کم‌اطمینان دارند؛ خاکستری یعنی برآورد نداریم.
                </p>
              </div>
            ) : (
              <div className='flex items-center gap-2'>
                <span>ارزان‌ترین</span>
                <i className='inline-block h-2 w-24 rounded' style={{ background: 'linear-gradient(to left, hsl(135,70%,28%), hsl(68,70%,28%), hsl(0,70%,28%))' }} />
                <span>گران‌ترین</span>
              </div>
            )}
            {colorMode === 'price' && filters.listing_type !== 'short_term' && (
              <p className='mt-1 text-gray-400 max-w-[230px] leading-relaxed'>
                رنگ بر اساس قیمت کل است؛ محله‌های گران طبیعتاً قرمزترند. برای دیدن ارزان یا گران بودن هر ملک نسبت به همان محله، «نسبت به محله» را بزنید.
              </p>
            )}
          </div>

          {activeListing && (
            <div
              dir='rtl'
              className='absolute top-3 right-3 z-10 bg-white rounded-xl shadow-lg border border-gray-100 p-3 w-[280px] max-w-[90vw]'
            >
              <div className='flex items-center justify-between mb-2'>
                <span className='font-bold text-sm text-gray-800'>خدمات نزدیک</span>
                <button onClick={() => setActiveToken(null)} className='text-gray-400 hover:text-gray-600'>
                  <FaTimes />
                </button>
              </div>
              {servicesLoading && <p className='text-xs text-gray-400'>در حال جستجو...</p>}
              {!servicesLoading && servicesInfo && (
                <div className='flex flex-col gap-1.5'>
                  {[
                    { key: 'hospital', label: 'بیمارستان', icon: <FaHospital className='text-red-500' /> },
                    { key: 'elementary_boy', label: 'دبستان پسرانه', icon: <FaSchool className='text-blue-500' /> },
                    { key: 'elementary_girl', label: 'دبستان دخترانه', icon: <FaSchool className='text-pink-500' /> },
                    { key: 'high_boy', label: 'دبیرستان پسرانه', icon: <FaSchool className='text-blue-700' /> },
                    { key: 'high_girl', label: 'دبیرستان دخترانه', icon: <FaSchool className='text-pink-700' /> },
                  ].map(({ key, label, icon }) => {
                    const item = servicesInfo[key];
                    return (
                      <div key={key} className='flex items-center justify-between text-xs bg-gray-50 rounded-lg px-2 py-1.5'>
                        <div className='flex items-center gap-1.5 text-gray-500'>
                          {icon}
                          <span>{label}</span>
                        </div>
                        {item ? (
                          <span className='text-gray-700 font-semibold truncate max-w-[130px]'>
                            {item.name} · {item.duration_min} د
                          </span>
                        ) : (
                          <span className='text-gray-400'>یافت نشد</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertiesClient;

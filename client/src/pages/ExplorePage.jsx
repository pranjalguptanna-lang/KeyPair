import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import { fetchListings } from '../lib/listingsApi.js';
import { fetchFlatmateRequests } from '../lib/flatmateRequestsApi.js';
import {
  FURNISHING_TYPES,
  GENDER_PREFERENCES,
  LOCATION_PRESETS,
  OWNER_TYPES,
  PROPERTY_TYPES,
  formatINR,
} from '../lib/constants.js';
import ListingCard from '../components/ListingCard.jsx';
import ListingSpotlight from '../components/ListingSpotlight.jsx';
import FlatmateRequestCard from '../components/FlatmateRequestCard.jsx';
import MatchBreakdownDrawer from '../components/MatchBreakdownDrawer.jsx';
import ConnectModal from '../components/ConnectModal.jsx';
import ReportListingModal from '../components/ReportListingModal.jsx';
import ScrollRevealText from '../components/ScrollRevealText.jsx';
import Reveal from '../components/Reveal.jsx';
import CompatibilityBadge from '../components/CompatibilityBadge.jsx';

const INITIAL_FILTERS = {
  q: '',
  city: '',
  area: '',
  propertyType: '',
  ownerType: '',
  genderPreference: '',
  furnishing: '',
  minBudget: '',
  maxBudget: '',
  moveInBefore: '',
  presetId: '',
  lat: '',
  lng: '',
  radiusKm: '10',
  sort: '',
};

export default function ExplorePage() {
  const [dataTab, setDataTab] = useState('listings');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [heroQuery, setHeroQuery] = useState('');

  const [featured, setFeatured] = useState([]);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locating, setLocating] = useState(false);
  const [parallaxY, setParallaxY] = useState(0);

  const [drawerSubject, setDrawerSubject] = useState(null);
  const [connectSubject, setConnectSubject] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);
  const [activeId, setActiveId] = useState(null);

  const explorerRef = useRef(null);
  const showcaseRef = useRef(null);
  const carouselRef = useRef(null);

  // Subtle hero parallax scroll effect
  useEffect(() => {
    let raf = null;
    const onScroll = () => {
      if (raf !== null) return;
      raf = window.requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < 950) setParallaxY(y);
        raf = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf !== null) window.cancelAnimationFrame(raf);
    };
  }, []);

  // Load featured showcase listings once (with photos prioritized)
  useEffect(() => {
    fetchListings({ page: 1, limit: 12, sort: 'newest' })
      .then((res) => {
        const list = res.items || [];
        const withPhotos = list.filter((l) => l.images?.length > 0);
        setFeatured(withPhotos.length >= 3 ? withPhotos : list);
      })
      .catch(() => {});
  }, []);

  const loadResults = useCallback(
    async (page = 1, activeTab = dataTab, activeFilters = filters) => {
      setLoading(true);
      setError(null);
      try {
        const hasGeo = activeFilters.lat !== '' && activeFilters.lng !== '';
        if (activeTab === 'listings') {
          const res = await fetchListings({
            q: activeFilters.q,
            city: activeFilters.city,
            area: activeFilters.area,
            propertyType: activeFilters.propertyType,
            ownerType: activeFilters.ownerType,
            genderPreference: activeFilters.genderPreference,
            furnishing: activeFilters.furnishing,
            minRent: activeFilters.minBudget,
            maxRent: activeFilters.maxBudget,
            lat: hasGeo ? activeFilters.lat : '',
            lng: hasGeo ? activeFilters.lng : '',
            radiusKm: hasGeo ? activeFilters.radiusKm : '',
            sort: activeFilters.sort || (hasGeo ? 'distance' : 'newest'),
            page,
            limit: 12,
          });
          setItems(res.items || []);
          setActiveId((prev) =>
            prev && (res.items || []).some((x) => x.id === prev)
              ? prev
              : res.items?.[0]?.id || null
          );
          setPagination(res.pagination || { page: 1, total: 0, totalPages: 1 });
        } else {
          const res = await fetchFlatmateRequests({
            q: activeFilters.q,
            city: activeFilters.city,
            area: activeFilters.area,
            propertyType: activeFilters.propertyType,
            preferredGender: activeFilters.genderPreference,
            minBudget: activeFilters.minBudget,
            maxBudget: activeFilters.maxBudget,
            moveInBefore: activeFilters.moveInBefore,
            lat: hasGeo ? activeFilters.lat : '',
            lng: hasGeo ? activeFilters.lng : '',
            radiusKm: hasGeo ? activeFilters.radiusKm : '',
            sort: activeFilters.sort || (hasGeo ? 'distance' : 'newest'),
            page,
            limit: 12,
          });
          setItems(res.items || []);
          setActiveId((prev) =>
            prev && (res.items || []).some((x) => x.id === prev)
              ? prev
              : res.items?.[0]?.id || null
          );
          setPagination(res.pagination || { page: 1, total: 0, totalPages: 1 });
        }
      } catch (err) {
        setError(err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [dataTab, filters]
  );

  useEffect(() => {
    loadResults(1, dataTab, filters);
  }, [dataTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const next = { ...filters, q: heroQuery.trim() };
    setFilters(next);
    setDataTab('listings');
    loadResults(1, 'listings', next);
    explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const applyPresetLocation = (presetId) => {
    if (!presetId) {
      setFilters((prev) => ({ ...prev, presetId: '', lat: '', lng: '' }));
      return;
    }
    const preset = LOCATION_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const next = {
      ...filters,
      presetId,
      city: preset.city,
      lat: String(preset.lat),
      lng: String(preset.lng),
      sort: 'distance',
    };
    setFilters(next);
    loadResults(1, dataTab, next);
  };

  const useBrowserLocation = () => {
    if (!navigator.geolocation) {
      setError({ message: 'Geolocation is not supported by your browser.' });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          ...filters,
          presetId: '',
          lat: pos.coords.latitude.toFixed(5),
          lng: pos.coords.longitude.toFixed(5),
          sort: 'distance',
        };
        setFilters(next);
        setLocating(false);
        loadResults(1, dataTab, next);
      },
      () => {
        setLocating(false);
        setError({ message: 'Could not read your location. Pick an area preset instead.' });
      },
      { timeout: 10000 }
    );
  };

  const handleReset = () => {
    setHeroQuery('');
    setFilters(INITIAL_FILTERS);
    loadResults(1, dataTab, INITIAL_FILTERS);
  };

  const scrollCarousel = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const amount = Math.max(300, el.clientWidth * 0.72);
    el.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  const openListingConnect = (item) =>
    setConnectSubject({
      targetType: 'LISTING',
      targetId: item.id,
      title: item.title,
      area: item.address?.area,
      rent: item.pricing?.monthlyRent,
    });

  const openListingBreakdown = (item) =>
    setDrawerSubject({
      targetType: 'LISTING',
      targetId: item.id,
      title: item.title,
      subtitle: `${item.address?.area || ''}, ${item.address?.city || ''}`,
      compatibility: item.compatibility || null,
    });

  const hasGeoActive = filters.lat !== '' && filters.lng !== '';
  const bentoItems = featured.slice(0, 3);
  const carouselItems = featured.slice(0, 8);
  const activeItem = items.find((x) => x.id === activeId) || items[0] || null;

  const openRequestConnect = (item) =>
    setConnectSubject({
      targetType: 'FLATMATE_REQUEST',
      targetId: item.id,
      title: item.title,
      area: item.targetAreas?.[0] || item.city,
    });

  const openRequestBreakdown = (item) =>
    setDrawerSubject({
      targetType: 'FLATMATE_REQUEST',
      targetId: item.id,
      title: item.title,
      subtitle: `${item.user?.name || 'Seeker'} · ${item.city}`,
      compatibility: item.compatibility || null,
    });

  return (
    <div className="kp-page">
      {/* 1. CINEMATIC FULL-BLEED TWILIGHT HERO */}
      <section className="relative flex h-[86vh] min-h-[580px] max-h-[820px] w-full items-end overflow-hidden bg-[#08151d]">
        {/* Background architectural photo with focus-in & subtle parallax */}
        <img
          src="/images/hero-twilight.jpg"
          alt="Modern co-living residence at twilight"
          style={{ transform: `translate3d(0, ${parallaxY * 0.16}px, 0)` }}
          className="kp-hero-media pointer-events-none absolute inset-0 h-[112%] w-full object-cover object-center will-change-transform"
        />

        {/* Atmospheric top & bottom gradient scrims */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#071620]/65 via-transparent to-[#061017]/90" />

        {/* Giant translucent background brand wordmark (matches reference StayGo) */}
        <div
          aria-hidden="true"
          style={{ transform: `translate3d(0, ${parallaxY * -0.08}px, 0)` }}
          className="kp-hero-watermark pointer-events-none absolute inset-x-0 top-[14%] flex select-none justify-center overflow-hidden px-4 sm:top-[11%]"
        >
          <span className="text-[clamp(6.2rem,24vw,19rem)] font-extrabold leading-none tracking-[-0.055em] text-white/24">
            KeyPair
          </span>
        </div>

        {/* Bottom-left Headline & Bottom-right Frosted Search Bar */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 pb-10 sm:px-8 sm:pb-14 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="kp-hero-title max-w-2xl text-[clamp(2.3rem,5.4vw,4.25rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-white">
            Find Your Perfect Stay
            <br />
            with the Best Match
          </h1>

          <form
            onSubmit={handleHeroSearch}
            className="kp-hero-search flex w-full max-w-md items-center gap-2 rounded-full border border-white/25 bg-white/14 p-1.5 shadow-2xl backdrop-blur-xl"
          >
            <Search className="ml-3 h-4 w-4 shrink-0 text-white/75" />
            <input
              type="text"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder="Search area, city, or PG..."
              className="w-full bg-transparent py-2 text-sm text-white placeholder:text-white/70 focus:outline-none"
            />
            <button
              type="submit"
              className="kp-accent-btn shrink-0 rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* 2. EDITORIAL "OUR STORY" SECTION WITH SCROLL-LINKED WORD REVEAL */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between gap-8 lg:col-span-4">
            <span className="text-xs font-semibold tracking-wide text-[var(--kp-ink-muted)]">
              Our Story
            </span>
            <p className="max-w-xs text-xs leading-relaxed text-[var(--kp-ink-muted)]">
              Verified PGs, co-living spaces, and flatmates — with{' '}
              <strong className="font-semibold text-[var(--kp-ink)]">masked phone numbers</strong>{' '}
              until both sides accept to connect.
            </p>
          </div>

          <div className="lg:col-span-8">
            <ScrollRevealText
              text="From quiet single rooms to vibrant co-living flats, we connect you with stays and flatmates that fit your lifestyle wherever the city takes you."
              className="text-[clamp(1.65rem,3.4vw,2.75rem)] font-medium leading-[1.24] tracking-[-0.025em] text-[var(--kp-ink)]"
            />

            <button
              type="button"
              onClick={() =>
                (showcaseRef.current || explorerRef.current)?.scrollIntoView({
                  behavior: 'smooth',
                })
              }
              className="group mt-9 inline-flex items-center gap-3 rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] py-1.5 pl-5 pr-1.5 text-sm font-medium text-[var(--kp-ink)] transition hover:border-[var(--kp-accent)]"
            >
              <span>Explore Stays</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--kp-accent)] text-white transition group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC FEATURED PHOTO SHOWCASE (from live Atlas data) */}
      {bentoItems.length >= 3 && (
        <section ref={showcaseRef} className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
          <Reveal>
            <div className="grid gap-4 lg:grid-cols-12">
              {/* Large left featured card */}
              <div
                onClick={() => openListingConnect(bentoItems[0])}
                className="group relative min-h-[340px] cursor-pointer overflow-hidden rounded-[22px] bg-[var(--kp-bg-soft)] lg:col-span-7 lg:min-h-[460px]"
              >
                <img
                  src={bentoItems[0].images?.[0]}
                  alt={bentoItems[0].title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md">
                        {bentoItems[0].ownerType === 'DIRECT' ? 'Direct · Zero Fee' : 'Broker'}
                      </span>
                      <span className="rounded-full bg-[var(--kp-accent)] px-2.5 py-0.5 text-[11px] font-semibold">
                        {formatINR(bentoItems[0].pricing?.monthlyRent)}/mo
                      </span>
                    </div>
                    <h3 className="max-w-lg text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                      {bentoItems[0].title}
                    </h3>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/80">
                      <MapPin className="h-3.5 w-3.5" />
                      {bentoItems[0].address?.area}, {bentoItems[0].address?.city}
                      {bentoItems[0].owner?.verifiedBadge && (
                        <>
                          <span>·</span>
                          <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Verified</span>
                        </>
                      )}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/15 backdrop-blur-md transition group-hover:bg-[var(--kp-accent)] group-hover:border-transparent">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>

              {/* Two stacked right cards */}
              <div className="grid gap-4 lg:col-span-5">
                {bentoItems.slice(1, 3).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => openListingConnect(item)}
                    className="group relative min-h-[215px] cursor-pointer overflow-hidden rounded-[22px] bg-[var(--kp-bg-soft)]"
                  >
                    <img
                      src={item.images?.[0]}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-semibold tracking-tight">
                          {item.title}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-white/80">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            {item.address?.area}, {item.address?.city}
                          </span>
                          <span>·</span>
                          <span className="font-semibold text-amber-300">
                            {formatINR(item.pricing?.monthlyRent)}/mo
                          </span>
                        </p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/15 backdrop-blur-md transition group-hover:bg-[var(--kp-accent)] group-hover:border-transparent">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* 4. HORIZONTAL CAROUSEL: "Discover Your Ideal Space" */}
      {carouselItems.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight tracking-[-0.03em] text-[var(--kp-ink)]">
                Discover Your
                <br />
                Ideal Space
              </h2>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollCarousel(-1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] text-[var(--kp-ink)] transition hover:border-[var(--kp-ink)]"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(1)}
                  className="kp-accent-btn flex h-10 w-10 items-center justify-center rounded-full"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              ref={carouselRef}
              className="kp-no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
            >
              {carouselItems.map((listing) => (
                <div
                  key={listing.id}
                  onClick={() => openListingConnect(listing)}
                  className="group w-[270px] shrink-0 cursor-pointer snap-start sm:w-[310px]"
                >
                  <div className="aspect-[4/4.2] w-full overflow-hidden rounded-[16px] bg-[var(--kp-bg-soft)]">
                    <img
                      src={listing.images?.[0]}
                      alt={listing.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <h3 className="truncate text-sm font-semibold text-[var(--kp-ink)]">
                      {listing.title}
                    </h3>
                    <span className="shrink-0 text-sm font-bold text-[var(--kp-ink)]">
                      {formatINR(listing.pricing?.monthlyRent)}
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--kp-ink-muted)]">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {listing.address?.area}, {listing.address?.city}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* 5. FULL INTERACTIVE EXPLORER (Listings / Flatmates + Geo Radius Filters) */}
      <section
        ref={explorerRef}
        className="scroll-mt-24 border-t border-[var(--kp-border)] bg-[var(--kp-bg-soft)]/60 py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--kp-accent)]">
                Browse Live Directory
              </span>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--kp-ink)] sm:text-3xl">
                {dataTab === 'listings' ? 'All Verified Stays' : 'Flatmate Requests'}
              </h2>
            </div>

            <div className="inline-flex self-start rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] p-1">
              <button
                type="button"
                onClick={() => {
                  setDataTab('listings');
                  setFilters((p) => ({ ...p, sort: '' }));
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  dataTab === 'listings'
                    ? 'bg-[var(--kp-ink)] text-[var(--kp-bg)]'
                    : 'text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]'
                }`}
              >
                <Building2 className="h-3.5 w-3.5" />
                Listings
              </button>
              <button
                type="button"
                onClick={() => {
                  setDataTab('requests');
                  setFilters((p) => ({ ...p, sort: '' }));
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  dataTab === 'requests'
                    ? 'bg-[var(--kp-ink)] text-[var(--kp-bg)]'
                    : 'text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Flatmates
              </button>
            </div>
          </div>

          {/* Search & filter bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadResults(1, dataTab, filters);
            }}
            className="kp-surface mt-6 rounded-[22px] border p-3.5 shadow-sm"
          >
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kp-ink-muted)]" />
                <input
                  type="text"
                  value={filters.q}
                  onChange={(e) => updateFilter('q', e.target.value)}
                  placeholder={
                    dataTab === 'listings'
                      ? 'Search Park Street, Indiranagar, PG, or room...'
                      : 'Search flatmate bio, neighborhood, or lifestyle...'
                  }
                  className="w-full rounded-full bg-[var(--kp-bg-soft)] py-2.5 pl-10 pr-4 text-sm text-[var(--kp-ink)] placeholder:text-[var(--kp-ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--kp-accent)]/35"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {['', 'Kolkata', 'Bengaluru'].map((cityName) => {
                  const active = filters.city.toLowerCase() === cityName.toLowerCase();
                  return (
                    <button
                      key={cityName || 'all'}
                      type="button"
                      onClick={() => {
                        const next = {
                          ...filters,
                          city: cityName,
                          presetId: '',
                          lat: '',
                          lng: '',
                        };
                        setFilters(next);
                        loadResults(1, dataTab, next);
                      }}
                      className={`rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                        active
                          ? 'border-[var(--kp-ink)] bg-[var(--kp-ink)] text-[var(--kp-bg)]'
                          : 'border-[var(--kp-border)] text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]'
                      }`}
                    >
                      {cityName || 'All Cities'}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setShowFilters((s) => !s)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    showFilters
                      ? 'border-[var(--kp-accent)] bg-[var(--kp-accent-soft)] text-[var(--kp-accent)]'
                      : 'border-[var(--kp-border)] text-[var(--kp-ink)] hover:border-[var(--kp-accent)]'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filters
                </button>

                <button
                  type="submit"
                  className="kp-accent-btn rounded-full px-5 py-2 text-xs font-semibold"
                >
                  Apply
                </button>
              </div>
            </div>

            {showFilters && (
              <div className="mt-4 space-y-4 border-t border-[var(--kp-border)] pt-4">
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    type="number"
                    min={0}
                    value={filters.minBudget}
                    onChange={(e) => updateFilter('minBudget', e.target.value)}
                    placeholder={dataTab === 'listings' ? 'Min Rent (₹)' : 'Min Budget (₹)'}
                    className="rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={filters.maxBudget}
                    onChange={(e) => updateFilter('maxBudget', e.target.value)}
                    placeholder={dataTab === 'listings' ? 'Max Rent (₹)' : 'Max Budget (₹)'}
                    className="rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:outline-none"
                  />
                  <select
                    value={filters.propertyType}
                    onChange={(e) => updateFilter('propertyType', e.target.value)}
                    className="rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:outline-none"
                  >
                    <option value="">All Property Types</option>
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filters.genderPreference}
                    onChange={(e) => updateFilter('genderPreference', e.target.value)}
                    className="rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:outline-none"
                  >
                    <option value="">Any Gender</option>
                    {GENDER_PREFERENCES.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>

                  {dataTab === 'listings' ? (
                    <>
                      <select
                        value={filters.ownerType}
                        onChange={(e) => updateFilter('ownerType', e.target.value)}
                        className="rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:outline-none"
                      >
                        <option value="">Direct &amp; Broker</option>
                        {OWNER_TYPES.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                      <select
                        value={filters.furnishing}
                        onChange={(e) => updateFilter('furnishing', e.target.value)}
                        className="rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:outline-none"
                      >
                        <option value="">Any Furnishing</option>
                        {FURNISHING_TYPES.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={filters.area}
                        onChange={(e) => updateFilter('area', e.target.value)}
                        placeholder="Target area (e.g. Koramangala)"
                        className="rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:outline-none"
                      />
                      <input
                        type="date"
                        value={filters.moveInBefore}
                        onChange={(e) => updateFilter('moveInBefore', e.target.value)}
                        className="rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:outline-none"
                      />
                    </>
                  )}

                  <select
                    value={filters.sort}
                    onChange={(e) => updateFilter('sort', e.target.value)}
                    className="rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:outline-none sm:col-span-2"
                  >
                    <option value="">{hasGeoActive ? 'Nearest First' : 'Newest First'}</option>
                    {hasGeoActive && <option value="distance">Nearest First</option>}
                    <option value="newest">Newest First</option>
                    {dataTab === 'listings' ? (
                      <>
                        <option value="rent_asc">Rent: Low to High</option>
                        <option value="rent_desc">Rent: High to Low</option>
                      </>
                    ) : (
                      <>
                        <option value="budget_asc">Budget: Low to High</option>
                        <option value="move_in">Earliest Move-in</option>
                      </>
                    )}
                  </select>
                </div>

                {/* Radius search bar */}
                <div className="flex flex-col gap-3 rounded-2xl bg-[var(--kp-bg-soft)] p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--kp-ink)]">
                      <Compass className="h-4 w-4 text-[var(--kp-accent)]" />
                      Radius Search
                    </span>
                    <select
                      value={filters.presetId}
                      onChange={(e) => applyPresetLocation(e.target.value)}
                      className="rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] px-3 py-1.5 text-xs font-medium text-[var(--kp-ink)] focus:outline-none"
                    >
                      <option value="">Pick a neighborhood...</option>
                      {LOCATION_PRESETS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={useBrowserLocation}
                      disabled={locating}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] px-3 py-1.5 text-xs font-medium text-[var(--kp-ink)] hover:border-[var(--kp-accent)]"
                    >
                      <LocateFixed className="h-3.5 w-3.5 text-[var(--kp-accent)]" />
                      {locating ? 'Locating...' : 'Near me'}
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-xs font-medium text-[var(--kp-ink)]">
                      <span>Within {filters.radiusKm} km</span>
                      <input
                        type="range"
                        min={1}
                        max={50}
                        value={filters.radiusKm}
                        onChange={(e) => updateFilter('radiusKm', e.target.value)}
                        className="w-24 accent-[#e67a1a]"
                        disabled={!hasGeoActive}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            )}
          </form>

          {/* Results meta */}
          <div className="mt-6 flex items-center justify-between text-xs text-[var(--kp-ink-muted)]">
            <span>
              {loading
                ? 'Updating results...'
                : `${pagination.total || 0} ${dataTab === 'listings' ? 'stay' : 'request'}${
                    pagination.total === 1 ? '' : 's'
                  }`}
              {hasGeoActive ? ` within ${filters.radiusKm} km` : ''}
            </span>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error.message}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-[var(--kp-ink-muted)]">
              <Loader2 className="h-7 w-7 animate-spin text-[var(--kp-accent)]" />
              <p className="mt-2 text-sm">Loading {dataTab}...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="kp-surface mt-6 rounded-[22px] border border-dashed px-6 py-16 text-center">
              {dataTab === 'listings' ? (
                <Building2 className="mx-auto h-10 w-10 text-[var(--kp-ink-faint)]" />
              ) : (
                <Users className="mx-auto h-10 w-10 text-[var(--kp-ink-faint)]" />
              )}
              <h3 className="mt-3 text-lg font-semibold text-[var(--kp-ink)]">No matches yet</h3>
              <p className="mt-1 text-sm text-[var(--kp-ink-muted)]">
                Try widening your radius, clearing filters, or posting your own.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="kp-accent-btn mt-5 rounded-full px-5 py-2 text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop: Left compact list + Right sticky popped-out Spotlight */}
              <div className="mt-6 hidden gap-6 lg:grid lg:grid-cols-12 lg:items-start">
                <div className="kp-slim-scroll max-h-[760px] space-y-2.5 overflow-y-auto pr-1.5 lg:col-span-5">
                  {items.map((item) => {
                    const isActive = activeItem?.id === item.id;
                    if (dataTab === 'listings') {
                      const isDirect = item.ownerType === 'DIRECT';
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveId(item.id)}
                          onFocus={() => setActiveId(item.id)}
                          onClick={() => setActiveId(item.id)}
                          className={`group flex w-full items-center gap-3.5 rounded-[18px] border p-2.5 text-left transition duration-200 ${
                            isActive
                              ? 'border-[var(--kp-accent)] bg-[var(--kp-card)] shadow-[0_12px_30px_-16px_rgba(230,122,26,0.45)] ring-1 ring-[var(--kp-accent)]/40'
                              : 'border-[var(--kp-border)] bg-[var(--kp-card)]/65 hover:border-[var(--kp-accent)]/50 hover:bg-[var(--kp-card)]'
                          }`}
                        >
                          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-[13px] bg-[var(--kp-bg-soft)]">
                            {item.images?.[0] ? (
                              <img
                                src={item.images[0]}
                                alt={item.title}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                loading="lazy"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-[var(--kp-ink-faint)]">
                                <Building2 className="h-6 w-6" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="truncate text-sm font-semibold text-[var(--kp-ink)]">
                                {item.title}
                              </h3>
                              <span className="shrink-0 text-sm font-bold text-[var(--kp-ink)]">
                                {formatINR(item.pricing?.monthlyRent)}
                              </span>
                            </div>

                            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[var(--kp-ink-muted)]">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="truncate">
                                {item.address?.area}, {item.address?.city}
                              </span>
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  isDirect
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                {isDirect ? 'Direct · 0%' : 'Broker'}
                              </span>
                              {item.compatibility?.score !== undefined && (
                                <CompatibilityBadge
                                  score={item.compatibility.score}
                                  tier={item.compatibility.tier}
                                />
                              )}
                              {item.distanceKm !== undefined && (
                                <span className="text-[10px] font-medium text-[var(--kp-ink-muted)]">
                                  · {item.distanceKm} km
                                </span>
                              )}
                            </div>
                          </div>

                          <ChevronRight
                            className={`h-4 w-4 shrink-0 transition ${
                              isActive
                                ? 'translate-x-0.5 text-[var(--kp-accent)]'
                                : 'text-[var(--kp-ink-faint)]'
                            }`}
                          />
                        </button>
                      );
                    }

                    const seeker = item.user || {};
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveId(item.id)}
                        onFocus={() => setActiveId(item.id)}
                        onClick={() => setActiveId(item.id)}
                        className={`group flex w-full items-center gap-3.5 rounded-[18px] border p-3.5 text-left transition duration-200 ${
                          isActive
                            ? 'border-[var(--kp-accent)] bg-[var(--kp-card)] shadow-[0_12px_30px_-16px_rgba(230,122,26,0.45)] ring-1 ring-[var(--kp-accent)]/40'
                            : 'border-[var(--kp-border)] bg-[var(--kp-card)]/65 hover:border-[var(--kp-accent)]/50 hover:bg-[var(--kp-card)]'
                        }`}
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--kp-accent-soft)] text-sm font-bold text-[var(--kp-accent)]">
                          {(seeker.name || 'U').slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold text-[var(--kp-ink)]">
                              {item.title}
                            </span>
                            <span className="shrink-0 text-xs font-bold text-[var(--kp-accent)]">
                              {formatINR(item.budget?.max)}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[var(--kp-ink-muted)]">
                            {seeker.name || 'Seeker'} · {item.targetAreas?.slice(0, 2).join(', ')}
                          </p>
                          {item.compatibility?.score !== undefined && (
                            <div className="mt-1.5">
                              <CompatibilityBadge
                                score={item.compatibility.score}
                                tier={item.compatibility.tier}
                              />
                            </div>
                          )}
                        </div>
                        <ChevronRight
                          className={`h-4 w-4 shrink-0 transition ${
                            isActive
                              ? 'translate-x-0.5 text-[var(--kp-accent)]'
                              : 'text-[var(--kp-ink-faint)]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Sticky popped-out preview panel on right */}
                <div className="lg:sticky lg:top-24 lg:col-span-7">
                  <ListingSpotlight
                    item={activeItem}
                    type={dataTab}
                    onOpenBreakdown={
                      dataTab === 'listings' ? openListingBreakdown : openRequestBreakdown
                    }
                    onConnect={dataTab === 'listings' ? openListingConnect : openRequestConnect}
                    onReport={dataTab === 'listings' ? (item) => setReportTarget(item) : undefined}
                  />
                </div>
              </div>

              {/* Mobile / Tablet fallback grid */}
              <div className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:hidden">
                {dataTab === 'listings'
                  ? items.map((listing, idx) => (
                      <Reveal key={listing.id} delay={(idx % 6) * 50}>
                        <ListingCard
                          listing={listing}
                          onOpenBreakdown={openListingBreakdown}
                          onConnect={openListingConnect}
                          onReport={(item) => setReportTarget(item)}
                        />
                      </Reveal>
                    ))
                  : items.map((reqItem, idx) => (
                      <Reveal key={reqItem.id} delay={(idx % 6) * 50}>
                        <FlatmateRequestCard
                          request={reqItem}
                          onOpenBreakdown={openRequestBreakdown}
                          onConnect={openRequestConnect}
                        />
                      </Reveal>
                    ))}
              </div>
            </>
          )}

          {pagination.totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1 || loading}
                onClick={() => loadResults(pagination.page - 1)}
                className="rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] px-4 py-2 text-xs font-medium text-[var(--kp-ink)] disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 text-xs text-[var(--kp-ink-muted)]">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages || loading}
                onClick={() => loadResults(pagination.page + 1)}
                className="kp-accent-btn rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>

      <MatchBreakdownDrawer
        open={Boolean(drawerSubject)}
        subject={drawerSubject}
        onClose={() => setDrawerSubject(null)}
        onRequestConnect={(subject) => {
          setDrawerSubject(null);
          setConnectSubject(subject);
        }}
      />

      <ConnectModal
        open={Boolean(connectSubject)}
        subject={connectSubject}
        onClose={() => setConnectSubject(null)}
      />

      <ReportListingModal
        open={Boolean(reportTarget)}
        listing={reportTarget}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}

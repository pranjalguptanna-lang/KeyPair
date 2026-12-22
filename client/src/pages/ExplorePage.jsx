import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  Compass,
  Loader2,
  LocateFixed,
  Search,
  ShieldCheck,
  Sparkles,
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
} from '../lib/constants.js';
import ListingCard from '../components/ListingCard.jsx';
import FlatmateRequestCard from '../components/FlatmateRequestCard.jsx';
import MatchBreakdownDrawer from '../components/MatchBreakdownDrawer.jsx';
import ConnectModal from '../components/ConnectModal.jsx';
import ReportListingModal from '../components/ReportListingModal.jsx';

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

const CARD_TONES = ['yellow', 'blue', 'pink', 'mint', 'orange', 'lime'];

const FOLDER_META = {
  listings: {
    tabBg: 'bg-[#FFE14D]',
    bodyBg: 'bg-[#FFE14D]',
    title: 'LIVE ROOMS & PGS',
    desc: 'Zero-brokerage direct stays and verified co-living rooms across Kolkata & Bengaluru.',
  },
  requests: {
    tabBg: 'bg-[#6F85FF]',
    bodyBg: 'bg-[#6F85FF]',
    title: 'FLATMATE REQUESTS',
    desc: 'Match by sleep schedule, cleanliness, smoking, diet, and overlapping budget ranges.',
  },
  filters: {
    tabBg: 'bg-[#FF9CEE]',
    bodyBg: 'bg-[#FF9CEE]',
    title: 'RADIUS & SMART FILTERS',
    desc: 'Dial in your exact neighborhood radius, budget window, furnishing, and source.',
  },
};

export default function ExplorePage() {
  const [folderTab, setFolderTab] = useState('listings');
  const [dataTab, setDataTab] = useState('listings');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locating, setLocating] = useState(false);

  const [drawerSubject, setDrawerSubject] = useState(null);
  const [connectSubject, setConnectSubject] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);
  const gridRef = useRef(null);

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

  const switchFolder = (nextTab) => {
    setFolderTab(nextTab);
    if (nextTab === 'listings' || nextTab === 'requests') {
      setDataTab(nextTab);
      setFilters((p) => ({ ...p, sort: '' }));
    }
  };

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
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
    setFilters(INITIAL_FILTERS);
    loadResults(1, dataTab, INITIAL_FILTERS);
  };

  const hasGeoActive = filters.lat !== '' && filters.lng !== '';
  const activeFolder = FOLDER_META[folderTab];

  return (
    <div>
      {/* 1. HERO SECTION (Dark Blueprint Grid + Outlined Text + Dashed Sticker Badge) */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-10 text-center sm:px-8 sm:pt-14">
        <div className="inline-flex flex-wrap items-center justify-center gap-3">
          <span className="kp-sticker -rotate-3 rounded-full bg-[#FFE14D] px-4 py-1 text-xs font-bold uppercase text-[#151515]">
            Kolkata · Bengaluru
          </span>
          <span className="kp-sticker rotate-2 rounded-full bg-[#FF9CEE] px-4 py-1 text-xs font-bold uppercase text-[#151515]">
            0% Brokerage Options
          </span>
        </div>

        <h1 className="kp-display mt-5 text-[clamp(2.8rem,7.8vw,6rem)] uppercase leading-[0.94]">
          <span className="text-[var(--kp-heading-yellow)]">EXPERIENCE </span>
          <span className="kp-stroke-white">SMARTER</span>
          <br />
          <span className="inline-flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#FF9A4D] bg-white text-[#151515] sm:h-16 sm:w-16">
              <ArrowUpRight className="h-7 w-7 sm:h-8 sm:w-8" />
            </span>
            <span className="kp-stroke-white">WAYS OF</span>
          </span>
          <br />
          <span className="kp-ink">PERFECT </span>
          <span className="inline-block border-2 border-dashed border-[#151515] bg-[#6F85FF] px-4 py-0.5 text-[#151515] sm:px-6">
            LIVING
          </span>
        </h1>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="rounded-full border-2 border-[#151515] bg-[#FFE14D] px-7 py-3 text-sm font-bold uppercase tracking-wide text-[#151515] shadow-[0_4px_0_rgba(21,21,21,0.28)] transition hover:-translate-y-0.5"
          >
            Explore Listings
          </button>
          <Link
            to="/create"
            className="kp-pill rounded-full border-2 px-7 py-3 text-sm font-bold uppercase tracking-wide transition hover:bg-[#FF9CEE] hover:text-[#151515]"
          >
            Post Room / Request
          </Link>
        </div>
      </section>

      {/* 2. 3-COLUMN CONNECTED FEATURE CARDS (Yellow / Blue / Pink with dark binder links) */}
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="kp-display kp-ink text-3xl uppercase leading-[1.02] sm:text-5xl">
            OUR SPECIAL FEATURES
            <br />
            FOR YOUR{' '}
            <span className="kp-sticker inline-block -rotate-2 rounded-full bg-[#9CE35B] px-5 py-0.5 text-[#151515]">
              HOUSING
            </span>
          </h2>
          <p className="kp-muted max-w-xs text-xs leading-relaxed">
            Zero-brokerage listings, weighted lifestyle scores, and masked phone numbers until both
            sides agree.
          </p>
        </div>

        <div className="relative grid gap-4 md:grid-cols-3 md:gap-5">
          {[
            {
              bg: 'bg-[#FFE14D]',
              icon: Building2,
              title: 'Direct Rooms',
              desc: 'Filter broker-free PGs and shared flats with rent, deposit, and utility breakdowns upfront.',
            },
            {
              bg: 'bg-[#6F85FF]',
              icon: Sparkles,
              title: 'Smart Match',
              desc: 'Weighted 0–100% lifestyle compatibility on sleep, smoking, cleanliness, diet, and tags.',
            },
            {
              bg: 'bg-[#FF9CEE]',
              icon: ShieldCheck,
              title: 'Safe Connect',
              desc: 'Phone numbers & emails stay masked until a Request-to-Connect is mutually accepted.',
            },
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className={`kp-card-pop relative rounded-[24px] p-6 text-[#151515] ${card.bg}`}
              >
                {/* Binder clip connector bars on desktop */}
                {i < 2 && (
                  <div
                    className="pointer-events-none absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-5 md:flex"
                    aria-hidden="true"
                  >
                    <span className="h-2.5 w-6 rounded-full bg-[#151515] ring-2 ring-white/30" />
                    <span className="h-2.5 w-6 rounded-full bg-[#151515] ring-2 ring-white/30" />
                  </div>
                )}
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#151515] bg-white shadow-[0_4px_0_#151515]">
                  <Icon className="h-7 w-7 text-[#151515]" />
                </div>
                <h3 className="kp-display mt-5 text-2xl uppercase text-[#151515]">{card.title}</h3>
                <p className="mt-2 text-xs font-medium leading-relaxed text-[#151515]/80">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. FOLDER-TABS INTERACTIVE EXPLORER */}
      <section ref={gridRef} className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-12 sm:px-8">
        <div className="mb-6">
          <h2 className="kp-display kp-ink text-3xl uppercase leading-[1.04] sm:text-5xl">
            OUR PLATFORM IS{' '}
            <span className="kp-sticker inline-block rotate-1 rounded-full bg-[#5CE5A5] px-5 py-0.5 text-[#151515]">
              EASY
            </span>{' '}
            TO USE
            <br />
            AND SAFE FOR YOUR MOVE
          </h2>
        </div>

        {/* Overlapping folder tabs */}
        <div className="relative">
          <div className="flex items-end gap-1.5 pl-1 sm:pl-4">
            {[
              { id: 'listings', label: 'Listings', bg: 'bg-[#FFE14D]' },
              { id: 'requests', label: 'Flatmates', bg: 'bg-[#6F85FF]' },
              { id: 'filters', label: 'Radius & Filters', bg: 'bg-[#FF9CEE]' },
            ].map((t) => {
              const active = folderTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchFolder(t.id)}
                  className={`rounded-t-[20px] border-2 border-b-0 border-[#151515] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#151515] transition sm:px-7 sm:text-sm ${
                    t.bg
                  } ${active ? 'relative z-20 -mb-[2px] pb-3.5' : 'opacity-80 hover:opacity-100'}`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Folder body */}
          <div
            className={`kp-card-pop relative z-10 rounded-[26px] rounded-tl-none p-5 text-[#151515] sm:p-7 ${activeFolder.bodyBg}`}
          >
            {/* Floating dashed sticker matching "TOTALLY FREE!" */}
            <span className="kp-sticker pointer-events-none absolute -bottom-3 right-6 hidden -rotate-6 rounded-xl bg-[#FF9A4D] px-3 py-1 text-[11px] font-black uppercase text-[#151515] sm:inline-block">
              Zero Spam!
            </span>

            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-sm">
                <h3 className="kp-display text-2xl uppercase text-[#151515] sm:text-3xl">
                  {activeFolder.title}
                </h3>
                <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[#151515]/80">
                  {activeFolder.desc}
                </p>
              </div>

              {/* Embedded white search console */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadResults(1, dataTab, filters);
                }}
                className="flex-1 rounded-[22px] border-2 border-[#151515] bg-white p-3.5 shadow-[0_5px_0_rgba(21,21,21,0.18)]"
              >
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#151515]/45" />
                    <input
                      type="text"
                      value={filters.q}
                      onChange={(e) => updateFilter('q', e.target.value)}
                      placeholder={
                        dataTab === 'listings'
                          ? 'Search Park Street, Indiranagar, PG...'
                          : 'Search flatmate bio or neighborhood...'
                      }
                      className="w-full rounded-full border border-[#151515]/20 bg-[#F7F7F5] py-2 pl-9 pr-3 text-sm font-medium text-[#151515] focus:border-[#151515] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[#151515] px-5 py-2 text-xs font-bold uppercase tracking-wide text-[#FFE14D] transition hover:brightness-125"
                  >
                    Search
                  </button>
                </div>

                {/* Quick city & action pills */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {['Kolkata', 'Bengaluru'].map((cityName) => {
                    const active = filters.city.toLowerCase() === cityName.toLowerCase();
                    return (
                      <button
                        key={cityName}
                        type="button"
                        onClick={() => {
                          const next = {
                            ...filters,
                            city: active ? '' : cityName,
                            presetId: '',
                            lat: '',
                            lng: '',
                          };
                          setFilters(next);
                          loadResults(1, dataTab, next);
                        }}
                        className={`rounded-full border border-[#151515] px-3 py-1 text-[11px] font-bold uppercase transition ${
                          active
                            ? 'bg-[#FFE14D] text-[#151515]'
                            : 'bg-white text-[#151515] hover:bg-[#151515]/5'
                        }`}
                      >
                        {cityName}
                      </button>
                    );
                  })}

                  <select
                    value={filters.presetId}
                    onChange={(e) => applyPresetLocation(e.target.value)}
                    className="rounded-full border border-[#151515] bg-white px-3 py-1 text-[11px] font-bold text-[#151515] focus:outline-none"
                  >
                    <option value="">Radius Anchor...</option>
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
                    className="inline-flex items-center gap-1 rounded-full border border-[#151515] bg-[#5CE5A5] px-3 py-1 text-[11px] font-bold text-[#151515]"
                  >
                    <LocateFixed className="h-3 w-3" />
                    {locating ? 'Locating...' : 'Near me'}
                  </button>

                  {(filters.city || filters.q || hasGeoActive || filters.minBudget || filters.maxBudget) && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1 rounded-full border border-[#151515]/30 px-2.5 py-1 text-[11px] font-bold text-[#151515]/70 hover:bg-[#151515]/5"
                    >
                      <X className="h-3 w-3" />
                      Clear
                    </button>
                  )}
                </div>

                {/* Extra filters when Radius & Filters tab is active */}
                {folderTab === 'filters' && (
                  <div className="mt-3 grid gap-2.5 border-t border-[#151515]/10 pt-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                      type="number"
                      min={0}
                      value={filters.minBudget}
                      onChange={(e) => updateFilter('minBudget', e.target.value)}
                      placeholder="Min ₹"
                      className="rounded-xl border border-[#151515]/20 px-3 py-1.5 text-xs font-medium"
                    />
                    <input
                      type="number"
                      min={0}
                      value={filters.maxBudget}
                      onChange={(e) => updateFilter('maxBudget', e.target.value)}
                      placeholder="Max ₹"
                      className="rounded-xl border border-[#151515]/20 px-3 py-1.5 text-xs font-medium"
                    />
                    <select
                      value={filters.propertyType}
                      onChange={(e) => updateFilter('propertyType', e.target.value)}
                      className="rounded-xl border border-[#151515]/20 bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="">All Property Types</option>
                      {PROPERTY_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={filters.ownerType}
                      onChange={(e) => updateFilter('ownerType', e.target.value)}
                      className="rounded-xl border border-[#151515]/20 bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="">Direct &amp; Broker</option>
                      {OWNER_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={filters.genderPreference}
                      onChange={(e) => updateFilter('genderPreference', e.target.value)}
                      className="rounded-xl border border-[#151515]/20 bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="">Any Gender</option>
                      {GENDER_PREFERENCES.map((g) => (
                        <option key={g.value} value={g.value}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={filters.furnishing}
                      onChange={(e) => updateFilter('furnishing', e.target.value)}
                      className="rounded-xl border border-[#151515]/20 bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="">Any Furnishing</option>
                      {FURNISHING_TYPES.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-2 rounded-xl border border-[#151515]/20 px-3 py-1.5 text-xs font-bold sm:col-span-2">
                      <Compass className="h-3.5 w-3.5 text-[#2B62EA]" />
                      <span>{filters.radiusKm} km</span>
                      <input
                        type="range"
                        min={1}
                        max={50}
                        value={filters.radiusKm}
                        onChange={(e) => updateFilter('radiusKm', e.target.value)}
                        className="flex-1 accent-[#151515]"
                        disabled={!hasGeoActive}
                      />
                    </label>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Count bar */}
        <div className="kp-muted mt-8 flex items-center justify-between text-xs font-bold uppercase tracking-wide">
          <span>
            {loading
              ? 'Loading...'
              : `${pagination.total || 0} ${dataTab === 'listings' ? 'Listings' : 'Flatmate Requests'}`}
            {hasGeoActive ? ` · within ${filters.radiusKm} km` : ''}
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => switchFolder('listings')}
              className={`rounded-full px-3 py-1 ${
                dataTab === 'listings' ? 'border border-[#151515] bg-[#FFE14D] text-[#151515]' : 'kp-pill border'
              }`}
            >
              Listings
            </button>
            <button
              type="button"
              onClick={() => switchFolder('requests')}
              className={`rounded-full px-3 py-1 ${
                dataTab === 'requests' ? 'border border-[#151515] bg-[#6F85FF] text-[#151515]' : 'kp-pill border'
              }`}
            >
              Flatmates
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-[#151515] bg-[#FF7B7B] px-4 py-3 text-sm font-bold text-[#151515]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error.message}</span>
          </div>
        )}

        {loading ? (
          <div className="kp-muted flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#FFE14D]" />
            <p className="mt-2 text-sm font-bold uppercase">Loading {dataTab}...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="kp-border kp-pill mt-6 rounded-[26px] border-2 border-dashed px-6 py-16 text-center">
            {dataTab === 'listings' ? (
              <Building2 className="kp-muted mx-auto h-10 w-10" />
            ) : (
              <Users className="kp-muted mx-auto h-10 w-10" />
            )}
            <h3 className="kp-display kp-ink mt-3 text-2xl uppercase">No matches yet</h3>
            <p className="kp-muted mt-1 text-sm">
              Try widening your radius, clearing city filters, or posting your own.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 rounded-full border-2 border-[#151515] bg-[#FFE14D] px-5 py-2 text-xs font-bold uppercase text-[#151515]"
            >
              Reset Filters
            </button>
          </div>
        ) : dataTab === 'listings' ? (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((listing, idx) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                tone={CARD_TONES[idx % CARD_TONES.length]}
                onOpenBreakdown={(item) =>
                  setDrawerSubject({
                    targetType: 'LISTING',
                    targetId: item.id,
                    title: item.title,
                    subtitle: `${item.address?.area || ''}, ${item.address?.city || ''}`,
                    compatibility: item.compatibility || null,
                  })
                }
                onConnect={(item) =>
                  setConnectSubject({
                    targetType: 'LISTING',
                    targetId: item.id,
                    title: item.title,
                    area: item.address?.area,
                    rent: item.pricing?.monthlyRent,
                  })
                }
                onReport={(item) => setReportTarget(item)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((reqItem, idx) => (
              <FlatmateRequestCard
                key={reqItem.id}
                request={reqItem}
                tone={CARD_TONES[(idx + 1) % CARD_TONES.length]}
                onOpenBreakdown={(item) =>
                  setDrawerSubject({
                    targetType: 'FLATMATE_REQUEST',
                    targetId: item.id,
                    title: item.title,
                    subtitle: `${item.user?.name || 'Seeker'} · ${item.city}`,
                    compatibility: item.compatibility || null,
                  })
                }
                onConnect={(item) =>
                  setConnectSubject({
                    targetType: 'FLATMATE_REQUEST',
                    targetId: item.id,
                    title: item.title,
                    area: item.targetAreas?.[0] || item.city,
                  })
                }
              />
            ))}
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() => loadResults(pagination.page - 1)}
              className="kp-pill rounded-full border px-4 py-2 text-xs font-bold uppercase hover:bg-[#FFE14D] hover:text-[#151515] disabled:opacity-40"
            >
              Prev
            </button>
            <span className="kp-muted px-3 text-xs font-bold">
              Page {pagination.page} / {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() => loadResults(pagination.page + 1)}
              className="kp-pill rounded-full border px-4 py-2 text-xs font-bold uppercase hover:bg-[#FFE14D] hover:text-[#151515] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* 4. BOTTOM WHITE GRAPH-PAPER CONTRAST CTA BAND (matches "LET'S UNLOCK YOUR POTENTIAL") */}
      <section className="kp-light-grid border-t-2 border-[#151515] px-4 py-14 text-center sm:px-8">
        <div className="mx-auto max-w-4xl">
          <h2 className="kp-display text-[clamp(2.5rem,6.5vw,5rem)] uppercase leading-[0.94]">
            <span className="text-[#FF56D8]">LET&apos;S </span>
            <span className="text-[#6F85FF]">UNLOCK</span>
            <br />
            <span className="text-[var(--kp-cta-ink)]">YOUR NEXT HOME</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm font-medium text-[var(--kp-cta-muted)]">
            Post your vacant room in 60 seconds or verify your email via OTP to unlock safe,
            privacy-first flatmate connections.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/create"
              className="kp-card-pop rounded-full bg-[#FFE14D] px-7 py-3 text-sm font-bold uppercase tracking-wide text-[#151515] transition hover:-translate-y-0.5"
            >
              Post a Listing
            </Link>
            <Link
              to="/auth"
              className="kp-card-pop rounded-full bg-[#6F85FF] px-7 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:-translate-y-0.5"
            >
              Sign In / Verify OTP
            </Link>
          </div>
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

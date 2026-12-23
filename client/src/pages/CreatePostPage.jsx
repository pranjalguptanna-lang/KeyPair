import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Info,
  MapPin,
  Users,
} from 'lucide-react';
import { createListing } from '../lib/listingsApi.js';
import { createFlatmateRequest } from '../lib/flatmateRequestsApi.js';
import {
  DEFAULT_LIFESTYLE,
  FURNISHING_TYPES,
  GENDER_PREFERENCES,
  LOCATION_PRESETS,
  OWNER_TYPES,
  PROPERTY_TYPES,
  UTILITY_KEYS,
  UTILITY_MODES,
  formatINR,
} from '../lib/constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import LifestyleFields from '../components/LifestyleFields.jsx';

const INITIAL_UTILITIES = {
  electricity: { mode: 'EXTRA', estimatedMonthly: 1200 },
  water: { mode: 'INCLUDED', estimatedMonthly: 0 },
  wifi: { mode: 'SHARED', estimatedMonthly: 500 },
  gas: { mode: 'SHARED', estimatedMonthly: 300 },
  food: { mode: 'EXTRA', estimatedMonthly: 0 },
};

export default function CreatePostPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('listing');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [createdItem, setCreatedItem] = useState(null);

  const [listingForm, setListingForm] = useState({
    title: '',
    description: '',
    propertyType: 'SHARED_FLAT',
    ownerType: 'DIRECT',
    brokerageAmount: '0',
    genderPreference: 'ANY',
    furnishing: 'SEMI_FURNISHED',
    availableRooms: '1',
    totalRooms: '2',
    availableFrom: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    monthlyRent: '15000',
    securityDeposit: '30000',
    maintenance: '1000',
    utilities: INITIAL_UTILITIES,
    line1: '',
    area: 'Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '',
    presetId: 'indiranagar',
    lat: '12.9716',
    lng: '77.6412',
    amenitiesText: 'wifi, washing machine, fridge, power backup',
    imagesText: '',
    lifestyle: { ...DEFAULT_LIFESTYLE },
  });

  const [requestForm, setRequestForm] = useState({
    title: '',
    bio: '',
    city: 'Bengaluru',
    targetAreasText: 'Koramangala, Indiranagar',
    presetId: 'koramangala',
    lat: '12.9352',
    lng: '77.6245',
    budgetMin: '12000',
    budgetMax: '20000',
    moveInDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    preferredPropertyTypes: ['SHARED_FLAT', 'CO_LIVING'],
    preferredGender: 'ANY',
    lifestyle: { ...DEFAULT_LIFESTYLE },
  });

  const totalEstimatedMonthly = useMemo(() => {
    const rent = Number(listingForm.monthlyRent) || 0;
    const maint = Number(listingForm.maintenance) || 0;
    const utilSum = UTILITY_KEYS.reduce((acc, { key }) => {
      const item = listingForm.utilities[key];
      if (item && item.mode !== 'INCLUDED') {
        return acc + (Number(item.estimatedMonthly) || 0);
      }
      return acc;
    }, 0);
    return rent + maint + utilSum;
  }, [listingForm.monthlyRent, listingForm.maintenance, listingForm.utilities]);

  const applyListingPreset = (presetId) => {
    const p = LOCATION_PRESETS.find((x) => x.id === presetId);
    if (!p) {
      setListingForm((prev) => ({ ...prev, presetId: '' }));
      return;
    }
    setListingForm((prev) => ({
      ...prev,
      presetId,
      city: p.city,
      area: p.area,
      lat: String(p.lat),
      lng: String(p.lng),
    }));
  };

  const applyRequestPreset = (presetId) => {
    const p = LOCATION_PRESETS.find((x) => x.id === presetId);
    if (!p) {
      setRequestForm((prev) => ({ ...prev, presetId: '', lat: '', lng: '' }));
      return;
    }
    setRequestForm((prev) => ({
      ...prev,
      presetId,
      city: p.city,
      lat: String(p.lat),
      lng: String(p.lng),
    }));
  };

  const updateUtility = (key, field, value) => {
    setListingForm((prev) => ({
      ...prev,
      utilities: {
        ...prev.utilities,
        [key]: { ...prev.utilities[key], [field]: value },
      },
    }));
  };

  const togglePreferredType = (typeValue) => {
    setRequestForm((prev) => {
      const current = prev.preferredPropertyTypes;
      return {
        ...prev,
        preferredPropertyTypes: current.includes(typeValue)
          ? current.filter((v) => v !== typeValue)
          : [...current, typeValue],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setCreatedItem(null);

    try {
      if (mode === 'listing') {
        const utilitiesPayload = {};
        for (const { key } of UTILITY_KEYS) {
          utilitiesPayload[key] = {
            mode: listingForm.utilities[key].mode,
            estimatedMonthly: Number(listingForm.utilities[key].estimatedMonthly) || 0,
          };
        }

        const created = await createListing({
          title: listingForm.title,
          description: listingForm.description,
          propertyType: listingForm.propertyType,
          ownerType: listingForm.ownerType,
          brokerageAmount:
            listingForm.ownerType === 'DIRECT' ? 0 : Number(listingForm.brokerageAmount) || 0,
          genderPreference: listingForm.genderPreference,
          furnishing: listingForm.furnishing,
          availableRooms: Number(listingForm.availableRooms),
          totalRooms: Number(listingForm.totalRooms),
          availableFrom: listingForm.availableFrom,
          pricing: {
            monthlyRent: Number(listingForm.monthlyRent),
            securityDeposit: Number(listingForm.securityDeposit),
            maintenance: Number(listingForm.maintenance) || 0,
            utilities: utilitiesPayload,
          },
          address: {
            line1: listingForm.line1 || undefined,
            area: listingForm.area,
            city: listingForm.city,
            state: listingForm.state || undefined,
            pincode: listingForm.pincode || undefined,
          },
          location: {
            type: 'Point',
            coordinates: [Number(listingForm.lng), Number(listingForm.lat)],
          },
          amenities: listingForm.amenitiesText
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean),
          images: listingForm.imagesText
            .split(',')
            .map((u) => u.trim())
            .filter(Boolean),
          lifestyle: listingForm.lifestyle,
        });
        setCreatedItem(created);
      } else {
        const targetAreas = requestForm.targetAreasText
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean);

        const payload = {
          title: requestForm.title,
          bio: requestForm.bio,
          city: requestForm.city,
          targetAreas,
          budget: {
            min: Number(requestForm.budgetMin),
            max: Number(requestForm.budgetMax),
          },
          moveInDate: requestForm.moveInDate,
          preferredPropertyTypes: requestForm.preferredPropertyTypes,
          preferredGender: requestForm.preferredGender,
          lifestyle: requestForm.lifestyle,
        };

        if (requestForm.lat !== '' && requestForm.lng !== '') {
          payload.location = {
            type: 'Point',
            coordinates: [Number(requestForm.lng), Number(requestForm.lat)],
          };
        }

        const created = await createFlatmateRequest(payload);
        setCreatedItem(created);
      }
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-16 pt-28 text-slate-900 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--kp-accent)]">
            Publish on KeyPair
          </span>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--kp-ink)]">
            Post a Room or Request
          </h1>
          <p className="mt-1 text-sm text-[var(--kp-ink-muted)]">
            List a PG / shared room or post what kind of flatmate you are looking for.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('listing');
              setError(null);
              setCreatedItem(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              mode === 'listing'
                ? 'bg-[var(--kp-ink)] text-[var(--kp-bg)]'
                : 'text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]'
            }`}
          >
            <Building2 className="h-4 w-4" />
            Listing
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('request');
              setError(null);
              setCreatedItem(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              mode === 'request'
                ? 'bg-[var(--kp-ink)] text-[var(--kp-bg)]'
                : 'text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]'
            }`}
          >
            <Users className="h-4 w-4" />
            Flatmate Request
          </button>
        </div>
      </div>

      {(!user || !user.isEmailVerified) && (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            Posting requires a signed-in account with a verified email.{' '}
            <Link to="/auth" className="font-semibold underline">
              Sign in / Verify Email OTP →
            </Link>
          </div>
        </div>
      )}

      {createdItem && (
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold">Published successfully!</p>
              <p className="text-xs text-emerald-800">{createdItem.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Browse on Explore
          </button>
        </div>
      )}

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">{error.message}</p>
              {Array.isArray(error.details) && error.details.length > 0 && (
                <ul className="mt-1 list-disc pl-4">
                  {error.details.map((d, idx) => (
                    <li key={idx}>
                      {d.path}: {d.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {mode === 'listing' ? (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Basic Details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700">Listing Title *</span>
                  <input
                    required
                    minLength={5}
                    value={listingForm.title}
                    onChange={(e) => setListingForm({ ...listingForm, title: e.target.value })}
                    placeholder="e.g. Sunlit private room in 3BHK near Indiranagar Metro"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700">Description *</span>
                  <textarea
                    required
                    minLength={20}
                    rows={3}
                    value={listingForm.description}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, description: e.target.value })
                    }
                    placeholder="Describe the room, flatmates, vibe, and nearby conveniences..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Property Type</span>
                  <select
                    value={listingForm.propertyType}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, propertyType: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Owner / Broker</span>
                  <select
                    value={listingForm.ownerType}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, ownerType: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    {OWNER_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>

                {listingForm.ownerType === 'BROKER' && (
                  <label className="block">
                    <span className="text-xs font-medium text-slate-700">Brokerage Fee (₹)</span>
                    <input
                      type="number"
                      min={0}
                      value={listingForm.brokerageAmount}
                      onChange={(e) =>
                        setListingForm({ ...listingForm, brokerageAmount: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                )}

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Gender Preference</span>
                  <select
                    value={listingForm.genderPreference}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, genderPreference: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    {GENDER_PREFERENCES.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Furnishing</span>
                  <select
                    value={listingForm.furnishing}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, furnishing: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    {FURNISHING_TYPES.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Available From *</span>
                  <input
                    type="date"
                    required
                    value={listingForm.availableFrom}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, availableFrom: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-700">Available Rooms</span>
                    <input
                      type="number"
                      min={0}
                      value={listingForm.availableRooms}
                      onChange={(e) =>
                        setListingForm({ ...listingForm, availableRooms: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-medium text-slate-700">Total Rooms</span>
                    <input
                      type="number"
                      min={1}
                      value={listingForm.totalRooms}
                      onChange={(e) =>
                        setListingForm({ ...listingForm, totalRooms: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* Pricing & Utilities */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Rent, Deposit &amp; Utility Breakdown
                </h2>
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                  Est. Monthly All-In: {formatINR(totalEstimatedMonthly)}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Monthly Rent (₹) *</span>
                  <input
                    type="number"
                    required
                    min={0}
                    value={listingForm.monthlyRent}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, monthlyRent: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Security Deposit (₹)</span>
                  <input
                    type="number"
                    min={0}
                    value={listingForm.securityDeposit}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, securityDeposit: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Maintenance (₹/mo)</span>
                  <input
                    type="number"
                    min={0}
                    value={listingForm.maintenance}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, maintenance: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {UTILITY_KEYS.map(({ key, label }) => (
                  <div key={key} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <span className="text-xs font-semibold text-slate-800">{label}</span>
                    <div className="mt-1.5 flex gap-2">
                      <select
                        value={listingForm.utilities[key].mode}
                        onChange={(e) => updateUtility(key, 'mode', e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"
                      >
                        {UTILITY_MODES.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        disabled={listingForm.utilities[key].mode === 'INCLUDED'}
                        value={listingForm.utilities[key].estimatedMonthly}
                        onChange={(e) => updateUtility(key, 'estimatedMonthly', e.target.value)}
                        placeholder="₹/mo"
                        className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs disabled:opacity-40"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Location */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-teal-700" />
                <h2 className="text-base font-bold text-slate-900">Location &amp; Coordinates</h2>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700">
                    Quick Area Preset (auto-fills lat/lng)
                  </span>
                  <select
                    value={listingForm.presetId}
                    onChange={(e) => applyListingPreset(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    <option value="">Custom coordinates</option>
                    {LOCATION_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Area / Locality *</span>
                  <input
                    required
                    value={listingForm.area}
                    onChange={(e) => setListingForm({ ...listingForm, area: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-700">City *</span>
                  <input
                    required
                    value={listingForm.city}
                    onChange={(e) => setListingForm({ ...listingForm, city: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Latitude *</span>
                  <input
                    required
                    type="number"
                    step="any"
                    value={listingForm.lat}
                    onChange={(e) => setListingForm({ ...listingForm, lat: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Longitude *</span>
                  <input
                    required
                    type="number"
                    step="any"
                    value={listingForm.lng}
                    onChange={(e) => setListingForm({ ...listingForm, lng: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700">
                    Amenities (comma-separated)
                  </span>
                  <input
                    value={listingForm.amenitiesText}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, amenitiesText: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700">
                    Photo URLs (comma-separated, optional)
                  </span>
                  <input
                    value={listingForm.imagesText}
                    onChange={(e) =>
                      setListingForm({ ...listingForm, imagesText: e.target.value })
                    }
                    placeholder="https://images.unsplash.com/..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>
              </div>
            </section>

            {/* Preferred lifestyle */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Household Lifestyle (used for compatibility scoring)
              </h2>
              <div className="mt-4">
                <LifestyleFields
                  value={listingForm.lifestyle}
                  onChange={(lifestyle) => setListingForm({ ...listingForm, lifestyle })}
                />
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Flatmate Request Details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700">Request Title *</span>
                  <input
                    required
                    minLength={5}
                    value={requestForm.title}
                    onChange={(e) => setRequestForm({ ...requestForm, title: e.target.value })}
                    placeholder="e.g. Clean hybrid engineer seeking flatmate in Koramangala"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700">About You &amp; Preferences *</span>
                  <textarea
                    required
                    minLength={20}
                    rows={3}
                    value={requestForm.bio}
                    onChange={(e) => setRequestForm({ ...requestForm, bio: e.target.value })}
                    placeholder="Share your routine, work hours, and what kind of home/flatmate fits you best..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">City *</span>
                  <input
                    required
                    value={requestForm.city}
                    onChange={(e) => setRequestForm({ ...requestForm, city: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">
                    Target Areas (comma-separated) *
                  </span>
                  <input
                    required
                    value={requestForm.targetAreasText}
                    onChange={(e) =>
                      setRequestForm({ ...requestForm, targetAreasText: e.target.value })
                    }
                    placeholder="Koramangala, HSR Layout"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Min Budget (₹/mo) *</span>
                  <input
                    type="number"
                    required
                    min={0}
                    value={requestForm.budgetMin}
                    onChange={(e) => setRequestForm({ ...requestForm, budgetMin: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Max Budget (₹/mo) *</span>
                  <input
                    type="number"
                    required
                    min={0}
                    value={requestForm.budgetMax}
                    onChange={(e) => setRequestForm({ ...requestForm, budgetMax: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Move-in Date *</span>
                  <input
                    type="date"
                    required
                    value={requestForm.moveInDate}
                    onChange={(e) =>
                      setRequestForm({ ...requestForm, moveInDate: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700">Preferred Gender</span>
                  <select
                    value={requestForm.preferredGender}
                    onChange={(e) =>
                      setRequestForm({ ...requestForm, preferredGender: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    {GENDER_PREFERENCES.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700">
                    Optional Geo Anchor (helps your request show in radius searches)
                  </span>
                  <select
                    value={requestForm.presetId}
                    onChange={(e) => applyRequestPreset(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm"
                  >
                    <option value="">No geo anchor</option>
                    {LOCATION_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="sm:col-span-2">
                  <span className="text-xs font-medium text-slate-700">
                    Preferred Property Types
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {PROPERTY_TYPES.map((t) => {
                      const active = requestForm.preferredPropertyTypes.includes(t.value);
                      return (
                        <button
                          key={t.value}
                          type="button"
                          onClick={() => togglePreferredType(t.value)}
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                            active
                              ? 'border-teal-600 bg-teal-700 text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-teal-300'
                          }`}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Your Lifestyle Preferences</h2>
              <div className="mt-4">
                <LifestyleFields
                  value={requestForm.lifestyle}
                  onChange={(lifestyle) => setRequestForm({ ...requestForm, lifestyle })}
                />
              </div>
            </section>
          </>
        )}

        <div className="flex justify-end gap-3">
          <Link
            to="/"
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="kp-accent-btn rounded-full px-7 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {submitting
              ? 'Publishing...'
              : mode === 'listing'
                ? 'Publish Listing'
                : 'Post Flatmate Request'}
          </button>
        </div>
      </form>
    </div>
  );
}

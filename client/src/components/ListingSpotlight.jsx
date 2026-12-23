import {
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  Flag,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  FURNISHING_TYPES,
  GENDER_PREFERENCES,
  PROPERTY_TYPES,
  formatDateShort,
  formatINR,
  labelFor,
} from '../lib/constants.js';
import CompatibilityBadge from './CompatibilityBadge.jsx';

export default function ListingSpotlight({
  item,
  type = 'listings',
  onOpenBreakdown,
  onConnect,
  onReport,
}) {
  if (!item) {
    return (
      <div className="kp-surface flex min-h-[420px] flex-col items-center justify-center rounded-[24px] border border-dashed p-10 text-center">
        <Building2 className="h-10 w-10 text-[var(--kp-ink-faint)]" />
        <p className="mt-3 text-sm font-medium text-[var(--kp-ink-muted)]">
          Hover or click any stay on the left to preview full details.
        </p>
      </div>
    );
  }

  if (type === 'requests') {
    const user = item.user || {};
    return (
      <aside
        key={item.id}
        className="kp-spotlight-pop kp-surface overflow-hidden rounded-[24px] border p-6 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.35)] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--kp-accent-soft)] text-xl font-bold text-[var(--kp-accent)]">
              {(user.name || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-semibold text-[var(--kp-ink)]">
                  {user.name || 'Flatmate Seeker'}
                </span>
                {user.verifiedBadge && (
                  <BadgeCheck className="h-4 w-4 text-[var(--kp-accent)]" />
                )}
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--kp-ink-muted)]">
                {user.occupation ? (
                  <>
                    <Briefcase className="h-3.5 w-3.5" />
                    {user.occupation}
                  </>
                ) : (
                  <>
                    <MapPin className="h-3.5 w-3.5" />
                    {item.city}
                  </>
                )}
              </p>
            </div>
          </div>

          <CompatibilityBadge
            score={item.compatibility?.score}
            tier={item.compatibility?.tier}
            onClick={() => onOpenBreakdown(item)}
          />
        </div>

        <h3 className="mt-5 text-2xl font-semibold leading-tight tracking-tight text-[var(--kp-ink)]">
          {item.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[var(--kp-ink-muted)]">{item.bio}</p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-[var(--kp-bg-soft)] p-3.5">
            <span className="block text-[11px] text-[var(--kp-ink-muted)]">Budget Range</span>
            <span className="mt-1 block text-sm font-bold text-[var(--kp-ink)]">
              {formatINR(item.budget?.min)} – {formatINR(item.budget?.max)}
            </span>
          </div>
          <div className="rounded-2xl bg-[var(--kp-bg-soft)] p-3.5">
            <span className="block text-[11px] text-[var(--kp-ink-muted)]">Move-in Date</span>
            <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-[var(--kp-ink)]">
              <Calendar className="h-3.5 w-3.5 text-[var(--kp-accent)]" />
              {formatDateShort(item.moveInDate)}
            </span>
          </div>
          <div className="col-span-2 rounded-2xl bg-[var(--kp-bg-soft)] p-3.5 sm:col-span-1">
            <span className="block text-[11px] text-[var(--kp-ink-muted)]">Preference</span>
            <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-[var(--kp-ink)]">
              <Users className="h-3.5 w-3.5 text-[var(--kp-accent)]" />
              {labelFor(GENDER_PREFERENCES, item.preferredGender)}
            </span>
          </div>
        </div>

        {item.targetAreas?.length > 0 && (
          <div className="mt-5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--kp-ink-muted)]">
              Target Areas
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.targetAreas.map((area) => (
                <span
                  key={area}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--kp-border)] bg-[var(--kp-bg-soft)] px-3 py-1 text-xs font-medium text-[var(--kp-ink)]"
                >
                  <MapPin className="h-3 w-3 text-[var(--kp-accent)]" />
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}

        {item.lifestyle?.tags?.length > 0 && (
          <div className="mt-5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--kp-ink-muted)]">
              Lifestyle Tags
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.lifestyle.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[var(--kp-accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--kp-accent)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-7 flex items-center gap-3 border-t border-[var(--kp-border)] pt-5">
          <button
            type="button"
            onClick={() => onOpenBreakdown(item)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kp-border)] bg-[var(--kp-pill-bg)] px-5 py-2.5 text-sm font-medium text-[var(--kp-ink)] transition hover:border-[var(--kp-accent)]"
          >
            <Sparkles className="h-4 w-4 text-[var(--kp-accent)]" />
            Match Breakdown
          </button>
          <button
            type="button"
            onClick={() => onConnect(item)}
            className="kp-accent-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Connect Now
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </aside>
    );
  }

  const isDirect = item.ownerType === 'DIRECT';
  const rent = item.pricing?.monthlyRent;
  const deposit = item.pricing?.securityDeposit;
  const totalEst = item.pricing?.totalEstimatedMonthly;
  const imageSrc = item.images?.[0];

  return (
    <aside
      key={item.id}
      className="kp-spotlight-pop kp-surface overflow-hidden rounded-[24px] border shadow-[0_24px_60px_-28px_rgba(0,0,0,0.4)]"
    >
      {/* Popped-out hero photo */}
      <div className="relative aspect-[16/9.2] w-full overflow-hidden bg-[var(--kp-bg-soft)]">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--kp-ink-faint)]">
            <Building2 className="h-14 w-14" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md ${
              isDirect ? 'bg-black/60 text-white' : 'bg-amber-600/90 text-white'
            }`}
          >
            {isDirect ? 'Direct · Zero Brokerage' : 'Broker Managed'}
          </span>
          <span className="rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
            {labelFor(PROPERTY_TYPES, item.propertyType)}
          </span>
          {item.distanceKm !== undefined && (
            <span className="rounded-full bg-black/55 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
              {item.distanceKm} km away
            </span>
          )}
        </div>

        {onReport && (
          <button
            type="button"
            onClick={() => onReport(item)}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white/90 backdrop-blur-md transition hover:bg-rose-600 hover:text-white"
            title="Report listing"
            aria-label="Report listing"
          >
            <Flag className="h-4 w-4" />
          </button>
        )}

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white">
          <div className="min-w-0">
            <h3 className="text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
              {item.title}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-white/85">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>
                {item.address?.area}, {item.address?.city}
              </span>
              {item.owner?.verifiedBadge && (
                <>
                  <span>·</span>
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Verified Host</span>
                </>
              )}
            </p>
          </div>
          {item.compatibility?.score !== undefined && (
            <div className="shrink-0">
              <CompatibilityBadge
                score={item.compatibility.score}
                tier={item.compatibility.tier}
                overlay
                onClick={() => onOpenBreakdown(item)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Details body */}
      <div className="p-5 sm:p-6">
        {/* Pricing grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[var(--kp-bg-soft)] p-3.5">
            <span className="block text-[11px] text-[var(--kp-ink-muted)]">Monthly Rent</span>
            <span className="mt-0.5 block text-lg font-bold tracking-tight text-[var(--kp-ink)]">
              {formatINR(rent)}
            </span>
          </div>
          <div className="rounded-2xl bg-[var(--kp-bg-soft)] p-3.5">
            <span className="block text-[11px] text-[var(--kp-ink-muted)]">Deposit</span>
            <span className="mt-0.5 block text-base font-semibold text-[var(--kp-ink)]">
              {formatINR(deposit)}
            </span>
          </div>
          <div className="rounded-2xl bg-[var(--kp-bg-soft)] p-3.5">
            <span className="block text-[11px] text-[var(--kp-ink-muted)]">Est. All-In</span>
            <span className="mt-0.5 block text-base font-semibold text-[var(--kp-ink)]">
              {formatINR(totalEst)}
            </span>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--kp-ink-muted)]">
          {item.description}
        </p>

        {/* Key specs */}
        <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--kp-ink)]">
          <span className="rounded-full border border-[var(--kp-border)] bg-[var(--kp-bg-soft)] px-3 py-1">
            {labelFor(FURNISHING_TYPES, item.furnishing)}
          </span>
          <span className="rounded-full border border-[var(--kp-border)] bg-[var(--kp-bg-soft)] px-3 py-1">
            {labelFor(GENDER_PREFERENCES, item.genderPreference)} preference
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--kp-border)] bg-[var(--kp-bg-soft)] px-3 py-1">
            <Calendar className="h-3 w-3 text-[var(--kp-accent)]" />
            {formatDateShort(item.availableFrom)}
          </span>
          {!isDirect && item.brokerageAmount > 0 && (
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-amber-600 dark:text-amber-300">
              Brokerage: {formatINR(item.brokerageAmount)}
            </span>
          )}
        </div>

        {/* Amenities */}
        {item.amenities?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {item.amenities.slice(0, 8).map((amenity) => (
              <span
                key={amenity}
                className="rounded-full bg-[var(--kp-accent-soft)] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[var(--kp-accent)]"
              >
                {amenity}
              </span>
            ))}
          </div>
        )}

        {/* Host + Action Row */}
        <div className="mt-6 flex flex-col gap-3 border-t border-[var(--kp-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--kp-accent-soft)] text-xs font-bold text-[var(--kp-accent)]">
              {(item.owner?.name || 'H').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-1 text-sm font-semibold text-[var(--kp-ink)]">
                <span>{item.owner?.name || 'Host'}</span>
                {item.owner?.verifiedBadge && (
                  <BadgeCheck className="h-4 w-4 text-[var(--kp-accent)]" />
                )}
              </div>
              <span className="text-[11px] text-[var(--kp-ink-muted)]">
                Phone masked until accepted
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenBreakdown(item)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kp-border)] bg-[var(--kp-pill-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--kp-ink)] transition hover:border-[var(--kp-accent)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--kp-accent)]" />
              Match
            </button>
            <button
              type="button"
              onClick={() => onConnect(item)}
              className="kp-accent-btn inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-semibold"
            >
              Connect Now
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

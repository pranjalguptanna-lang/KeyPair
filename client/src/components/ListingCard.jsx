import { ArrowUpRight, BadgeCheck, Building2, Flag, MapPin, Sparkles } from 'lucide-react';
import {
  FURNISHING_TYPES,
  PROPERTY_TYPES,
  formatINR,
  labelFor,
} from '../lib/constants.js';
import CompatibilityBadge from './CompatibilityBadge.jsx';

export default function ListingCard({ listing, onOpenBreakdown, onConnect, onReport }) {
  const isDirect = listing.ownerType === 'DIRECT';
  const rent = listing.pricing?.monthlyRent;
  const imageSrc = listing.images?.[0];

  return (
    <article className="group flex h-full flex-col">
      {/* Edge-to-edge architectural photo frame matching reference */}
      <div className="relative aspect-[4/3.1] w-full overflow-hidden rounded-[18px] bg-[var(--kp-bg-soft)]">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--kp-ink-faint)]">
            <Building2 className="h-10 w-10" />
          </div>
        )}

        {/* Top pills */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md ${
              isDirect ? 'bg-black/55 text-white' : 'bg-amber-600/85 text-white'
            }`}
          >
            {isDirect ? 'Direct · 0% fee' : 'Broker'}
          </span>
          {listing.distanceKm !== undefined && (
            <span className="rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
              {listing.distanceKm} km
            </span>
          )}
        </div>

        {/* Subtle report flag */}
        {onReport && (
          <button
            type="button"
            onClick={() => onReport(listing)}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white/85 backdrop-blur-md transition hover:bg-rose-600 hover:text-white"
            title="Report listing"
            aria-label="Report listing"
          >
            <Flag className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Bottom match pill overlay */}
        {listing.compatibility?.score !== undefined && (
          <div className="absolute bottom-3 left-3">
            <CompatibilityBadge
              score={listing.compatibility.score}
              tier={listing.compatibility.tier}
              overlay
              onClick={() => onOpenBreakdown(listing)}
            />
          </div>
        )}
      </div>

      {/* Minimal editorial metadata row matching reference */}
      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-[15px] font-semibold tracking-tight text-[var(--kp-ink)]">
            {listing.title}
          </h3>
          <span className="shrink-0 text-[15px] font-bold tracking-tight text-[var(--kp-ink)]">
            {formatINR(rent)}
            <span className="text-[11px] font-normal text-[var(--kp-ink-muted)]">/mo</span>
          </span>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-[var(--kp-ink-muted)]">
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {listing.address?.area}, {listing.address?.city}
            </span>
          </span>
          <span className="shrink-0 text-[11px]">
            {labelFor(PROPERTY_TYPES, listing.propertyType)}
          </span>
        </div>

        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--kp-ink-muted)]">
          <span>{listing.owner?.name || 'Host'}</span>
          {listing.owner?.verifiedBadge && (
            <BadgeCheck className="h-3.5 w-3.5 text-[var(--kp-accent)]" title="Verified" />
          )}
          <span>·</span>
          <span>{labelFor(FURNISHING_TYPES, listing.furnishing)}</span>
        </div>

        {/* Clean action row */}
        <div className="mt-auto flex items-center gap-2 pt-3.5">
          <button
            type="button"
            onClick={() => onOpenBreakdown(listing)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kp-border)] bg-[var(--kp-pill-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--kp-ink)] transition hover:border-[var(--kp-accent)]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--kp-accent)]" />
            Match
          </button>
          <button
            type="button"
            onClick={() => onConnect(listing)}
            className="kp-accent-btn inline-flex flex-1 items-center justify-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold"
          >
            Connect
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

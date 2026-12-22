import { BadgeCheck, Building2, Flag, MapPin, Send, Sparkles } from 'lucide-react';
import {
  FURNISHING_TYPES,
  GENDER_PREFERENCES,
  PROPERTY_TYPES,
  formatINR,
  labelFor,
} from '../lib/constants.js';
import CompatibilityBadge from './CompatibilityBadge.jsx';

export const POP_TONES = {
  yellow: { bg: 'bg-[#FFE14D]', chip: 'bg-white text-[#151515]' },
  blue: { bg: 'bg-[#6F85FF]', chip: 'bg-white text-[#151515]' },
  pink: { bg: 'bg-[#FF9CEE]', chip: 'bg-white text-[#151515]' },
  mint: { bg: 'bg-[#5CE5A5]', chip: 'bg-white text-[#151515]' },
  orange: { bg: 'bg-[#FFAB66]', chip: 'bg-white text-[#151515]' },
  lime: { bg: 'bg-[#9CE35B]', chip: 'bg-white text-[#151515]' },
};

export default function ListingCard({
  listing,
  tone = 'yellow',
  onOpenBreakdown,
  onConnect,
  onReport,
}) {
  const palette = POP_TONES[tone] || POP_TONES.yellow;
  const isDirect = listing.ownerType === 'DIRECT';
  const rent = listing.pricing?.monthlyRent;
  const totalEst = listing.pricing?.totalEstimatedMonthly;
  const imageSrc = listing.images?.[0];

  return (
    <article
      className={`kp-card-pop group flex h-full flex-col overflow-hidden rounded-[26px] p-4 text-[#151515] transition duration-200 hover:-translate-y-1 ${palette.bg}`}
    >
      {/* Top chips + circular actions */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`rounded-full border border-[#151515]/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              isDirect ? 'bg-[#9CE35B] text-[#151515]' : 'bg-[#151515] text-white'
            }`}
          >
            {isDirect ? 'Direct · 0%' : 'Broker'}
          </span>
          <span className="rounded-full border border-[#151515]/80 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#151515]">
            {labelFor(PROPERTY_TYPES, listing.propertyType)}
          </span>
          {listing.distanceKm !== undefined && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#151515] px-2 py-0.5 text-[10px] font-bold text-[#FFE14D]">
              <MapPin className="h-2.5 w-2.5" />
              {listing.distanceKm} km
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onReport && (
            <button
              type="button"
              onClick={() => onReport(listing)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#151515] bg-white text-[#151515]/70 transition hover:bg-[#FF5E45] hover:text-white"
              title="Report listing"
              aria-label="Report listing"
            >
              <Flag className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onConnect(listing)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#151515] bg-white text-[#151515] transition hover:bg-[#151515] hover:text-[#FFE14D]"
            title="Connect"
            aria-label="Connect"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Framed room photo */}
      <div className="relative mt-3 aspect-[16/10] w-full overflow-hidden rounded-[20px] border-2 border-[#151515] bg-white">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={listing.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#151515]/25">
            <Building2 className="h-12 w-12" />
          </div>
        )}
        <div className="absolute bottom-2 left-2">
          <CompatibilityBadge
            score={listing.compatibility?.score}
            tier={listing.compatibility?.tier}
            onClick={() => onOpenBreakdown(listing)}
          />
        </div>
        <span className="kp-display absolute right-2 top-2 rounded-full border-2 border-[#151515] bg-white px-3 py-0.5 text-base uppercase text-[#151515]">
          {formatINR(rent)}
        </span>
      </div>

      {/* Info */}
      <div className="mt-3.5 flex flex-1 flex-col">
        <h3 className="kp-display line-clamp-2 text-xl uppercase leading-[1.08] text-[#151515]">
          {listing.title}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-xs font-bold text-[#151515]/75">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {listing.address?.area}, {listing.address?.city}
          </span>
        </p>

        <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-bold uppercase text-[#151515]/80">
          <span className="rounded-md bg-white/75 px-2 py-0.5">
            {labelFor(FURNISHING_TYPES, listing.furnishing)}
          </span>
          <span className="rounded-md bg-white/75 px-2 py-0.5">
            {labelFor(GENDER_PREFERENCES, listing.genderPreference)}
          </span>
          <span className="rounded-md bg-white/75 px-2 py-0.5">
            All-in {formatINR(totalEst)}
          </span>
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t-2 border-dashed border-[#151515]/20 pt-3 mt-4">
          <div className="flex min-w-0 items-center gap-1 text-xs font-bold text-[#151515]">
            <span className="truncate">{listing.owner?.name || 'Host'}</span>
            {listing.owner?.verifiedBadge && (
              <BadgeCheck className="h-4 w-4 shrink-0 text-[#151515]" title="Verified" />
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenBreakdown(listing)}
              className="inline-flex items-center gap-1 rounded-full border border-[#151515] bg-white px-2.5 py-1 text-[11px] font-bold text-[#151515] transition hover:bg-[#151515] hover:text-white"
            >
              <Sparkles className="h-3 w-3" />
              Match
            </button>
            <button
              type="button"
              onClick={() => onConnect(listing)}
              className="rounded-full bg-[#151515] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white transition hover:scale-[1.03]"
            >
              Connect
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

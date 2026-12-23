import { ArrowUpRight, BadgeCheck, Briefcase, Calendar, MapPin, Sparkles } from 'lucide-react';
import {
  GENDER_PREFERENCES,
  PROPERTY_TYPES,
  formatDateShort,
  formatINR,
  labelFor,
} from '../lib/constants.js';
import CompatibilityBadge from './CompatibilityBadge.jsx';

export default function FlatmateRequestCard({ request, onOpenBreakdown, onConnect }) {
  const user = request.user || {};

  return (
    <article className="kp-surface flex h-full flex-col rounded-[20px] border p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(17,19,21,0.2)]">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--kp-accent-soft)] text-sm font-bold text-[var(--kp-accent)]">
            {(user.name || 'U').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-[var(--kp-ink)]">
                {user.name || 'Flatmate Seeker'}
              </span>
              {user.verifiedBadge && (
                <BadgeCheck className="h-4 w-4 text-[var(--kp-accent)]" />
              )}
            </div>
            <p className="flex items-center gap-1 text-xs text-[var(--kp-ink-muted)]">
              {user.occupation ? (
                <>
                  <Briefcase className="h-3 w-3" />
                  {user.occupation}
                </>
              ) : (
                <>
                  <MapPin className="h-3 w-3" />
                  {request.city}
                </>
              )}
            </p>
          </div>
        </div>

        <CompatibilityBadge
          score={request.compatibility?.score}
          tier={request.compatibility?.tier}
          onClick={() => onOpenBreakdown(request)}
        />
      </div>

      <h3 className="mt-4 line-clamp-2 text-[15px] font-semibold leading-snug text-[var(--kp-ink)]">
        {request.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--kp-ink-muted)]">
        {request.bio}
      </p>

      <div className="mt-4 flex items-baseline justify-between border-t border-[var(--kp-border)] pt-3">
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-[var(--kp-ink-muted)]">
            Budget
          </span>
          <span className="text-sm font-bold text-[var(--kp-ink)]">
            {formatINR(request.budget?.min)} – {formatINR(request.budget?.max)}
          </span>
        </div>
        <div className="text-right">
          <span className="block text-[10px] uppercase tracking-wider text-[var(--kp-ink-muted)]">
            Move-in
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--kp-ink)]">
            <Calendar className="h-3 w-3 text-[var(--kp-accent)]" />
            {formatDateShort(request.moveInDate)}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {request.targetAreas?.map((area) => (
          <span
            key={area}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--kp-bg-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--kp-ink)]"
          >
            <MapPin className="h-2.5 w-2.5 text-[var(--kp-accent)]" />
            {area}
          </span>
        ))}
        {request.distanceKm !== undefined && (
          <span className="rounded-full bg-[var(--kp-ink)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--kp-bg)]">
            {request.distanceKm} km
          </span>
        )}
      </div>

      <p className="mt-2 text-[11px] text-[var(--kp-ink-muted)]">
        {labelFor(GENDER_PREFERENCES, request.preferredGender)}
        {request.preferredPropertyTypes?.map((pt) => ` · ${labelFor(PROPERTY_TYPES, pt)}`)}
      </p>

      <div className="mt-auto flex items-center gap-2 pt-4">
        <button
          type="button"
          onClick={() => onOpenBreakdown(request)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--kp-border)] bg-[var(--kp-pill-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--kp-ink)] transition hover:border-[var(--kp-accent)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--kp-accent)]" />
          Match
        </button>
        <button
          type="button"
          onClick={() => onConnect(request)}
          className="kp-accent-btn inline-flex flex-1 items-center justify-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold"
        >
          Connect
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}

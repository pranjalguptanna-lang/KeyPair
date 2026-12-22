import { BadgeCheck, Briefcase, Calendar, MapPin, Send, Sparkles } from 'lucide-react';
import {
  GENDER_PREFERENCES,
  PROPERTY_TYPES,
  formatDateShort,
  formatINR,
  labelFor,
} from '../lib/constants.js';
import CompatibilityBadge from './CompatibilityBadge.jsx';
import { POP_TONES } from './ListingCard.jsx';

export default function FlatmateRequestCard({
  request,
  tone = 'blue',
  onOpenBreakdown,
  onConnect,
}) {
  const palette = POP_TONES[tone] || POP_TONES.blue;
  const user = request.user || {};

  return (
    <article
      className={`kp-card-pop flex h-full flex-col rounded-[26px] p-5 text-[#151515] transition duration-200 hover:-translate-y-1 ${palette.bg}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="kp-display flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#151515] bg-white text-lg text-[#151515]">
            {(user.name || 'U').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-[#151515]">
                {user.name || 'Flatmate Seeker'}
              </span>
              {user.verifiedBadge && <BadgeCheck className="h-4 w-4 text-[#151515]" />}
            </div>
            <p className="flex items-center gap-1 text-xs font-semibold text-[#151515]/75">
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
        <button
          type="button"
          onClick={() => onConnect(request)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#151515] bg-white text-[#151515] transition hover:bg-[#151515] hover:text-[#FFE14D]"
          title="Connect"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </div>

      <h3 className="kp-display mt-4 line-clamp-2 text-xl uppercase leading-[1.08] text-[#151515]">
        {request.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-xs font-medium leading-relaxed text-[#151515]/80">
        {request.bio}
      </p>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <span className="kp-display rounded-full border-2 border-[#151515] bg-white px-3 py-0.5 text-sm uppercase text-[#151515]">
          {formatINR(request.budget?.min)} – {formatINR(request.budget?.max)}
        </span>
        <CompatibilityBadge
          score={request.compatibility?.score}
          tier={request.compatibility?.tier}
          onClick={() => onOpenBreakdown(request)}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {request.targetAreas?.map((area) => (
          <span
            key={area}
            className="inline-flex items-center gap-1 rounded-full border border-[#151515]/40 bg-white/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#151515]"
          >
            <MapPin className="h-3 w-3" />
            {area}
          </span>
        ))}
        <span className="inline-flex items-center gap-1 rounded-full border border-[#151515]/40 bg-white/80 px-2.5 py-0.5 text-[10px] font-bold text-[#151515]">
          <Calendar className="h-3 w-3" />
          {formatDateShort(request.moveInDate)}
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#151515]/75">
        <span>{labelFor(GENDER_PREFERENCES, request.preferredGender)}</span>
        {request.preferredPropertyTypes?.map((pt) => (
          <span key={pt}>· {labelFor(PROPERTY_TYPES, pt)}</span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-end gap-2 border-t-2 border-dashed border-[#151515]/20 pt-3.5 mt-4">
        <button
          type="button"
          onClick={() => onOpenBreakdown(request)}
          className="inline-flex items-center gap-1 rounded-full border border-[#151515] bg-white px-3 py-1 text-[11px] font-bold text-[#151515] hover:bg-[#151515] hover:text-white"
        >
          <Sparkles className="h-3 w-3" />
          Match
        </button>
        <button
          type="button"
          onClick={() => onConnect(request)}
          className="rounded-full bg-[#151515] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white hover:scale-[1.03]"
        >
          Connect
        </button>
      </div>
    </article>
  );
}

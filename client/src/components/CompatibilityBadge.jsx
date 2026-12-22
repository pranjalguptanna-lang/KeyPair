import { Sparkles } from 'lucide-react';

const TIER_STYLES = {
  HIGH: 'bg-[#5CE5A5] text-[#151515]',
  GOOD: 'bg-[#FFE14D] text-[#151515]',
  MODERATE: 'bg-[#FFAB66] text-[#151515]',
  LOW: 'bg-[#FF7B7B] text-[#151515]',
};

export function tierFromScore(score) {
  if (score >= 80) return 'HIGH';
  if (score >= 65) return 'GOOD';
  if (score >= 45) return 'MODERATE';
  return 'LOW';
}

export default function CompatibilityBadge({ score, tier, onClick, size = 'sm' }) {
  if (score === null || score === undefined) return null;
  const resolvedTier = tier || tierFromScore(score);
  const style = TIER_STYLES[resolvedTier] || TIER_STYLES.MODERATE;
  const sizeClass = size === 'lg' ? 'px-3.5 py-1.5 text-sm' : 'px-2.5 py-1 text-[11px]';

  const content = (
    <>
      <Sparkles className={size === 'lg' ? 'h-4 w-4' : 'h-3 w-3'} />
      <span className="font-bold uppercase tracking-wide">{Math.round(score)}% match</span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 rounded-full border-2 border-[#151515] transition hover:scale-105 ${style} ${sizeClass}`}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border-2 border-[#151515] ${style} ${sizeClass}`}>
      {content}
    </span>
  );
}

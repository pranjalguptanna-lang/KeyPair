import { Sparkles } from 'lucide-react';

const TIER_COLORS = {
  HIGH: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  GOOD: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  MODERATE: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  LOW: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
};

export function tierFromScore(score) {
  if (score >= 80) return 'HIGH';
  if (score >= 65) return 'GOOD';
  if (score >= 45) return 'MODERATE';
  return 'LOW';
}

export default function CompatibilityBadge({ score, tier, onClick, overlay = false }) {
  if (score === null || score === undefined) return null;
  const resolvedTier = tier || tierFromScore(score);
  const style = overlay
    ? 'bg-black/50 text-white border-white/25 backdrop-blur-md'
    : TIER_COLORS[resolvedTier] || TIER_COLORS.GOOD;

  const inner = (
    <>
      <Sparkles className="h-3 w-3" />
      <span className="font-semibold">{Math.round(score)}% match</span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition hover:opacity-90 ${style}`}
      >
        {inner}
      </button>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] ${style}`}>
      {inner}
    </span>
  );
}

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Send,
  Sparkles,
  Tag,
  X,
  XCircle,
} from 'lucide-react';
import { fetchCompatibilityBreakdown } from '../lib/connectionsApi.js';
import { tierFromScore } from './CompatibilityBadge.jsx';

const BAR_COLORS = {
  EXACT: 'bg-emerald-500',
  COMPATIBLE: 'bg-amber-400',
  CONFLICT: 'bg-rose-400',
};

const LEVEL_BADGES = {
  EXACT: 'bg-emerald-50 text-emerald-700',
  COMPATIBLE: 'bg-amber-50 text-amber-800',
  CONFLICT: 'bg-rose-50 text-rose-700',
};

const RING_COLORS = {
  HIGH: 'border-emerald-500 text-emerald-700 bg-emerald-50',
  GOOD: 'border-teal-500 text-teal-700 bg-teal-50',
  MODERATE: 'border-amber-500 text-amber-700 bg-amber-50',
  LOW: 'border-rose-500 text-rose-700 bg-rose-50',
};

export default function MatchBreakdownDrawer({ open, onClose, subject, onRequestConnect }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open || !subject) return;

    if (subject.compatibility?.breakdown?.length) {
      setData(subject.compatibility);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setData(null);

    fetchCompatibilityBreakdown(subject.targetType, subject.targetId)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, subject]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !subject) return null;

  const tier = data?.tier || (data ? tierFromScore(data.score) : 'MODERATE');

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="kp-drawer-panel relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--kp-border)] bg-[var(--kp-drawer-bg)] text-[var(--kp-ink)] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[var(--kp-border)] px-5 py-4">
          <div className="pr-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--kp-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Compatibility Breakdown
            </div>
            <h2 className="mt-1 line-clamp-2 text-lg font-semibold text-[var(--kp-ink)]">
              {subject.title}
            </h2>
            {subject.subtitle && (
              <p className="mt-0.5 text-xs text-[var(--kp-ink-muted)]">{subject.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--kp-border)] p-1.5 text-[var(--kp-ink-muted)] transition hover:text-[var(--kp-ink)]"
            aria-label="Close match breakdown"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
              <p className="mt-2 text-sm">Calculating lifestyle compatibility...</p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-semibold">Personalized match unavailable</p>
                  <p className="mt-1 text-xs text-amber-800">
                    {error.status === 401 || error.status === 501
                      ? 'Sign in with your account to compare your lifestyle habits and see your weighted compatibility score.'
                      : error.message}
                  </p>
                </div>
              </div>
            </div>
          )}

          {data && (
            <div className="space-y-6">
              {/* Score hero */}
              <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div
                  className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-4 ${RING_COLORS[tier]}`}
                >
                  <span className="text-2xl font-extrabold leading-none">{data.score}%</span>
                  <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide">
                    {tier}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Lifestyle Match Score</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{data.summary}</p>
                </div>
              </div>

              {/* Highlights & watchouts */}
              {data.highlights?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Highlights
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    {data.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-emerald-800">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {data.watchouts?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Worth Discussing
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    {data.watchouts.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-rose-800">
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {data.sharedTags?.length > 0 && (
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <Tag className="h-3.5 w-3.5" />
                    Shared Lifestyle Tags
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {data.sharedTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Factor breakdown */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Weighted Breakdown (100%)
                </h3>
                <div className="mt-3 space-y-3">
                  {data.breakdown?.map((factor) => {
                    const pct = factor.weight > 0 ? Math.round((factor.earned / factor.weight) * 100) : 0;
                    return (
                      <div
                        key={factor.key}
                        className="rounded-xl border border-slate-200/80 bg-white p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {factor.label}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${LEVEL_BADGES[factor.matchLevel]}`}
                          >
                            {factor.earned} / {factor.weight}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all ${BAR_COLORS[factor.matchLevel]}`}
                            style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                          <span>You: {factor.yours}</span>
                          <span>Match: {factor.theirs}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{factor.reason}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {onRequestConnect && subject.targetId && (
          <div className="border-t border-[var(--kp-border)] bg-[var(--kp-bg-soft)] px-5 py-4">
            <button
              type="button"
              onClick={() => onRequestConnect(subject)}
              className="kp-accent-btn flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold"
            >
              <Send className="h-4 w-4" />
              Request to Connect
            </button>
            <p className="mt-2 text-center text-[11px] text-[var(--kp-ink-muted)]">
              Phone numbers stay masked until your request is accepted.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}

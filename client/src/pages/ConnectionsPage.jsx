import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BadgeCheck,
  Check,
  Inbox,
  Loader2,
  Lock,
  Mail,
  MessageSquareReply,
  Phone,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { fetchConnections, respondToConnection } from '../lib/connectionsApi.js';
import { formatDateShort } from '../lib/constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import CompatibilityBadge from '../components/CompatibilityBadge.jsx';
import MatchBreakdownDrawer from '../components/MatchBreakdownDrawer.jsx';

const STATUS_BADGE = {
  PENDING: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  ACCEPTED: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  REJECTED: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
};

export default function ConnectionsPage() {
  const { user, loading: authLoading } = useAuth();
  const [box, setBox] = useState('inbox');
  const [statusFilter, setStatusFilter] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [actingId, setActingId] = useState(null);
  const [drawerSubject, setDrawerSubject] = useState(null);

  const loadConnections = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchConnections({ box, status: statusFilter, page: 1, limit: 30 });
      setItems(res.items || []);
    } catch (err) {
      setError(err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [user, box, statusFilter]);

  useEffect(() => {
    loadConnections();
  }, [loadConnections]);

  const handleRespond = async (connectionId, nextStatus) => {
    setActingId(connectionId);
    setError(null);
    try {
      const updated = await respondToConnection(connectionId, nextStatus);
      setItems((prev) => prev.map((c) => (c.id === connectionId ? updated : c)));
    } catch (err) {
      setError(err);
    } finally {
      setActingId(null);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 pb-16 pt-28 text-center sm:px-6">
        <div className="kp-surface rounded-[24px] border p-10 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--kp-accent-soft)] text-[var(--kp-accent)]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-[var(--kp-ink)]">
            Sign in to view your Inbox
          </h1>
          <p className="mt-2 text-sm text-[var(--kp-ink-muted)]">
            Manage incoming and sent Request-to-Connect messages. Phone numbers stay masked until
            a request is accepted.
          </p>
          <Link
            to="/auth"
            className="kp-accent-btn mt-6 inline-flex items-center rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Go to Sign In / OTP
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 pb-20 pt-28 sm:px-8">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--kp-accent)]">
            Privacy-First Messaging
          </span>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--kp-ink)]">
            Connections Inbox
          </h1>
          <p className="mt-1 text-sm text-[var(--kp-ink-muted)]">
            Accept requests to unlock phone numbers and email addresses mutually.
          </p>
        </div>

        <div className="inline-flex self-start rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] p-1">
          {[
            { id: 'inbox', label: 'Inbox' },
            { id: 'sent', label: 'Sent' },
            { id: 'all', label: 'All' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setBox(t.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                box === t.id
                  ? 'bg-[var(--kp-ink)] text-[var(--kp-bg)]'
                  : 'text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Status chips */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { value: '', label: 'All statuses' },
          { value: 'PENDING', label: 'Pending' },
          { value: 'ACCEPTED', label: 'Accepted' },
          { value: 'REJECTED', label: 'Rejected' },
        ].map((chip) => (
          <button
            key={chip.value || 'all'}
            type="button"
            onClick={() => setStatusFilter(chip.value)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              statusFilter === chip.value
                ? 'border-[var(--kp-accent)] bg-[var(--kp-accent)] text-white'
                : 'border-[var(--kp-border)] bg-[var(--kp-card)] text-[var(--kp-ink-muted)] hover:border-[var(--kp-accent)] hover:text-[var(--kp-ink)]'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error.message}</span>
        </div>
      )}

      {loading || authLoading ? (
        <div className="flex flex-col items-center justify-center py-24 text-[var(--kp-ink-muted)]">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--kp-accent)]" />
          <p className="mt-2 text-sm">Loading connections...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="kp-surface mt-8 rounded-[24px] border border-dashed px-6 py-16 text-center">
          <Inbox className="mx-auto h-10 w-10 text-[var(--kp-ink-faint)]" />
          <h3 className="mt-3 text-base font-semibold text-[var(--kp-ink)]">
            No connection requests yet
          </h3>
          <p className="mt-1 text-sm text-[var(--kp-ink-muted)]">
            Explore verified stays or flatmates to start connecting safely.
          </p>
          <Link
            to="/"
            className="kp-accent-btn mt-5 inline-flex items-center rounded-full px-5 py-2 text-xs font-semibold"
          >
            Explore Stays
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((conn) => {
            const isRecipient = String(conn.recipient?.id) === String(user?.id);
            const other = isRecipient ? conn.requester : conn.recipient;
            const unlocked = Boolean(conn.contactUnlocked);

            return (
              <article
                key={conn.id}
                className="kp-surface rounded-[22px] border p-5 transition hover:border-[var(--kp-accent)]/45 sm:p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--kp-accent-soft)] text-sm font-bold text-[var(--kp-accent)]">
                      {(other?.name || 'U').slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--kp-ink)]">
                          {other?.name || 'User'}
                        </span>
                        {other?.verifiedBadge && (
                          <BadgeCheck className="h-4 w-4 text-[var(--kp-accent)]" />
                        )}
                        <span className="rounded-full bg-[var(--kp-bg-soft)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--kp-ink-muted)]">
                          {isRecipient ? 'Incoming' : 'Sent'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--kp-ink-muted)]">
                        {conn.target?.title || `${conn.targetType} request`}
                        {' · '}
                        {formatDateShort(conn.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <CompatibilityBadge
                      score={conn.compatibilityScore}
                      onClick={() =>
                        setDrawerSubject({
                          targetType: conn.targetType,
                          targetId: conn.targetId,
                          title: conn.target?.title || 'Match Breakdown',
                          subtitle: other?.name,
                          compatibility: conn.compatibilityBreakdown,
                        })
                      }
                    />
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${STATUS_BADGE[conn.status]}`}
                    >
                      {conn.status}
                    </span>
                  </div>
                </div>

                {conn.message && (
                  <p className="mt-4 rounded-2xl bg-[var(--kp-bg-soft)] px-4 py-3 text-xs leading-relaxed text-[var(--kp-ink)]">
                    “{conn.message}”
                  </p>
                )}

                {conn.adminReply && (
                  <div className="mt-3 rounded-2xl border-l-4 border-[var(--kp-accent)] bg-[var(--kp-accent-soft)] px-4 py-3 text-xs text-[var(--kp-ink)]">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-[var(--kp-accent)]">
                        <MessageSquareReply className="h-3.5 w-3.5" />
                        Reply from KeyPair Admin
                      </span>
                      <span className="text-[10px] text-[var(--kp-ink-muted)]">
                        {formatDateShort(conn.adminRepliedAt)}
                      </span>
                    </div>
                    <p className="mt-1 leading-relaxed">{conn.adminReply}</p>
                  </div>
                )}

                {/* Contact privacy strip */}
                <div
                  className={`mt-4 flex flex-col gap-3 rounded-2xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                    unlocked
                      ? 'border-emerald-500/30 bg-emerald-500/10'
                      : 'border-[var(--kp-border)] bg-[var(--kp-bg-soft)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        unlocked
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-[var(--kp-ink-muted)]'
                      }`}
                    >
                      {unlocked ? (
                        <Unlock className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {unlocked ? 'Contact Unlocked' : 'Contact Masked'}
                    </span>

                    <span className="inline-flex items-center gap-1.5 font-mono text-[var(--kp-ink)]">
                      <Phone className="h-3.5 w-3.5 text-[var(--kp-ink-muted)]" />
                      {unlocked && other?.phone ? (
                        <a
                          href={`tel:${other.phone}`}
                          className="underline hover:text-[var(--kp-accent)]"
                        >
                          {other.phone}
                        </a>
                      ) : (
                        <span>{other?.phone || 'Hidden until accepted'}</span>
                      )}
                    </span>

                    {unlocked && other?.email && (
                      <span className="inline-flex items-center gap-1.5 text-[var(--kp-ink)]">
                        <Mail className="h-3.5 w-3.5 text-[var(--kp-ink-muted)]" />
                        <a
                          href={`mailto:${other.email}`}
                          className="underline hover:text-[var(--kp-accent)]"
                        >
                          {other.email}
                        </a>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerSubject({
                          targetType: conn.targetType,
                          targetId: conn.targetId,
                          title: conn.target?.title || 'Match Breakdown',
                          subtitle: other?.name,
                          compatibility: conn.compatibilityBreakdown,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] px-3 py-1.5 text-xs font-medium text-[var(--kp-ink)] transition hover:border-[var(--kp-accent)]"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[var(--kp-accent)]" />
                      Breakdown
                    </button>

                    {isRecipient && conn.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          disabled={actingId === conn.id}
                          onClick={() => handleRespond(conn.id, 'REJECTED')}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-300"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                        <button
                          type="button"
                          disabled={actingId === conn.id}
                          onClick={() => handleRespond(conn.id, 'ACCEPTED')}
                          className="kp-accent-btn inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <MatchBreakdownDrawer
        open={Boolean(drawerSubject)}
        subject={drawerSubject}
        onClose={() => setDrawerSubject(null)}
      />
    </div>
  );
}

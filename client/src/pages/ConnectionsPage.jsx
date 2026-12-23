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
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-800 border-rose-200',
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
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-28 text-center sm:px-6">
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
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-28 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--kp-accent)]">
            Privacy-First Messaging
          </span>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--kp-ink)]">
            Connections Inbox
          </h1>
          <p className="mt-1 text-sm text-[var(--kp-ink-muted)]">
            Accept requests to unlock phone numbers &amp; email addresses mutually.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {[
            { id: 'inbox', label: 'Inbox' },
            { id: 'sent', label: 'Sent' },
            { id: 'all', label: 'All' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setBox(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                box === t.id ? 'bg-[#111111] text-white' : 'text-[#111111]/65 hover:text-[#111111]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Status filters */}
      <div className="mt-5 flex flex-wrap gap-2">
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
            className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
              statusFilter === chip.value
                ? 'border-[#111111] bg-[#FFE066] text-[#111111]'
                : 'border-[#111111]/10 bg-white text-[#111111]/65 hover:bg-[#F3E6D3]'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error.message}</span>
        </div>
      )}

      {loading || authLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin text-teal-700" />
          <p className="mt-2 text-sm">Loading connections...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Inbox className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">No connection requests</h3>
          <p className="mt-1 text-sm text-slate-500">
            Explore listings or flatmate requests to start connecting.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            Explore Matches
          </Link>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {items.map((conn) => {
            const isRecipient = String(conn.recipient?.id) === String(user?.id);
            const other = isRecipient ? conn.requester : conn.recipient;
            const unlocked = Boolean(conn.contactUnlocked);

            return (
              <article
                key={conn.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">
                      {(other?.name || 'U').slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{other?.name || 'User'}</span>
                        {other?.verifiedBadge && (
                          <BadgeCheck className="h-4 w-4 text-teal-600" />
                        )}
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                          {isRecipient ? 'Incoming' : 'Sent'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {conn.target?.title || `${conn.targetType} request`}
                        {' · '}
                        <span className="text-slate-400">{formatDateShort(conn.createdAt)}</span>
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
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase ${STATUS_BADGE[conn.status]}`}
                    >
                      {conn.status}
                    </span>
                  </div>
                </div>

                {conn.message && (
                  <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                    “{conn.message}”
                  </p>
                )}

                {conn.adminReply && (
                  <div className="mt-3 rounded-xl border-2 border-[#151515] bg-[#FFE14D]/75 px-3.5 py-2.5 text-xs text-[#151515]">
                    <div className="flex items-center justify-between font-bold">
                      <span>Reply from KeyPair Admin</span>
                      <span className="text-[10px] font-semibold text-[#151515]/70">
                        {formatDateShort(conn.adminRepliedAt)}
                      </span>
                    </div>
                    <p className="mt-1 leading-relaxed">{conn.adminReply}</p>
                  </div>
                )}

                {/* Contact privacy box */}
                <div
                  className={`mt-3 flex flex-col gap-3 rounded-xl border px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between ${
                    unlocked
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        unlocked ? 'text-emerald-800' : 'text-slate-600'
                      }`}
                    >
                      {unlocked ? (
                        <Unlock className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      {unlocked ? 'Contact Unlocked' : 'Contact Masked'}
                    </span>

                    <span className="inline-flex items-center gap-1.5 font-mono text-slate-800">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {unlocked && other?.phone ? (
                        <a href={`tel:${other.phone}`} className="underline hover:text-teal-700">
                          {other.phone}
                        </a>
                      ) : (
                        <span>{other?.phone || 'Hidden until accepted'}</span>
                      )}
                    </span>

                    {unlocked && other?.email && (
                      <span className="inline-flex items-center gap-1.5 text-slate-800">
                        <Mail className="h-3.5 w-3.5 text-slate-400" />
                        <a href={`mailto:${other.email}`} className="underline hover:text-teal-700">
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
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                      Breakdown
                    </button>

                    {isRecipient && conn.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          disabled={actingId === conn.id}
                          onClick={() => handleRespond(conn.id, 'REJECTED')}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                        <button
                          type="button"
                          disabled={actingId === conn.id}
                          onClick={() => handleRespond(conn.id, 'ACCEPTED')}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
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

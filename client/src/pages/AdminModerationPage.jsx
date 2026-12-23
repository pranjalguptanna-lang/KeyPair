import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Flag,
  Inbox,
  Loader2,
  Mail,
  MessageSquareReply,
  Phone,
  RotateCcw,
  Send,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { loginUser } from '../lib/authApi.js';
import {
  REPORT_REASONS,
  fetchAdminConnections,
  fetchAdminReports,
  fetchAdminStats,
  fetchFlaggedListings,
  replyToAdminConnection,
  resolveAdminReport,
} from '../lib/moderationApi.js';
import { formatDateShort, formatINR, labelFor } from '../lib/constants.js';
import { useAuth } from '../context/AuthContext.jsx';

const REPORT_STATUS_STYLE = {
  OPEN: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  REVIEWED: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  DISMISSED: 'bg-[var(--kp-bg-soft)] text-[var(--kp-ink-muted)] border-[var(--kp-border)]',
  ACTION_TAKEN: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30',
};

const CONN_STATUS_STYLE = {
  PENDING: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  ACCEPTED: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  REJECTED: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30',
};

const LISTING_STATUS_STYLE = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  FLAGGED: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
  PAUSED: 'bg-[var(--kp-bg-soft)] text-[var(--kp-ink-muted)]',
  FILLED: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
  REMOVED: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
};

export default function AdminModerationPage() {
  const { user, loading: authLoading, refreshAuth } = useAuth();
  const [tab, setTab] = useState('connections');
  const [statusFilter, setStatusFilter] = useState('OPEN');
  const [connStatus, setConnStatus] = useState('');
  const [connType, setConnType] = useState('');

  const [stats, setStats] = useState(null);
  const [connections, setConnections] = useState([]);
  const [reports, setReports] = useState([]);
  const [flagged, setFlagged] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const [draftReplies, setDraftReplies] = useState({});
  const [emailFlags, setEmailFlags] = useState({});

  const [adminLogin, setAdminLogin] = useState({ email: '', password: '' });
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState(null);

  const isAdmin = user?.role === 'ADMIN';

  const loadData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [statsRes, listRes] = await Promise.all([
        fetchAdminStats(),
        tab === 'connections'
          ? fetchAdminConnections({ status: connStatus, targetType: connType, page: 1, limit: 50 })
          : tab === 'reports'
            ? fetchAdminReports({ status: statusFilter, page: 1, limit: 30 })
            : fetchFlaggedListings(),
      ]);
      setStats(statsRes);
      if (tab === 'connections') {
        setConnections(listRes.items || []);
      } else if (tab === 'reports') {
        setReports(listRes.items || []);
      } else {
        setFlagged(listRes || []);
      }
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, tab, statusFilter, connStatus, connType]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      const res = await loginUser(adminLogin);
      await refreshAuth();
      if (res?.user?.role !== 'ADMIN') {
        setLoginError({
          message:
            'Signed in, but this account is not an ADMIN. Run `npm run make-admin -- ' +
            adminLogin.email.trim() +
            '` to promote it.',
        });
      }
    } catch (err) {
      setLoginError(err);
    } finally {
      setLoginBusy(false);
    }
  };

  const handleAction = async (reportId, action) => {
    setBusyId(reportId);
    setError(null);
    setNotice(null);
    try {
      const updated = await resolveAdminReport(reportId, {
        action,
        resolutionNote: `Resolved with ${action}`,
      });
      setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
      fetchAdminStats().then(setStats).catch(() => {});
      setNotice(`Report updated (${action}).`);
    } catch (err) {
      setError(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleConnectionReply = async (conn, nextStatus = undefined) => {
    const replyText = (draftReplies[conn.id] ?? '').trim();
    const shouldEmail = Boolean(emailFlags[conn.id]);

    if (!replyText && !nextStatus) {
      setError({ message: 'Type a reply message or click Accept / Reject.' });
      return;
    }

    setBusyId(conn.id);
    setError(null);
    setNotice(null);
    try {
      const res = await replyToAdminConnection(conn.id, {
        ...(replyText ? { reply: replyText } : {}),
        ...(nextStatus ? { status: nextStatus } : {}),
        sendEmail: shouldEmail,
      });
      setConnections((prev) => prev.map((c) => (c.id === conn.id ? res.item : c)));
      setDraftReplies((prev) => ({ ...prev, [conn.id]: '' }));
      fetchAdminStats().then(setStats).catch(() => {});
      const emailNote = res.emailResult?.sent
        ? ' Email sent via Brevo.'
        : res.emailResult?.skipped
          ? ' (Demo email skipped.)'
          : '';
      setNotice(
        `Saved${nextStatus ? ` as ${nextStatus}` : ''}${replyText ? ' with your reply' : ''}.${emailNote}`
      );
    } catch (err) {
      setError(err);
    } finally {
      setBusyId(null);
    }
  };

  if (!authLoading && !isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 pb-16 pt-28 sm:px-6">
        <div className="kp-surface rounded-[24px] border p-8 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--kp-accent-soft)] text-[var(--kp-accent)]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-center text-2xl font-semibold text-[var(--kp-ink)]">
            Admin Console
          </h1>
          <p className="mt-1.5 text-center text-xs text-[var(--kp-ink-muted)]">
            Sign in with your administrator account to manage connect requests and reports.
          </p>

          {user && user.role !== 'ADMIN' && (
            <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-700 dark:text-amber-300">
              Currently signed in as <strong>{user.email}</strong> ({user.role}). Promote with:
              <code className="mt-1.5 block rounded-lg bg-[var(--kp-bg)] px-2.5 py-1 font-mono text-[11px] text-[var(--kp-ink)]">
                npm run make-admin -- {user.email}
              </code>
            </div>
          )}

          {loginError && (
            <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300">
              {loginError.message}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="mt-5 space-y-3.5">
            <label className="block">
              <span className="text-xs font-medium text-[var(--kp-ink-muted)]">Admin Email</span>
              <input
                type="email"
                required
                value={adminLogin.email}
                onChange={(e) => setAdminLogin({ ...adminLogin, email: e.target.value })}
                placeholder="admin@yourdomain.com"
                className="mt-1 w-full rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3.5 py-2.5 text-sm text-[var(--kp-ink)] focus:border-[var(--kp-accent)] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--kp-ink-muted)]">Password</span>
              <input
                type="password"
                required
                value={adminLogin.password}
                onChange={(e) => setAdminLogin({ ...adminLogin, password: e.target.value })}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3.5 py-2.5 text-sm text-[var(--kp-ink)] focus:border-[var(--kp-accent)] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={loginBusy}
              className="kp-accent-btn w-full rounded-full py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {loginBusy ? 'Signing in...' : 'Enter Admin Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const statCards = stats
    ? [
        {
          label: 'Connections',
          value: stats.totalConnections,
          icon: Inbox,
          tint: 'text-emerald-500 bg-emerald-500/12',
          onClick: () => setTab('connections'),
        },
        {
          label: 'Active Stays',
          value: stats.activeListings,
          icon: Building2,
          tint: 'text-[var(--kp-accent)] bg-[var(--kp-accent-soft)]',
          onClick: () => setTab('flagged'),
        },
        {
          label: 'Open Reports',
          value: stats.openReports,
          icon: Flag,
          tint: 'text-rose-500 bg-rose-500/12',
          onClick: () => setTab('reports'),
        },
        {
          label: 'Flagged',
          value: stats.flaggedListings,
          icon: AlertTriangle,
          tint: 'text-amber-500 bg-amber-500/12',
          onClick: () => setTab('flagged'),
        },
        {
          label: 'Users',
          value: stats.totalUsers,
          icon: Users,
          tint: 'text-sky-500 bg-sky-500/12',
          onClick: null,
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20 pt-28 sm:px-8">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--kp-accent)]">
            Moderation &amp; Requests
          </span>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--kp-ink)]">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-[var(--kp-ink-muted)]">
            View all user connect requests for stays and flatmates, reply directly, and moderate
            reports.
          </p>
        </div>

        <div className="inline-flex flex-wrap self-start rounded-full border border-[var(--kp-border)] bg-[var(--kp-card)] p-1">
          {[
            { id: 'connections', label: 'Connect Requests', icon: Inbox },
            { id: 'reports', label: 'Reports', icon: Flag },
            { id: 'flagged', label: 'Flagged', icon: AlertTriangle },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-[var(--kp-ink)] text-[var(--kp-bg)]'
                  : 'text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      {statCards.length > 0 && (
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.label}
                type="button"
                onClick={s.onClick || undefined}
                disabled={!s.onClick}
                className={`kp-surface rounded-[20px] border p-4 text-left transition ${
                  s.onClick
                    ? 'hover:-translate-y-0.5 hover:border-[var(--kp-accent)]/50'
                    : 'cursor-default'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--kp-ink-muted)]">{s.label}</span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${s.tint}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <p className="mt-2.5 text-3xl font-bold tracking-tight text-[var(--kp-ink)]">
                  {s.value}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Filter pills */}
      {tab === 'connections' && (
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { value: '', label: 'All Statuses' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'ACCEPTED', label: 'Accepted' },
              { value: 'REJECTED', label: 'Rejected' },
            ].map((c) => (
              <button
                key={c.value || 'all'}
                type="button"
                onClick={() => setConnStatus(c.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  connStatus === c.value
                    ? 'border-[var(--kp-accent)] bg-[var(--kp-accent)] text-white'
                    : 'border-[var(--kp-border)] bg-[var(--kp-card)] text-[var(--kp-ink-muted)] hover:border-[var(--kp-accent)] hover:text-[var(--kp-ink)]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { value: '', label: 'All Posts' },
              { value: 'LISTING', label: 'Listings' },
              { value: 'FLATMATE_REQUEST', label: 'Flatmates' },
            ].map((t) => (
              <button
                key={t.value || 'all_types'}
                type="button"
                onClick={() => setConnType(t.value)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  connType === t.value
                    ? 'border-[var(--kp-ink)] bg-[var(--kp-ink)] text-[var(--kp-bg)]'
                    : 'border-[var(--kp-border)] bg-[var(--kp-card)] text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="mt-7 flex flex-wrap gap-2">
          {[
            { value: 'OPEN', label: 'Open' },
            { value: 'ACTION_TAKEN', label: 'Action Taken' },
            { value: 'REVIEWED', label: 'Restored' },
            { value: 'DISMISSED', label: 'Dismissed' },
            { value: '', label: 'All' },
          ].map((c) => (
            <button
              key={c.value || 'all'}
              type="button"
              onClick={() => setStatusFilter(c.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                statusFilter === c.value
                  ? 'border-[var(--kp-accent)] bg-[var(--kp-accent)] text-white'
                  : 'border-[var(--kp-border)] bg-[var(--kp-card)] text-[var(--kp-ink-muted)] hover:border-[var(--kp-accent)] hover:text-[var(--kp-ink)]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      {notice && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error.message}</span>
        </div>
      )}

      {loading || authLoading ? (
        <div className="flex flex-col items-center justify-center py-24 text-[var(--kp-ink-muted)]">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--kp-accent)]" />
          <p className="mt-2 text-sm">Loading admin console...</p>
        </div>
      ) : tab === 'connections' ? (
        connections.length === 0 ? (
          <div className="kp-surface mt-6 rounded-[24px] border border-dashed px-6 py-16 text-center">
            <Inbox className="mx-auto h-10 w-10 text-[var(--kp-ink-faint)]" />
            <h3 className="mt-3 text-base font-semibold text-[var(--kp-ink)]">
              No connect requests
            </h3>
            <p className="mt-1 text-sm text-[var(--kp-ink-muted)]">
              Requests sent by users will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {connections.map((conn) => (
              <article
                key={conn.id}
                className="kp-surface rounded-[22px] border p-5 transition hover:border-[var(--kp-accent)]/40 sm:p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--kp-accent-soft)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--kp-accent)]">
                        {conn.targetType === 'LISTING' ? 'Listing' : 'Flatmate'}
                      </span>
                      <span className="font-semibold text-[var(--kp-ink)]">
                        {conn.target?.title || 'Post unavailable'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--kp-ink-muted)]">
                      {conn.target?.area ? `${conn.target.area}, ` : ''}
                      {conn.target?.city || ''}
                      {conn.target?.monthlyRent
                        ? ` · ${formatINR(conn.target.monthlyRent)}/mo`
                        : ''}
                      {conn.target?.budget
                        ? ` · Budget ${formatINR(conn.target.budget.min)}–${formatINR(conn.target.budget.max)}`
                        : ''}
                      {' · '}
                      {formatDateShort(conn.createdAt)}
                      {conn.compatibilityScore !== null && conn.compatibilityScore !== undefined
                        ? ` · ${Math.round(conn.compatibilityScore)}% match`
                        : ''}
                    </p>
                  </div>

                  <span
                    className={`self-start rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${CONN_STATUS_STYLE[conn.status]}`}
                  >
                    {conn.status}
                  </span>
                </div>

                {/* Requester & Recipient Contact Cards */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    { roleLabel: 'From (Requester)', person: conn.requester },
                    { roleLabel: 'To (Owner / Host)', person: conn.recipient },
                  ].map(({ roleLabel, person }) => (
                    <div
                      key={roleLabel}
                      className="rounded-2xl border border-[var(--kp-border)] bg-[var(--kp-bg-soft)] p-3.5 text-xs"
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--kp-ink-muted)]">
                        {roleLabel}
                      </span>
                      <p className="mt-0.5 font-semibold text-[var(--kp-ink)]">
                        {person?.name || 'Unknown User'}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-[var(--kp-ink-muted)]">
                        {person?.email && (
                          <a
                            href={`mailto:${person.email}`}
                            className="inline-flex items-center gap-1 underline hover:text-[var(--kp-accent)]"
                          >
                            <Mail className="h-3 w-3" />
                            {person.email}
                          </a>
                        )}
                        {person?.phone && (
                          <a
                            href={`tel:${person.phone}`}
                            className="inline-flex items-center gap-1 font-mono underline hover:text-[var(--kp-accent)]"
                          >
                            <Phone className="h-3 w-3" />
                            {person.phone}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {conn.message && (
                  <p className="mt-3 rounded-2xl bg-[var(--kp-bg-soft)] px-4 py-2.5 text-xs leading-relaxed text-[var(--kp-ink)]">
                    <span className="mr-1.5 font-semibold text-[var(--kp-ink-muted)]">
                      User message:
                    </span>
                    “{conn.message}”
                  </p>
                )}

                {conn.adminReply && (
                  <div className="mt-3 rounded-2xl border-l-4 border-[var(--kp-accent)] bg-[var(--kp-accent-soft)] px-4 py-2.5 text-xs text-[var(--kp-ink)]">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-[var(--kp-accent)]">
                        <MessageSquareReply className="h-3.5 w-3.5" />
                        Admin Reply
                      </span>
                      <span className="text-[10px] text-[var(--kp-ink-muted)]">
                        {formatDateShort(conn.adminRepliedAt)}
                      </span>
                    </div>
                    <p className="mt-1 leading-relaxed">{conn.adminReply}</p>
                  </div>
                )}

                <div className="mt-4 space-y-2.5 border-t border-[var(--kp-border)] pt-4">
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={draftReplies[conn.id] || ''}
                    onChange={(e) =>
                      setDraftReplies((prev) => ({ ...prev, [conn.id]: e.target.value }))
                    }
                    placeholder="Write an admin reply visible in the user's Inbox (and optionally emailed)..."
                    className="w-full rounded-xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3.5 py-2.5 text-xs text-[var(--kp-ink)] placeholder:text-[var(--kp-ink-muted)] focus:border-[var(--kp-accent)] focus:outline-none"
                  />

                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <label className="inline-flex items-center gap-2 text-xs text-[var(--kp-ink-muted)]">
                      <input
                        type="checkbox"
                        checked={Boolean(emailFlags[conn.id])}
                        onChange={(e) =>
                          setEmailFlags((prev) => ({ ...prev, [conn.id]: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#e67a1a]"
                      />
                      Also email requester via Brevo
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === conn.id}
                        onClick={() => handleConnectionReply(conn, undefined)}
                        className="kp-accent-btn inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Reply
                      </button>
                      {conn.status !== 'ACCEPTED' && (
                        <button
                          type="button"
                          disabled={busyId === conn.id}
                          onClick={() => handleConnectionReply(conn, 'ACCEPTED')}
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-300"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Accept
                        </button>
                      )}
                      {conn.status !== 'REJECTED' && (
                        <button
                          type="button"
                          disabled={busyId === conn.id}
                          onClick={() => handleConnectionReply(conn, 'REJECTED')}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/12 px-3.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-300"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      ) : tab === 'reports' ? (
        reports.length === 0 ? (
          <div className="kp-surface mt-6 rounded-[24px] border border-dashed px-6 py-16 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500/70" />
            <h3 className="mt-3 text-base font-semibold text-[var(--kp-ink)]">Queue is clear</h3>
            <p className="mt-1 text-sm text-[var(--kp-ink-muted)]">
              No reports match this filter.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {reports.map((report) => (
              <article
                key={report.id}
                className="kp-surface rounded-[22px] border p-5 sm:p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[var(--kp-ink)]">
                        {report.listing?.title || 'Deleted listing'}
                      </span>
                      {report.listing?.status && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${LISTING_STATUS_STYLE[report.listing.status] || 'bg-[var(--kp-bg-soft)]'}`}
                        >
                          {report.listing.status}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--kp-ink-muted)]">
                      Reason:{' '}
                      <strong className="text-[var(--kp-ink)]">
                        {labelFor(REPORT_REASONS, report.reason)}
                      </strong>
                      {' · '}Reported by {report.reporter?.name || 'User'} on{' '}
                      {formatDateShort(report.createdAt)}
                      {report.listing?.reportCount !== undefined &&
                        ` · ${report.listing.reportCount} total report(s)`}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${REPORT_STATUS_STYLE[report.status]}`}
                  >
                    {report.status}
                  </span>
                </div>

                {report.details && (
                  <p className="mt-3 rounded-2xl bg-[var(--kp-bg-soft)] px-4 py-2.5 text-xs text-[var(--kp-ink)]">
                    “{report.details}”
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleAction(report.id, 'DISMISS')}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--kp-border)] bg-[var(--kp-pill-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--kp-ink)] hover:opacity-80 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Dismiss
                  </button>
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleAction(report.id, 'FLAG_LISTING')}
                    className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/12 px-3.5 py-1.5 text-xs font-semibold text-amber-600 hover:bg-amber-500/20 disabled:opacity-50 dark:text-amber-300"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Flag
                  </button>
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleAction(report.id, 'RESTORE_LISTING')}
                    className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore
                  </button>
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleAction(report.id, 'REMOVE_LISTING')}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/12 px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/20 disabled:opacity-50 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : flagged.length === 0 ? (
        <div className="kp-surface mt-6 rounded-[24px] border border-dashed px-6 py-16 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500/70" />
          <p className="mt-3 text-sm font-medium text-[var(--kp-ink-muted)]">
            No flagged listings right now.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {flagged.map((listing) => (
            <article
              key={listing.id}
              className="kp-surface flex flex-col justify-between gap-3 rounded-[22px] border p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[var(--kp-ink)]">{listing.title}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${LISTING_STATUS_STYLE[listing.status]}`}
                  >
                    {listing.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--kp-ink-muted)]">
                  {listing.address?.area}, {listing.address?.city} ·{' '}
                  {formatINR(listing.pricing?.monthlyRent)}/mo · Host:{' '}
                  {listing.owner?.name || 'User'}
                </p>
              </div>
              <span className="rounded-full border border-rose-500/30 bg-rose-500/12 px-3 py-1 text-xs font-semibold text-rose-600 dark:text-rose-300">
                {listing.reportCount} report{listing.reportCount === 1 ? '' : 's'}
              </span>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

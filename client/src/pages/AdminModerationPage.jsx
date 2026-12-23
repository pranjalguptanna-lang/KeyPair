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
  OPEN: 'bg-amber-50 text-amber-800 border-amber-200',
  REVIEWED: 'bg-teal-50 text-teal-800 border-teal-200',
  DISMISSED: 'bg-slate-100 text-slate-600 border-slate-200',
  ACTION_TAKEN: 'bg-rose-50 text-rose-800 border-rose-200',
};

const CONN_STATUS_STYLE = {
  PENDING: 'bg-[#FFE14D] text-[#151515] border-[#151515]',
  ACCEPTED: 'bg-[#5CE5A5] text-[#151515] border-[#151515]',
  REJECTED: 'bg-[#FF9CEE] text-[#151515] border-[#151515]',
};

const LISTING_STATUS_STYLE = {
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  FLAGGED: 'bg-amber-100 text-amber-800',
  PAUSED: 'bg-slate-100 text-slate-700',
  FILLED: 'bg-sky-50 text-sky-700',
  REMOVED: 'bg-rose-100 text-rose-700',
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
        <div className="kp-surface rounded-[24px] border p-7 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--kp-accent-soft)] text-[var(--kp-accent)]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-center text-2xl font-semibold text-[var(--kp-ink)]">
            KeyPair Admin Login
          </h1>
          <p className="mt-1.5 text-center text-xs text-[var(--kp-ink-muted)]">
            Protected console for connect requests, reports, flagged listings, and platform stats.
          </p>

          {user && user.role !== 'ADMIN' && (
            <div className="mt-4 rounded-xl border-2 border-[#151515] bg-[#FFE14D] px-3.5 py-2.5 text-xs font-bold text-[#151515]">
              Currently signed in as {user.email} ({user.role}). Sign in with an ADMIN account or
              promote yours:
              <code className="mt-1 block rounded bg-white/80 px-2 py-1 font-mono text-[11px]">
                npm run make-admin -- {user.email}
              </code>
            </div>
          )}

          {loginError && (
            <div className="mt-4 rounded-xl border-2 border-[#151515] bg-white px-3 py-2 text-xs font-semibold text-rose-700">
              {loginError.message}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="mt-5 space-y-3">
            <label className="block">
              <span className="text-xs font-bold uppercase text-[#151515]">Admin Email</span>
              <input
                type="email"
                required
                value={adminLogin.email}
                onChange={(e) => setAdminLogin({ ...adminLogin, email: e.target.value })}
                placeholder="admin@yourdomain.com"
                className="mt-1 w-full rounded-xl border-2 border-[#151515] bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase text-[#151515]">Password</span>
              <input
                type="password"
                required
                value={adminLogin.password}
                onChange={(e) => setAdminLogin({ ...adminLogin, password: e.target.value })}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border-2 border-[#151515] bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full rounded-full border-2 border-[#151515] bg-[#151515] py-2.5 text-sm font-bold uppercase tracking-wide text-[#FFE14D] transition hover:brightness-125 disabled:opacity-60"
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
          bg: 'bg-[#5CE5A5]',
          onClick: () => setTab('connections'),
        },
        {
          label: 'Active Listings',
          value: stats.activeListings,
          icon: Building2,
          bg: 'bg-[#FFE14D]',
          onClick: () => setTab('flagged'),
        },
        {
          label: 'Open Reports',
          value: stats.openReports,
          icon: Flag,
          bg: 'bg-[#FF9CEE]',
          onClick: () => setTab('reports'),
        },
        {
          label: 'Flagged',
          value: stats.flaggedListings,
          icon: AlertTriangle,
          bg: 'bg-[#FFAB66]',
          onClick: () => setTab('flagged'),
        },
        {
          label: 'Users',
          value: stats.totalUsers,
          icon: Users,
          bg: 'bg-[#6F85FF]',
          onClick: null,
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-28 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--kp-accent)]">
            Moderation &amp; Requests
          </span>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[var(--kp-ink)]">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-[var(--kp-ink-muted)]">
            Manage all user connect requests (listings &amp; flatmates), reply directly, and
            moderate reports.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-full border-2 border-[#151515] bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('connections')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase transition ${
              tab === 'connections'
                ? 'bg-[#5CE5A5] text-[#151515]'
                : 'text-[#151515]/65 hover:text-[#151515]'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            Connect Requests
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase transition ${
              tab === 'reports' ? 'bg-[#151515] text-white' : 'text-[#151515]/65 hover:text-[#151515]'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            Reports
          </button>
          <button
            type="button"
            onClick={() => setTab('flagged')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase transition ${
              tab === 'flagged' ? 'bg-[#151515] text-white' : 'text-[#151515]/65 hover:text-[#151515]'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Flagged
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      {statCards.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.label}
                type="button"
                onClick={s.onClick || undefined}
                disabled={!s.onClick}
                className={`kp-card-pop rounded-[22px] p-4 text-left text-[#151515] transition ${
                  s.onClick ? 'hover:-translate-y-0.5' : 'cursor-default'
                } ${s.bg}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#151515]/75">
                    {s.label}
                  </span>
                  <Icon className="h-4 w-4 text-[#151515]" />
                </div>
                <p className="kp-display mt-2 text-3xl text-[#151515]">{s.value}</p>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'connections' && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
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
                className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                  connStatus === c.value
                    ? 'border-[#151515] bg-[#FFE14D] text-[#151515]'
                    : 'kp-pill border hover:bg-[#FFE14D] hover:text-[#151515]'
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
                className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                  connType === t.value
                    ? 'border-[#151515] bg-[#6F85FF] text-[#151515]'
                    : 'kp-pill border hover:bg-[#6F85FF] hover:text-[#151515]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="mt-6 flex flex-wrap gap-2">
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
              className={`rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                statusFilter === c.value
                  ? 'border-[#151515] bg-[#FFE14D] text-[#151515]'
                  : 'kp-pill border hover:bg-[#FFE14D] hover:text-[#151515]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      {notice && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-[#151515] bg-[#5CE5A5] px-4 py-3 text-sm font-bold text-[#151515]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border-2 border-[#151515] bg-[#FF7B7B] px-4 py-3 text-sm font-bold text-[#151515]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error.message}</span>
        </div>
      )}

      {loading || authLoading ? (
        <div className="kp-muted flex flex-col items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-[#FF9CEE]" />
          <p className="mt-2 text-sm font-bold">Loading admin console...</p>
        </div>
      ) : tab === 'connections' ? (
        connections.length === 0 ? (
          <div className="kp-border kp-pill mt-6 rounded-[24px] border-2 border-dashed px-6 py-16 text-center">
            <Inbox className="kp-muted mx-auto h-10 w-10" />
            <h3 className="kp-display kp-ink mt-3 text-xl uppercase">No connect requests</h3>
            <p className="kp-muted mt-1 text-sm">Requests sent by users will appear here.</p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {connections.map((conn) => (
              <article
                key={conn.id}
                className="kp-card-pop rounded-[26px] bg-white p-5 text-[#151515]"
              >
                {/* Header */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#151515] bg-[#6F85FF] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#151515]">
                        {conn.targetType === 'LISTING' ? 'Listing' : 'Flatmate Request'}
                      </span>
                      <span className="font-extrabold text-[#151515]">
                        {conn.target?.title || 'Post unavailable'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {conn.target?.area ? `${conn.target.area}, ` : ''}
                      {conn.target?.city || ''}
                      {conn.target?.monthlyRent ? ` · ${formatINR(conn.target.monthlyRent)}/mo` : ''}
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
                    className={`self-start rounded-full border-2 px-3 py-0.5 text-[11px] font-bold uppercase ${CONN_STATUS_STYLE[conn.status]}`}
                  >
                    {conn.status}
                  </span>
                </div>

                {/* Requester & Recipient Contact Cards (Full Admin Visibility) */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    { roleLabel: 'From (Requester)', person: conn.requester, bg: 'bg-[#F8F4EC]' },
                    { roleLabel: 'To (Listing / Request Owner)', person: conn.recipient, bg: 'bg-[#F3F6FF]' },
                  ].map(({ roleLabel, person, bg }) => (
                    <div
                      key={roleLabel}
                      className={`rounded-2xl border border-[#151515]/15 p-3 text-xs ${bg}`}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        {roleLabel}
                      </span>
                      <p className="mt-0.5 font-bold text-[#151515]">
                        {person?.name || 'Unknown User'}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] font-medium text-slate-700">
                        {person?.email && (
                          <a
                            href={`mailto:${person.email}`}
                            className="inline-flex items-center gap-1 underline hover:text-[#2B62EA]"
                          >
                            <Mail className="h-3 w-3" />
                            {person.email}
                          </a>
                        )}
                        {person?.phone && (
                          <a
                            href={`tel:${person.phone}`}
                            className="inline-flex items-center gap-1 font-mono underline hover:text-[#2B62EA]"
                          >
                            <Phone className="h-3 w-3" />
                            {person.phone}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Original user message */}
                {conn.message && (
                  <p className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-800">
                    <strong className="mr-1 text-[#151515]">User message:</strong>“{conn.message}”
                  </p>
                )}

                {/* Existing admin reply */}
                {conn.adminReply && (
                  <div className="mt-3 rounded-2xl border-2 border-[#151515] bg-[#FFE14D]/60 px-3.5 py-2.5 text-xs text-[#151515]">
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span className="inline-flex items-center gap-1">
                        <MessageSquareReply className="h-3.5 w-3.5" />
                        Admin Reply
                      </span>
                      <span className="text-[10px] font-semibold text-[#151515]/70">
                        {formatDateShort(conn.adminRepliedAt)}
                      </span>
                    </div>
                    <p className="mt-1 leading-relaxed">{conn.adminReply}</p>
                  </div>
                )}

                {/* Reply composer + Accept/Reject controls */}
                <div className="mt-4 space-y-2.5 border-t border-slate-200 pt-3.5">
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={draftReplies[conn.id] || ''}
                    onChange={(e) =>
                      setDraftReplies((prev) => ({ ...prev, [conn.id]: e.target.value }))
                    }
                    placeholder="Write an admin reply visible in the user's Connections Inbox (and optionally emailed)..."
                    className="w-full rounded-xl border-2 border-[#151515]/25 px-3 py-2 text-xs font-medium text-[#151515] focus:border-[#151515] focus:outline-none"
                  />

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(emailFlags[conn.id])}
                        onChange={(e) =>
                          setEmailFlags((prev) => ({ ...prev, [conn.id]: e.target.checked }))
                        }
                        className="h-4 w-4 accent-[#151515]"
                      />
                      Also email requester via Brevo
                    </label>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === conn.id}
                        onClick={() => handleConnectionReply(conn, undefined)}
                        className="inline-flex items-center gap-1 rounded-full border-2 border-[#151515] bg-[#151515] px-4 py-1.5 text-xs font-bold uppercase text-[#FFE14D] transition hover:brightness-125 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send Reply
                      </button>
                      {conn.status !== 'ACCEPTED' && (
                        <button
                          type="button"
                          disabled={busyId === conn.id}
                          onClick={() => handleConnectionReply(conn, 'ACCEPTED')}
                          className="inline-flex items-center gap-1 rounded-full border-2 border-[#151515] bg-[#5CE5A5] px-3.5 py-1.5 text-xs font-bold uppercase text-[#151515] hover:brightness-95 disabled:opacity-50"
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
                          className="inline-flex items-center gap-1 rounded-full border-2 border-[#151515] bg-[#FF9CEE] px-3.5 py-1.5 text-xs font-bold uppercase text-[#151515] hover:brightness-95 disabled:opacity-50"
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
          <div className="kp-border kp-pill mt-6 rounded-[24px] border-2 border-dashed px-6 py-16 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h3 className="kp-display kp-ink mt-3 text-xl uppercase">Queue is clear</h3>
            <p className="kp-muted mt-1 text-sm">No reports match this filter.</p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {reports.map((report) => (
              <article
                key={report.id}
                className="kp-card-pop rounded-[24px] bg-white p-5 text-[#151515]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">
                        {report.listing?.title || 'Deleted listing'}
                      </span>
                      {report.listing?.status && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${LISTING_STATUS_STYLE[report.listing.status] || 'bg-slate-100'}`}
                        >
                          {report.listing.status}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Reason:{' '}
                      <strong className="text-slate-800">
                        {labelFor(REPORT_REASONS, report.reason)}
                      </strong>
                      {' · '}Reported by {report.reporter?.name || 'User'} on{' '}
                      {formatDateShort(report.createdAt)}
                      {report.listing?.reportCount !== undefined &&
                        ` · ${report.listing.reportCount} total report(s)`}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase ${REPORT_STATUS_STYLE[report.status]}`}
                  >
                    {report.status}
                  </span>
                </div>

                {report.details && (
                  <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-700">
                    “{report.details}”
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleAction(report.id, 'DISMISS')}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Dismiss
                  </button>
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleAction(report.id, 'FLAG_LISTING')}
                    className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-[#151515] hover:bg-amber-500 disabled:opacity-50"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Flag
                  </button>
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleAction(report.id, 'RESTORE_LISTING')}
                    className="inline-flex items-center gap-1 rounded-full bg-[#5CE5A5] px-3 py-1.5 text-xs font-bold text-[#151515] hover:brightness-95 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore
                  </button>
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleAction(report.id, 'REMOVE_LISTING')}
                    className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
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
        <div className="kp-border kp-pill mt-6 rounded-[24px] border-2 border-dashed px-6 py-16 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
          <p className="kp-muted mt-3 text-sm font-medium">No flagged listings right now.</p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {flagged.map((listing) => (
            <article
              key={listing.id}
              className="kp-card-pop flex flex-col justify-between gap-3 rounded-[24px] bg-white p-5 text-[#151515] sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">{listing.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${LISTING_STATUS_STYLE[listing.status]}`}
                  >
                    {listing.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {listing.address?.area}, {listing.address?.city} ·{' '}
                  {formatINR(listing.pricing?.monthlyRent)}/mo · Host:{' '}
                  {listing.owner?.name || 'User'}
                </p>
              </div>
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">
                {listing.reportCount} report{listing.reportCount === 1 ? '' : 's'}
              </span>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

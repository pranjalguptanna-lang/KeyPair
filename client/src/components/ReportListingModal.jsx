import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Flag, X } from 'lucide-react';
import { REPORT_REASONS, reportListing } from '../lib/moderationApi.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ReportListingModal({ open, onClose, listing }) {
  const { user } = useAuth();
  const [reason, setReason] = useState('HIDDEN_BROKERAGE');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  if (!open || !listing) return null;

  const handleClose = () => {
    setError(null);
    setResult(null);
    setDetails('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await reportListing(listing.id, { reason, details: details.trim() });
      setResult(res);
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={handleClose}
        aria-hidden="true"
      />
      <div className="kp-card-pop relative z-10 w-full max-w-md rounded-[28px] bg-[#FF9CEE] p-6 text-[#151515]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Flag className="h-4 w-4 text-rose-600" />
              Report Listing
            </h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{listing.title}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {result ? (
          <div className="mt-5 space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Report submitted</p>
              <p className="mt-1 text-xs text-slate-600">
                {result.autoFlagged
                  ? 'Thanks — this listing has been temporarily flagged for Admin review.'
                  : 'Our moderation team will review this listing shortly.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Reason</span>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-700">
                Extra details (optional)
              </span>
              <textarea
                rows={3}
                maxLength={600}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share what looked inaccurate or suspicious..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </label>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                <p>{error.message}</p>
                {error.status === 401 && !user && (
                  <Link to="/auth" onClick={handleClose} className="mt-1 inline-block font-semibold underline">
                    Sign in to continue →
                  </Link>
                )}
                {error.status === 403 && error.code === 'EMAIL_NOT_VERIFIED' && !user?.isEmailVerified && (
                  <Link to="/auth?tab=verify" onClick={handleClose} className="mt-1 inline-block font-semibold underline">
                    Verify your email once via OTP →
                  </Link>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-full bg-[#FF5E45] px-4 py-2.5 text-sm font-bold text-white hover:brightness-95 disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Send, X } from 'lucide-react';
import { createConnection } from '../lib/connectionsApi.js';

export default function ConnectModal({ open, onClose, subject, onSuccess }) {
  const [message, setMessage] = useState(
    'Hi! I found your post on KeyPair and would love to connect and discuss details.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);

  if (!open || !subject) return null;

  const handleClose = () => {
    setError(null);
    setSent(false);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const connection = await createConnection({
        targetType: subject.targetType,
        targetId: subject.targetId,
        message: message.trim(),
      });
      setSent(true);
      onSuccess?.(connection);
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
      <div className="kp-card-pop relative z-10 w-full max-w-md rounded-[28px] bg-[#FFE14D] p-6 text-[#151515]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Request to Connect</h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{subject.title}</p>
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

        {sent ? (
          <div className="mt-5 space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Request sent!</p>
              <p className="mt-1 text-xs text-slate-600">
                Contact numbers stay hidden until the other person accepts your request in their
                Connections inbox.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Done
              </button>
              <Link
                to="/connections"
                onClick={handleClose}
                className="flex-1 rounded-full bg-[#FF5E45] px-4 py-2.5 text-sm font-bold text-white hover:brightness-95"
              >
                View Inbox
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
              <span>
                Your phone number and email are masked until this request is accepted.
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Intro message (optional)
              </label>
              <textarea
                rows={4}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                placeholder="Share your move-in timeline, work schedule, or a quick hello..."
              />
              <p className="mt-1 text-right text-[11px] text-slate-400">{message.length}/500</p>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                <p>{error.message}</p>
                {(error.status === 401 || error.status === 403 || error.status === 501) && (
                  <Link to="/auth" className="mt-1 inline-block font-semibold underline">
                    Go to Sign In / Email OTP →
                  </Link>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2B62EA] px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-95 disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Send, X } from 'lucide-react';
import { createConnection } from '../lib/connectionsApi.js';
import { formatINR } from '../lib/constants.js';
import { useAuth } from '../context/AuthContext.jsx';

function buildDefaultMessage(subject) {
  if (!subject) {
    return 'Hi! I found your post on KeyPair and would love to connect and discuss details.';
  }
  if (subject.targetType === 'LISTING') {
    const areaPart = subject.area ? ` in ${subject.area}` : '';
    const rentPart = subject.rent ? ` (${formatINR(subject.rent)}/mo)` : '';
    return `Hi! I saw "${subject.title}"${areaPart}${rentPart} on KeyPair. Is it still available? I would love to discuss move-in details and schedule a visit.`;
  }
  const areaPart = subject.area ? ` around ${subject.area}` : '';
  return `Hi! I saw your flatmate request "${subject.title}"${areaPart} on KeyPair. Our preferences seem like a great match — would love to connect!`;
}

function buildQuickTemplates(subject) {
  if (!subject) return [];
  if (subject.targetType === 'LISTING') {
    return [
      {
        label: 'Check availability',
        text: `Hi! Is "${subject.title}" still available? I am looking to move in soon and would love more details.`,
      },
      {
        label: 'Schedule a visit',
        text: `Hi! I really liked "${subject.title}". Could we schedule a quick room visit or video tour this weekend?`,
      },
      {
        label: 'Rent & utilities',
        text: `Hi! Interested in "${subject.title}". Could you confirm the deposit, brokerage, and monthly utility split?`,
      },
    ];
  }
  return [
    {
      label: 'Introduce myself',
      text: `Hi! I'm also looking${subject.area ? ` around ${subject.area}` : ''}. Would love to chat and see if we're a good flatmate fit!`,
    },
    {
      label: 'Share a flat',
      text: `Hi! Saw "${subject.title}" on KeyPair. Open to teaming up and hunting for a place together?`,
    },
  ];
}

export default function ConnectModal({ open, onClose, subject, onSuccess }) {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (open && subject) {
      setMessage(buildDefaultMessage(subject));
      setError(null);
      setSent(false);
    }
  }, [open, subject]);

  if (!open || !subject) return null;

  const templates = buildQuickTemplates(subject);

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
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={handleClose}
        aria-hidden="true"
      />
      <div className="kp-surface relative z-10 w-full max-w-md rounded-[24px] border p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[var(--kp-ink)]">Request to Connect</h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-[var(--kp-ink-muted)]">
              {subject.title}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-full border border-[var(--kp-border)] p-1.5 text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sent ? (
          <div className="mt-5 space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#151515] bg-[#5CE5A5] text-[#151515]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="kp-display text-xl uppercase text-[#151515]">Request Sent!</p>
              <p className="mt-1 text-xs font-medium text-[#151515]/80">
                Contact numbers stay hidden until the other person accepts your request in their
                Connections inbox.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-full border-2 border-[#151515] bg-white px-4 py-2 text-xs font-bold uppercase text-[#151515]"
              >
                Done
              </button>
              <Link
                to="/connections"
                onClick={handleClose}
                className="flex-1 rounded-full border-2 border-[#151515] bg-[#151515] px-4 py-2 text-xs font-bold uppercase text-[#FFE14D]"
              >
                View Inbox
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div className="flex items-start gap-2 rounded-2xl border border-[var(--kp-border)] bg-[var(--kp-bg-soft)] p-3 text-xs text-[var(--kp-ink-muted)]">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--kp-accent)]" />
              <span>
                Your phone number and email are masked until this request is accepted.
              </span>
            </div>

            {templates.length > 0 && (
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--kp-ink-muted)]">
                  Quick pre-filled replies
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {templates.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => setMessage(tpl.text)}
                      className="rounded-full border border-[var(--kp-border)] bg-[var(--kp-bg-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--kp-ink)] transition hover:border-[var(--kp-accent)] hover:text-[var(--kp-accent)]"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--kp-ink-muted)]">
                Intro message
              </label>
              <textarea
                rows={4}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[var(--kp-border)] bg-[var(--kp-bg)] px-3 py-2 text-sm text-[var(--kp-ink)] focus:border-[var(--kp-accent)] focus:outline-none"
                placeholder="Share your move-in timeline, work schedule, or a quick hello..."
              />
              <p className="mt-1 text-right text-[11px] text-[var(--kp-ink-muted)]">
                {message.length}/500
              </p>
            </div>

            {error && (
              <div className="rounded-2xl border-2 border-[#151515] bg-white px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                <p>{error.message}</p>
                {error.status === 401 && !user && (
                  <Link
                    to="/auth"
                    onClick={handleClose}
                    className="mt-1 inline-block font-bold text-[#151515] underline"
                  >
                    Sign in to continue →
                  </Link>
                )}
                {error.status === 403 && error.code === 'EMAIL_NOT_VERIFIED' && !user?.isEmailVerified && (
                  <Link
                    to="/auth?tab=verify"
                    onClick={handleClose}
                    className="mt-1 inline-block font-bold text-[#151515] underline"
                  >
                    Verify your email once via OTP →
                  </Link>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-full border border-[var(--kp-border)] bg-[var(--kp-bg-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--kp-ink)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="kp-accent-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

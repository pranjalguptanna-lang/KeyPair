import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Info,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  loginUser,
  registerUser,
  requestPasswordReset,
  resendEmailOtp,
  resetPasswordWithOtp,
  verifyEmailOtp,
} from '../lib/authApi.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'login';
  const [tab, setTab] = useState(
    ['login', 'register', 'verify', 'forgot'].includes(initialTab) ? initialTab : 'login'
  );
  const { authConfigured, authStatus, refreshAuth, user } = useAuth();
  const navigate = useNavigate();

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [otpForm, setOtpForm] = useState({ email: user?.email || '', otp: '' });
  const [forgotForm, setForgotForm] = useState({
    email: '',
    otp: '',
    newPassword: '',
    step: 'request',
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const switchTab = (next) => {
    setTab(next);
    setError(null);
    setNotice(null);
    setSearchParams(next === 'login' ? {} : { tab: next });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await loginUser(loginForm);
      await refreshAuth();
      navigate('/');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const payload = {
        name: registerForm.name,
        email: registerForm.email,
        password: registerForm.password,
        ...(registerForm.phone.trim() ? { phone: registerForm.phone.trim() } : {}),
      };
      const res = await registerUser(payload);
      await refreshAuth();
      setOtpForm((prev) => ({ ...prev, email: registerForm.email }));
      setNotice(
        res.otpSent === false
          ? res.message || 'Account created, but email OTP failed to send. Click Resend OTP.'
          : 'Account created! Enter the 6-digit OTP sent to your email.'
      );
      setCooldown(res.otpSent === false ? 0 : 30);
      setTab('verify');
      setSearchParams({ tab: 'verify' });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await verifyEmailOtp({ email: otpForm.email, otp: otpForm.otp.trim() });
      await refreshAuth();
      setNotice('Email verified successfully! Redirecting to Explore...');
      setTimeout(() => navigate('/'), 1000);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpForm.email.trim()) {
      setError({ message: 'Please enter your email address first.' });
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await resendEmailOtp({ email: otpForm.email });
      setNotice('A new 6-digit OTP has been sent to your email.');
      setCooldown(30);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSend = async (e) => {
    e?.preventDefault();
    if (!forgotForm.email.trim()) {
      setError({ message: 'Please enter your email address.' });
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await requestPasswordReset({ email: forgotForm.email.trim() });
      setForgotForm((prev) => ({ ...prev, step: 'reset' }));
      setNotice('If an account exists for this email, a 6-digit reset code has been sent.');
      setCooldown(30);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await resetPasswordWithOtp({
        email: forgotForm.email.trim(),
        otp: forgotForm.otp.trim(),
        newPassword: forgotForm.newPassword,
      });
      setLoginForm({ email: forgotForm.email.trim(), password: '' });
      setForgotForm({ email: '', otp: '', newPassword: '', step: 'request' });
      setTab('login');
      setSearchParams({});
      setNotice('Password reset successfully! Please sign in with your new password.');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const handlersReady =
    authConfigured &&
    authStatus?.handlers?.login &&
    authStatus?.handlers?.register &&
    authStatus?.handlers?.verifyEmailOtp;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="kp-card-pop grid overflow-hidden rounded-[28px] bg-white text-[#151515] md:grid-cols-5">
        {/* Side Panel */}
        <div className="border-b-2 border-[#151515] bg-[#FFE14D] p-7 text-[#151515] md:col-span-2 md:border-b-0 md:border-r-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111111] text-white">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="kp-display mt-5 text-3xl font-black uppercase leading-[0.95]">
            Welcome to KeyPair
          </h1>
          <p className="mt-3 text-sm font-medium leading-relaxed text-[#111111]/75">
            Find verified PGs, co-living rooms, and lifestyle-matched flatmates without spam or
            unwanted phone exposure.
          </p>
          <ul className="mt-6 space-y-3 text-xs font-semibold text-[#111111]/85">
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
              <span>Email OTP verification via your Brevo integration</span>
            </li>
            <li className="flex items-start gap-2">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
              <span>Phone numbers stay masked until a connection is accepted</span>
            </li>
            <li className="flex items-start gap-2">
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
              <span>Weighted 0–100% compatibility breakdown on every match</span>
            </li>
          </ul>
        </div>

        {/* Forms */}
        <div className="p-6 sm:p-8 md:col-span-3">
          {!handlersReady && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-3 text-xs text-sky-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <div>
                <p className="font-semibold">Auth / Brevo OTP hook waiting</p>
                <p className="mt-0.5 text-sky-800">
                  This UI is wired to <code className="font-mono">/api/auth/*</code>. Once you
                  register your manual auth &amp; Brevo OTP handlers via{' '}
                  <code className="font-mono">registerAuthHandlers()</code>, these forms work
                  end-to-end without any UI changes.
                </p>
              </div>
            </div>
          )}

          {/* Tab switcher */}
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Register' },
              { id: 'verify', label: 'Verify OTP' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`rounded-full py-2 text-xs font-bold transition ${
                  tab === item.id
                    ? 'bg-[#111111] text-white shadow-sm'
                    : 'text-[#111111]/65 hover:text-[#111111]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {notice && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error.message}</span>
            </div>
          )}

          {tab === 'login' && (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Email Address</span>
                <input
                  type="email"
                  required
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </label>

              <label className="block">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Password</span>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotForm((prev) => ({
                        ...prev,
                        email: loginForm.email || prev.email,
                        step: 'request',
                      }));
                      switchTab('forgot');
                    }}
                    className="text-xs font-bold text-[#3e54d3] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full border-2 border-[#151515] bg-[#FF9CEE] py-2.5 text-sm font-bold uppercase tracking-wide text-[#151515] shadow-[0_3px_0_#151515] transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busy ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Full Name</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={registerForm.name}
                  onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                  placeholder="Your full name"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Email Address</span>
                <input
                  type="email"
                  required
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">
                  Phone Number (masked until match accepted)
                </span>
                <input
                  type="tel"
                  value={registerForm.phone}
                  onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })}
                  placeholder="+919876543210"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Password</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  placeholder="At least 8 characters"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full border-2 border-[#151515] bg-[#FF9CEE] py-2.5 text-sm font-bold uppercase tracking-wide text-[#151515] shadow-[0_3px_0_#151515] transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busy ? 'Creating account...' : 'Create Account & Send OTP'}
              </button>
            </form>
          )}

          {tab === 'verify' && (
            user?.isEmailVerified &&
            (!otpForm.email || otpForm.email.toLowerCase() === user.email?.toLowerCase()) ? (
              <div className="mt-6 space-y-4 rounded-2xl border-2 border-[#151515] bg-[#5CE5A5] p-6 text-center text-[#151515]">
                <CheckCircle2 className="mx-auto h-10 w-10" />
                <div>
                  <h2 className="kp-display text-2xl uppercase">Email Already Verified!</h2>
                  <p className="mt-1 text-xs font-semibold text-[#151515]/80">
                    {user.email} is verified. You can post listings, flatmate requests, and send
                    safe connection requests.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="rounded-full border-2 border-[#151515] bg-[#151515] px-6 py-2 text-xs font-bold uppercase tracking-wide text-[#FFE14D]"
                >
                  Go to Explore →
                </button>
              </div>
            ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Mail className="h-4 w-4 text-teal-700" />
                <span>Enter the 6-digit verification code sent to your email.</span>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">Email Address</span>
                <input
                  type="email"
                  required
                  value={otpForm.email}
                  onChange={(e) => setOtpForm({ ...otpForm, email: e.target.value })}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-700">6-Digit OTP</span>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  pattern="\d{6}"
                  value={otpForm.otp}
                  onChange={(e) =>
                    setOtpForm({ ...otpForm, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })
                  }
                  placeholder="123456"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-3 text-center font-mono text-xl tracking-[0.45em] focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
              </label>

              <button
                type="submit"
                disabled={busy || otpForm.otp.length !== 6}
                className="w-full rounded-full border-2 border-[#151515] bg-[#6F85FF] py-2.5 text-sm font-bold uppercase tracking-wide text-white shadow-[0_3px_0_#151515] transition hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busy ? 'Verifying...' : 'Verify Email'}
              </button>

              <button
                type="button"
                disabled={busy || cooldown > 0}
                onClick={handleResendOtp}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
              </button>
            </form>
            )
          )}

          {tab === 'forgot' && (
            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-bold text-[#151515]">Reset your password</span>
                <button
                  type="button"
                  onClick={() => switchTab('login')}
                  className="font-bold text-[#3e54d3] hover:underline"
                >
                  Back to Sign In
                </button>
              </div>

              {forgotForm.step === 'request' ? (
                <form onSubmit={handleForgotSend} className="space-y-4">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">Account Email</span>
                    <input
                      type="email"
                      required
                      value={forgotForm.email}
                      onChange={(e) => setForgotForm({ ...forgotForm, email: e.target.value })}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#151515] focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full rounded-full border-2 border-[#151515] bg-[#FF9CEE] py-2.5 text-sm font-bold uppercase tracking-wide text-[#151515] shadow-[0_3px_0_#151515] transition hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {busy ? 'Sending code...' : 'Send 6-Digit Reset Code'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-3.5">
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">Email Address</span>
                    <input
                      type="email"
                      required
                      value={forgotForm.email}
                      onChange={(e) => setForgotForm({ ...forgotForm, email: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">6-Digit Reset Code</span>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      maxLength={6}
                      pattern="\d{6}"
                      value={forgotForm.otp}
                      onChange={(e) =>
                        setForgotForm({
                          ...forgotForm,
                          otp: e.target.value.replace(/\D/g, '').slice(0, 6),
                        })
                      }
                      placeholder="123456"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-center font-mono text-xl tracking-[0.45em]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">New Password</span>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={forgotForm.newPassword}
                      onChange={(e) =>
                        setForgotForm({ ...forgotForm, newPassword: e.target.value })
                      }
                      placeholder="At least 8 characters"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={busy || forgotForm.otp.length !== 6}
                    className="w-full rounded-full border-2 border-[#151515] bg-[#6F85FF] py-2.5 text-sm font-bold uppercase tracking-wide text-white shadow-[0_3px_0_#151515] transition hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {busy ? 'Resetting...' : 'Reset Password'}
                  </button>

                  <button
                    type="button"
                    disabled={busy || cooldown > 0}
                    onClick={handleForgotSend}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend Reset Code'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BadgeCheck, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHeroRoute = location.pathname === '/';
  const overlayMode = isHeroRoute && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      overlayMode
        ? isActive
          ? 'text-white'
          : 'text-white/80 hover:text-white'
        : isActive
          ? 'text-[var(--kp-ink)] font-semibold'
          : 'text-[var(--kp-ink-muted)] hover:text-[var(--kp-ink)]'
    }`;

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        overlayMode
          ? 'bg-transparent py-5'
          : 'border-b border-[var(--kp-border)] bg-[var(--kp-nav-scrolled)] py-3.5 backdrop-blur-xl'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        {/* Left: Minimal links like the reference video */}
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className={`text-lg font-extrabold tracking-tight transition ${
              overlayMode ? 'text-white' : 'text-[var(--kp-ink)]'
            }`}
          >
            Key<span className="text-[var(--kp-accent)]">Pair</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              Explore Stays
            </NavLink>
            <NavLink to="/create" className={navLinkClass}>
              Post Room
            </NavLink>
            <NavLink to="/connections" className={navLinkClass}>
              Inbox
            </NavLink>
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        {/* Right: Theme toggle + Sign In amber pill */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
              overlayMode
                ? 'border-white/25 bg-white/10 text-white hover:bg-white/20 backdrop-blur'
                : 'border-[var(--kp-border)] bg-[var(--kp-pill-bg)] text-[var(--kp-ink)] hover:opacity-80'
            }`}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <div
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                  overlayMode
                    ? 'border-white/25 bg-white/15 text-white backdrop-blur'
                    : 'border-[var(--kp-border)] bg-[var(--kp-pill-bg)] text-[var(--kp-ink)]'
                }`}
              >
                <span>{user.name || user.email}</span>
                {user.isEmailVerified ? (
                  <BadgeCheck className="h-4 w-4 text-emerald-400" title="Email Verified" />
                ) : (
                  <Link
                    to="/auth?tab=verify"
                    className="rounded-full bg-[var(--kp-accent)] px-2 py-0.5 text-[10px] font-bold text-white"
                  >
                    Verify
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                  overlayMode
                    ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                    : 'border-[var(--kp-border)] bg-[var(--kp-pill-bg)] text-[var(--kp-ink)] hover:opacity-80'
                }`}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="kp-accent-btn rounded-full px-5 py-2 text-xs font-semibold shadow-sm"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className={`flex h-9 w-9 items-center justify-center rounded-full border ${
              overlayMode
                ? 'border-white/25 bg-white/15 text-white backdrop-blur'
                : 'border-[var(--kp-border)] bg-[var(--kp-pill-bg)] text-[var(--kp-ink)]'
            }`}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`flex h-9 w-9 items-center justify-center rounded-full border ${
              overlayMode
                ? 'border-white/25 bg-white/15 text-white backdrop-blur'
                : 'border-[var(--kp-border)] bg-[var(--kp-pill-bg)] text-[var(--kp-ink)]'
            }`}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-[var(--kp-border)] bg-[var(--kp-bg)] px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Explore Stays
            </NavLink>
            <NavLink to="/create" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Post Room / Request
            </NavLink>
            <NavLink
              to="/connections"
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              Connections Inbox
            </NavLink>
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Admin Console
              </NavLink>
            )}
          </nav>
          <div className="mt-4 border-t border-[var(--kp-border)] pt-3">
            {user ? (
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[var(--kp-ink)]">
                  {user.name || user.email}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full bg-[var(--kp-pill-bg)] px-4 py-1.5 text-xs font-semibold text-[var(--kp-ink)]"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="kp-accent-btn block w-full rounded-full py-2.5 text-center text-sm font-semibold"
              >
                Sign In / Verify Email
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

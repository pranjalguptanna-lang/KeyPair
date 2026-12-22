import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Inbox,
  KeyRound,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  ShieldAlert,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
      isActive
        ? 'bg-[#FFE14D] text-[#151515] border border-[#151515]'
        : 'kp-ink opacity-80 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10'
    }`;

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="kp-nav sticky top-0 z-30 border-b backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#151515] bg-[#FFE14D] text-[#151515] shadow-[0_3px_0_rgba(21,21,21,0.3)]">
            <KeyRound className="h-4 w-4" />
          </span>
          <span className="kp-display kp-ink text-2xl uppercase tracking-wide">KeyPair</span>
        </Link>

        <div className="hidden items-center gap-2.5 md:flex">
          <nav className="kp-pill flex items-center gap-1 rounded-full border p-1">
            <NavLink to="/" end className={navLinkClass}>
              Explore
            </NavLink>
            <NavLink to="/create" className={navLinkClass}>
              Post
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

          {/* Dark / Light Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#FFE14D] px-3 text-[11px] font-bold uppercase tracking-wide text-[#151515] shadow-[0_2px_0_rgba(21,21,21,0.3)] transition hover:scale-[1.03]"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <div className="kp-pill inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold">
                <span>{user.name || user.email}</span>
                {user.isEmailVerified ? (
                  <BadgeCheck className="h-4 w-4 text-[#5CE5A5]" title="Email Verified" />
                ) : (
                  <Link
                    to="/auth?tab=verify"
                    className="rounded-full bg-[#FFE14D] px-2 py-0.5 text-[10px] font-bold text-[#151515]"
                  >
                    Verify
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="kp-pill flex h-9 w-9 items-center justify-center rounded-full border transition hover:bg-[#FF9CEE] hover:text-[#151515]"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth"
                className="kp-pill inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition hover:bg-[#6F85FF] hover:text-white"
              >
                <User className="h-3.5 w-3.5" />
                Sign In
              </Link>
              <Link
                to="/create"
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#151515] bg-[#FF9CEE] px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[#151515] transition hover:brightness-95"
              >
                <Plus className="h-3.5 w-3.5" />
                Post
              </Link>
            </div>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#151515] bg-[#FFE14D] text-[#151515]"
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="kp-pill flex h-10 w-10 items-center justify-center rounded-full border"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="kp-nav border-t px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1.5">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <span className="inline-flex items-center gap-2">
                <Search className="h-4 w-4" /> Explore
              </span>
            </NavLink>
            <NavLink to="/create" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" /> Post Listing / Request
              </span>
            </NavLink>
            <NavLink
              to="/connections"
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              <span className="inline-flex items-center gap-2">
                <Inbox className="h-4 w-4" /> Connections Inbox
              </span>
            </NavLink>
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <span className="inline-flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" /> Admin Queue
                </span>
              </NavLink>
            )}
          </nav>
          <div className="kp-border mt-4 border-t pt-3">
            {user ? (
              <div className="flex items-center justify-between">
                <span className="kp-ink text-sm font-bold">{user.name || user.email}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full bg-[#FF9CEE] px-4 py-1.5 text-xs font-bold text-[#151515]"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center rounded-full border-2 border-[#151515] bg-[#FFE14D] px-4 py-2.5 text-sm font-bold text-[#151515]"
              >
                Sign in / Verify Email OTP
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

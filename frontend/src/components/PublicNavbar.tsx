import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, Github, LayoutDashboard, Mail, MapPin, Menu, X } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { ROLE_DASHBOARD_PATH, ROLE_TO_DISPLAY } from '../lib/domain';
import { BrandLogo } from './ui';
import { ThemeToggle } from './ThemeToggle';

const WEB_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Features', to: '/features' },
  { label: 'Districts', to: '/districts' },
  { label: 'Contact', to: '/contact' },
  // { label: 'Help & FAQs', to: '/help' },
];

const MOBILE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Platform Features', to: '/features' },
  { label: 'Role Hierarchy', to: '/hierarchy' },
  { label: 'Karachi Districts', to: '/districts' },
  { label: 'Contact', to: '/contact' },
  { label: 'Help & FAQs', to: '/help' },
  { label: 'Privacy Policy', to: '/privacy' },
];

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile } = useAuth();
  const dashboardPath = profile
    ? profile.public_code
      ? `/app/u/${profile.public_code}`
      : ROLE_DASHBOARD_PATH[profile.role]
    : null;

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    const closeOnDesktop = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', closeOnDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', closeOnDesktop);
    };
  }, [mobileOpen]);

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07111f]/90 text-white backdrop-blur-xl">
      <div className="nc-container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
            <BrandLogo dark subtitle="Student-Developed Civic Platform" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {WEB_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-cyan-200/10 text-cyan-200' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle />
          {profile && dashboardPath ? (
            <Link to={dashboardPath} className="nc-btn-primary py-2">
              {/* <Avatar name={profile.name} photoPath={profile.photo_path} size="sm" /> */}
              <span>Go to Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/5 hover:text-white">
                Sign in
              </Link>
              <Link to="/register" className="nc-btn-primary py-2">
                Sign Up <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex rounded-lg p-2 text-slate-200 hover:bg-white/10 lg:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      </header>

      <div
        className={`fixed inset-x-0 top-16 bottom-0 z-40 bg-slate-950/65 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${mobileOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />
      <div
        id="public-mobile-navigation"
        aria-label="Mobile navigation"
        aria-hidden={!mobileOpen}
        className={`fixed right-0 top-16 bottom-0 z-50 w-[min(22rem,92vw)] overflow-y-auto border-l border-white/10 bg-[#07111f] px-4 py-5 shadow-[-24px_0_60px_rgba(2,6,23,.45)] transition-[transform,visibility] duration-300 ease-out lg:hidden ${mobileOpen ? 'visible translate-x-0' : 'invisible translate-x-full'}`}
      >
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-100">Navigation</span>
          </div>
          <nav className="grid grid-cols-1 gap-1">
            {MOBILE_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-cyan-200/10 text-cyan-200' : 'text-slate-300 hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-200">Contact & Support</p>
            <a
              href="mailto:sofotonic123@gmail.com"
              className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-200 transition hover:text-cyan-200"
            >
              <Mail className="h-4 w-4 shrink-0 text-cyan-300" />
              <span className="break-all">sofotonic123@gmail.com</span>
            </a>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-200 transition hover:text-cyan-200"
            >
              <ArrowRight className="h-4 w-4 shrink-0 text-cyan-300" />
              Send a message 
            </Link>
            <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
              <MapPin className="h-4 w-4 shrink-0 text-cyan-300" />
              Karachi, Pakistan
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
              <div>
                <span className="block text-xs font-semibold text-slate-200">Appearance</span>
                <span className="mt-0.5 block text-[10px] text-slate-400">Tap to switch theme</span>
              </div>
              <ThemeToggle />
            </div>
            {profile && dashboardPath ? (
              <Link to={dashboardPath} onClick={() => setMobileOpen(false)} className="nc-btn-primary w-full">
                <LayoutDashboard className="h-4 w-4" />
                <span className="truncate">Go to Dashboard · {ROLE_TO_DISPLAY[profile.role]}</span>
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="nc-btn-outline w-full px-3">
                  Sign in
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="nc-btn-primary w-full px-3">
                  <span className="truncate">Citizen Sign Up</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            )}
          </div>
      </div>
    </>
  );
}


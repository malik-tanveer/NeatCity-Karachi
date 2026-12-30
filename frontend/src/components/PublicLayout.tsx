import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { ROLE_DASHBOARD_PATH, ROLE_TO_DISPLAY } from '../lib/domain';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';
import { SnowFallLayer } from './SnowFallLayer';
import { MotionConfig, motion } from 'framer-motion';

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
    <div className="public-shell flex min-h-screen flex-col bg-[#f6f8f7]">
      <SnowFallLayer className="public-snowfall" count={28} />
      <PublicNavbar />
      <main className="public-experience flex-1">{children}</main>
      <PublicFooter />
    </div>
    </MotionConfig>
  );
}

export function PublicPageHero({
  eyebrow,
  title,
  highlight,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-cyan-100/10 bg-[radial-gradient(ellipse_at_78%_35%,rgba(14,116,144,.24),transparent_44%),linear-gradient(115deg,#07111f,#0b1b2c_58%,#0d2631)]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full border border-cyan-200/10 shadow-[0_0_100px_rgba(14,116,144,.08)] sm:right-[8%]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-5 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full border border-cyan-200/10 sm:right-[12%]" />
      <div className="nc-container relative py-14 sm:py-20">
        <motion.div className="max-w-3xl" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: 'easeOut' }}>
          <span className="inline-flex rounded-full border border-cyan-200/20 bg-cyan-100/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-100">{eyebrow}</span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            {title} {highlight && <span className="bg-gradient-to-r from-cyan-200 to-emerald-200 bg-clip-text text-transparent">{highlight}</span>}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">{description}</p>
          {children && <div className="mt-7 flex flex-wrap gap-3">{children}</div>}
        </motion.div>
      </div>
    </section>
  );
}

export function PublicCtaBand() {
  const { profile } = useAuth();
  const dashboardPath = profile ? ROLE_DASHBOARD_PATH[profile.role] : null;
  const roleLabel = profile ? ROLE_TO_DISPLAY[profile.role] : '';

  return (
    <section className="py-16">
      <div className="nc-container">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-navy-900 px-8 py-12 text-white shadow-elevated lg:flex-row lg:items-center lg:px-12">
          <div className="max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
              {profile ? 'Signed In Session Active' : 'Take Action in Your Neighborhood'}
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              {profile
                ? `Welcome back, ${profile.name.split(' ')[0]}. Jump straight into your workspace.`
                : 'Every documented report creates a traceable path toward resolution.'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {profile
                ? `You are currently logged in as ${roleLabel}. Return directly to your private panel anytime.`
                : 'Register as a citizen to submit reports with photos and location, or sign in to your assigned NeatCity workspace.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {profile && dashboardPath ? (
              <Link to={dashboardPath} className="nc-btn-primary">
                <LayoutDashboard className="h-4 w-4" /> Open {roleLabel} Panel <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link to="/register" className="nc-btn-primary">
                Register as Citizen <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-navy-600 bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-700"
            >
              Contact Team
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

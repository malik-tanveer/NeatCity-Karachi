import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Compass,
  Eye,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Workflow,
} from 'lucide-react';
import { PublicCtaBand, PublicLayout, PublicPageHero } from '../../components/PublicLayout';
import { WasteDetectionShowcase } from '../../components/WasteDetectionShowcase';

export function AboutPage() {
  return (
    <PublicLayout>
      <PublicPageHero
        eyebrow="Student-Developed Academic Project · Karachi, Pakistan"
        title="A clearer process for"
        highlight="civic waste management."
        description="NeatCity is a digital civic management platform developed to simplify waste reporting and improve coordination between citizens, administrative teams, and field staff."
      >
        <Link to="/how-it-works" className="nc-btn-primary">
          See How It Works <ArrowRight className="h-4 w-4" />
        </Link>
        <Link to="/hierarchy" className="nc-btn-outline">
          View Role Hierarchy
        </Link>
      </PublicPageHero>

      <section className="bg-slate-950 py-8 sm:py-10">
        <div className="nc-container h-[320px] overflow-hidden rounded-3xl border border-cyan-100/15 sm:h-[420px]">
          <WasteDetectionShowcase compact />
        </div>
      </section>

      <section className="py-14 sm:py-18">
        <div className="nc-container space-y-12">

          {/* Problem & Purpose */}
          <div className="grid gap-6 lg:grid-cols-2">
            <article className="nc-card p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                <Target className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-navy-900">Problem Statement</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Traditional waste complaint reporting and follow-up can lack centralized coordination, transparency, and effective monitoring. Reports, assignments, and completion evidence may be difficult to connect across citizens, administrators, and field teams.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                <li>Reports can lack consistent location and issue details.</li>
                <li>Follow-up and task ownership can be hard to track.</li>
                <li>Completion evidence may not be available in one place.</li>
              </ul>
            </article>

            <article className="nc-card p-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Compass className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-navy-900">Proposed Solution</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                NeatCity provides a centralized platform for reporting waste-related issues, identifying waste through existing AI/ML functionality, assigning field tasks, and monitoring complaint resolution. Role-based access and review steps support accountable coordination.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                <li>Improve waste complaint reporting and tracking.</li>
                <li>Support waste identification and district-level coordination.</li>
                <li>Streamline staff task assignment and follow-up.</li>
                <li>Maintain visual evidence and human verification of completed work.</li>
              </ul>
            </article>
          </div>

          {/* Vision & Mission */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="overflow-hidden rounded-2xl bg-navy-900 text-white shadow-elevated">
              <div className="relative grid h-44 place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_60%,rgba(16,185,129,.2),transparent_55%),linear-gradient(135deg,#0b1724,#123444)]">
                <div className="absolute inset-5 rounded-2xl border border-cyan-100/10" />
                <div className="absolute inset-x-10 top-1/2 h-px bg-cyan-100/10" />
                <div className="absolute inset-y-7 left-1/2 w-px bg-cyan-100/10" />
                <div className="relative grid h-16 w-16 place-items-center rounded-2xl border border-emerald-200/25 bg-emerald-200/10 text-emerald-200 shadow-lg"><Building2 className="h-8 w-8" /></div>
                <span className="absolute bottom-4 right-4 rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-[10px] font-semibold text-cyan-100">Karachi district network</span>
              </div>
              <div className="p-8">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400">Our Vision</span>
              <h3 className="mt-2 font-display text-2xl font-bold">
                A scalable civic platform supporting cleaner Karachi communities.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                We aim to grow NeatCity into a scalable platform that can support Karachi neighborhoods with clearer reporting, district coordination, and evidence-based follow-up as the project develops.
              </p>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/70">
              <div className="grid h-44 place-items-center bg-[radial-gradient(ellipse_at_50%_55%,rgba(16,185,129,.12),transparent_55%),linear-gradient(135deg,#ecfdf5,#f0fdfa)]">
                <div className="flex items-center gap-3 sm:gap-5">
                  {[
                    { icon: <Users className="h-5 w-5" />, label: 'Citizen' },
                    { icon: <Workflow className="h-5 w-5" />, label: 'Team' },
                    { icon: <ShieldCheck className="h-5 w-5" />, label: 'Verified' },
                  ].map((step, index) => (
                    <div key={step.label} className="flex items-center gap-2">
                      <div className="grid h-12 w-12 place-items-center rounded-xl border border-emerald-200 bg-white text-emerald-700 shadow-sm">{step.icon}</div>
                      <span className="hidden text-[10px] font-bold uppercase tracking-wide text-emerald-800 sm:block">{step.label}</span>
                      {index < 2 && <span aria-hidden="true" className="hidden h-px w-4 bg-emerald-300 sm:block" />}
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-8">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-800">Our Mission</span>
              <h3 className="mt-2 font-display text-2xl font-bold text-navy-900">
                Connect local reports with coordinated, verifiable action.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                Build a practical workflow that helps citizens report issues, helps district teams organize field tasks, and records completion evidence. Over time, this foundation can scale to support more neighborhoods and help reduce Karachi’s civic waste challenges.
              </p>
              </div>
            </div>
          </div>

          {/* Architectural Pillars */}
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">Project Objectives</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: <Target className="h-5 w-5" />, title: 'Improve reporting', text: 'Give citizens a structured way to submit waste issues and follow complaint status.' },
                { icon: <Compass className="h-5 w-5" />, title: 'Coordinate districts', text: 'Organize complaint review and field work around district responsibilities.' },
                { icon: <Workflow className="h-5 w-5" />, title: 'Manage field tasks', text: 'Support staff assignment, progress updates, and completion evidence.' },
                { icon: <ShieldCheck className="h-5 w-5" />, title: 'Support accountability', text: 'Use role-based access and authorized human review for completed work.' },
              ].map((item) => (
                <div key={item.title} className="nc-card p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-civic-700">
                    {item.icon}
                  </span>
                  <h3 className="mt-4 font-display text-base font-bold text-navy-900">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Future Scalability */}
          <div className="nc-card p-8">
            <div className="flex items-start gap-4">
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 sm:flex">
                <Layers className="h-6 w-6" />
              </span>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">Academic Project Scope</span>
                <h2 className="mt-1 font-display text-2xl font-bold text-navy-900">
                  An integrated system for learning and demonstration.
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                  The project brings together a public information site, role-based dashboards, a FastAPI backend, Firebase services, and an image analysis service. Future improvements can build on this foundation as the project develops.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicCtaBand />
    </PublicLayout>
  );
}

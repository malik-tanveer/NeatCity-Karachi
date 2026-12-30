import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Lock,
  MapPin,
  PersonStanding,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Workflow,
  LinkedinIcon,
  Linkedin,
} from "lucide-react";
import { PublicCtaBand, PublicLayout } from "../../components/PublicLayout";
import { DeveloperAvatar } from "../../components/DeveloperAvatar";
import { WasteDetectionShowcase } from "../../components/WasteDetectionShowcase";
import { KarachiDistrictMapSVG } from "../../components/ui";
import {
  DEVELOPERS,
  DISTRICT_DETAILS,
  type DistrictInfo,
} from "../../lib/domain";

const HIERARCHY_STEPS = [
  {
    step: "01",
    title: "Citizen",
    detail: "Submits photo, category & GPS location",
    tone: "bg-sky-50 text-civic-700 border-sky-200",
  },
  {
    step: "02",
    title: "Admin",
    detail: "City-wide triage, review & governance",
    tone: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    step: "03",
    title: "Team Leader",
    detail: "Coordinates assigned Karachi district",
    tone: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    step: "04",
    title: "Workers / Staff",
    detail: "Performs clean-up & uploads evidence",
    tone: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    step: "05",
    title: "Human Verification",
    detail: "Checks before/after photos or requests rework",
    tone: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    step: "06",
    title: "Resolved",
    detail: "Citizen notified with evidence & feedback",
    tone: "bg-emerald-600 text-white border-emerald-600",
  },
];

export function HomePage() {
  const [activeDistrict, setActiveDistrict] = useState<DistrictInfo>(
    DISTRICT_DETAILS[2],
  ); // Karachi East
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden border-b border-cyan-200/10 bg-[#07111f] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(14,116,144,0.28),transparent_52%),radial-gradient(ellipse_at_12%_80%,rgba(30,64,175,0.15),transparent_42%)]" />
        <div className="nc-container relative z-10 grid items-center gap-12 py-14 lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
          <div className="animate-fade-up">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200/20 bg-cyan-100/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-100">
                <MapPin className="h-3.5 w-3.5" /> Karachi, Pakistan
              </span>
              <span className="nc-eyebrow-civic">
                Student-Developed Civic Technology Project
              </span>
            </div>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[58px]">
              Smarter Waste Management.
              <br />
              <span className="bg-gradient-to-r from-cyan-200 via-sky-300 to-emerald-200 bg-clip-text text-transparent">
                Cleaner Communities.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              NeatCity is a student-developed smart waste management platform
              designed to improve civic reporting, waste identification,
              district coordination, and field operations through an integrated
              digital system.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/districts"
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-200/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:border-cyan-200/50 hover:bg-white/10"
              >
                Explore Karachi <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/app/citizen/complaints/new"
                className="nc-btn-primary px-6 py-3"
              >
                Report a Waste Issue <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Visitors can browse the public project pages without an account.
              Sign in is needed to report issues or open a role dashboard.
            </p>

            <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {[
                ["7", "Karachi districts"],
                ["9-Step", "Report-to-review workflow"],
                ["Human", "Final approval"],
              ].map(([value, label]) => (
                <div key={label}>
                  <div className="font-display text-xl font-extrabold text-cyan-100">
                    {value}
                  </div>
                  <div className="text-xs text-slate-400">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Waste Identification Visual */}
          <div className="relative">
            <div className="relative h-[400px] overflow-hidden rounded-3xl border border-cyan-200/20 bg-[#07111f] shadow-[0_30px_100px_rgba(8,47,73,.35)] sm:h-[500px] lg:h-[560px]">
              <WasteDetectionShowcase compact />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="nc-card flex items-center gap-3 p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-xs font-bold text-navy-900">
                    Before / After Evidence
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Required prior to human sign-off
                  </div>
                </div>
              </div>
              <div className="nc-card flex items-center gap-3 p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-civic-700">
                  <ScanSearch className="h-5 w-5" />
                </span>
                <div>
                  <div className="text-xs font-bold text-navy-900">
                    AI-Assisted Scanning
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Gemini adapter · Human-reviewed
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Problem & Solution */}
      <section className="py-16 sm:py-20">
        <div className="nc-container">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="nc-card p-8">
              <span className="nc-eyebrow-civic">The Urban Challenge</span>
              <h2 className="mt-4 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                Waste reports lose momentum without structured coordination.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Across a sprawling city like Karachi, informal messages and
                disconnected spreadsheets make it difficult to verify exact
                locations, avoid duplicate work, route tasks to the right
                district team, or prove that a clean-up actually occurred.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  Unclear ownership between citizen complaints and field
                  execution.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  No photographic proof before closing an issue as resolved.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  Residents have no reliable status trail after reporting a
                  problem.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-navy-900 p-8 text-white shadow-elevated">
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                <Workflow className="h-3.5 w-3.5" /> The NeatCity Model
              </span>
              <h2 className="mt-4 font-display text-2xl font-extrabold sm:text-3xl">
                One platform connecting reporting, district dispatch, and proof.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                NeatCity does not replace physical waste collection teams — it
                coordinates them. Every action is role-scoped,
                district-isolated, audit-logged, and backed by server-verified
                permissions.
              </p>
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  [
                    "Role Isolation",
                    "Separate dashboards for Admin, Team Leader, Staff & Citizen.",
                  ],
                  [
                    "District Scoping",
                    "Team Leaders manage only their assigned Karachi district.",
                  ],
                  [
                    "Invitation Security",
                    "Operational accounts require verified invitations — never self-assigned.",
                  ],
                  [
                    "Human Verification",
                    "Staff cannot approve their own clean-up tasks.",
                  ],
                ].map(([t, d]) => (
                  <div
                    key={t}
                    className="rounded-xl bg-navy-800/80 p-3.5 ring-1 ring-navy-700"
                  >
                    <div className="text-xs font-bold text-emerald-300">
                      {t}
                    </div>
                    <div className="mt-1 text-xs leading-relaxed text-slate-300">
                      {d}
                    </div>
                  </div>
                ))}
              </div>
              <Link
                to="/about"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Read the full NeatCity overview{" "}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Developer profile — third homepage section */}
      <section
        id="team"
        className="scroll-mt-24 border-y border-slate-200/80 bg-white py-16 sm:py-20"
      >
        <div className="nc-container">
          <div className="mb-8 max-w-2xl">
            <span className="nc-eyebrow-civic">Student Developer</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900">
              Meet the person building NeatCity.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              A student project shaped around practical civic technology,
              full-stack development, and AI-assisted waste identification.
            </p>
          </div>
          <div className="grid items-stretch gap-16 lg:grid-cols-2">
            {DEVELOPERS.map((dev) => (
              <article
                key={dev.name}
                className="nc-card flex h-full flex-col items-center p-12 text-center sm:flex-row sm:items-start sm:gap-6 sm:text-left"
              >
                <DeveloperAvatar
                  name={dev.name}
                  initials={dev.initials}
                  src={"avatar" in dev ? dev.avatar : undefined}
                  large
                />
                <div className="mt-5 sm:mt-1">
                  <h3 className="font-display text-2xl font-extrabold text-navy-900">
                    {dev.name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-emerald-700">
                    {dev.role}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {dev.bio}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
                    {dev.portfolio && (
                      <a
                        href={dev.portfolio}
                        target="_blank"
                        rel="noreferrer"
                        className="nc-btn-navy"
                      >
                        <PersonStanding className="h-4 w-4" /> Portfolio{" "}
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    )}
                    {dev.linkdin && (
                      <a
                        href={dev.linkdin}
                        target="_blank"
                        rel="noreferrer"
                        className="nc-btn-outline"
                      >
                        <Linkedin className="h-4 w-4" /> LinkedIn{" "}
                        <ArrowRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
            <div className="flex flex-col justify-center rounded-2xl bg-navy-900 p-7 text-white shadow-elevated sm:p-9">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                Project direction
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold">
                Start with Karachi. Build for scale.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                NeatCity brings reporting, AI-assisted identification, district
                coordination, and evidence-based follow-up into one
                student-developed platform. The long-term goal is to keep
                improving it so it can support more neighborhoods and help
                reduce civic waste challenges across Karachi.
              </p>
              <Link
                to="/about"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 hover:text-emerald-200"
              >
                Read the project vision <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Role Hierarchy Flow */}
      <section className="border-y border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="nc-container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="nc-eyebrow">Accountability Pipeline</span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900">
                Clear hierarchy from report to verified resolution.
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Separate complaint status and cleaning task status ensure every
                handoff stays transparent and auditable.
              </p>
            </div>
            <Link to="/hierarchy" className="nc-btn-outline shrink-0">
              Explore Role Hierarchy <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {HIERARCHY_STEPS.map((item) => (
              <div
                key={item.step}
                className={`flex flex-col rounded-2xl border p-4 shadow-sm transition hover:-translate-y-0.5 ${item.tone}`}
              >
                <span className="text-[11px] font-bold uppercase tracking-widest opacity-75">
                  Step {item.step}
                </span>
                <h3 className="mt-2 font-display text-base font-bold">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed opacity-90">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Karachi 7-District Map Preview */}
      <section className="py-16 sm:py-20">
        <div className="nc-container">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <KarachiDistrictMapSVG
              selected={activeDistrict.name}
              onSelect={setActiveDistrict}
            />
            <div>
              <span className="nc-eyebrow-civic">
                Karachi Service-Area Model
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900">
                Structured around all seven Karachi districts.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Click any district on the schematic map to inspect how NeatCity
                models localities and operational focus. No municipal staffing
                or coverage claims are fabricated.
              </p>

              <div className="nc-card mt-6 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      {activeDistrict.code}
                    </span>
                    <h3 className="font-display text-xl font-bold text-navy-900">
                      {activeDistrict.name}
                    </h3>
                  </div>
                  <Building2 className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  {activeDistrict.profile}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeDistrict.areas.map((a) => (
                    <span
                      key={a}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {a}
                    </span>
                  ))}
                </div>
                <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <strong className="text-slate-700">
                    Coordination focus:
                  </strong>{" "}
                  {activeDistrict.focus}
                </p>
              </div>

              <Link
                to="/districts"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                View all 7 district profiles <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities & AI Explanation */}
      <section className="border-y border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="nc-container">
          <div className="mx-auto max-w-2xl text-center">
            <span className="nc-eyebrow">Built With Transparency</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900">
              AI assistance where helpful. Human accountability everywhere.
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              NeatCity integrates a dedicated Gemini image-analysis adapter via
              FastAPI. Predictions suggest visible waste categories, confidence
              scores, and recycling classes — never automatic approvals.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: <Camera className="h-5 w-5" />,
                title: "Photo & GPS Reporting",
                badge: "Implemented",
                badgeClass: "bg-emerald-50 text-emerald-700",
                body: "Citizens upload JPEG/PNG/WebP images verified server-side via Pillow, paired with district, locality, and coordinates.",
              },
              {
                icon: <ScanSearch className="h-5 w-5" />,
                title: "Gemini Waste Identification",
                badge: "Adapter Built · Needs Key/Capacity",
                badgeClass: "bg-amber-50 text-amber-800",
                body: "Dedicated Node.js adapter classifies visible materials, recycling status, and disposal guidance for human review.",
              },
              {
                icon: <Lock className="h-5 w-5" />,
                title: "Role & District Security",
                badge: "Implemented",
                badgeClass: "bg-emerald-50 text-emerald-700",
                body: "FastAPI verifies Cloud ID tokens and enforces server-side RBAC, district isolation, and task ownership on every route.",
              },
              {
                icon: <ClipboardCheck className="h-5 w-5" />,
                title: "Evidence-Gated Resolution",
                badge: "Implemented",
                badgeClass: "bg-emerald-50 text-emerald-700",
                body: "Tasks cannot submit for verification without both before and after cleaning photos uploaded by the assigned worker.",
              },
              {
                icon: <Eye className="h-5 w-5" />,
                title: "Anonymized Public Map",
                badge: "Config Required (Maps Key)",
                badgeClass: "bg-sky-50 text-civic-700",
                body: "Public map endpoints round coordinates and strip reporter identities, contact details, and private photographs.",
              },
              {
                icon: <Sparkles className="h-5 w-5" />,
                title: "Future Scalability",
                badge: "Planned",
                badgeClass: "bg-slate-100 text-slate-700",
                body: "Multi-city district configuration, push notifications via FCM, automated hotspot clustering, and email delivery.",
              },
            ].map((card) => (
              <div key={card.title} className="nc-card flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    {card.icon}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${card.badgeClass}`}
                  >
                    {card.badge}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {card.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Detection Portfolio */}
      <section
        id="portfolio"
        className="scroll-mt-24 border-y border-slate-200/80 bg-slate-50 py-16 sm:py-20"
      >
        <div className="nc-container">
          <div className="mx-auto mb-9 max-w-2xl text-center">
            <span className="nc-eyebrow-civic">AI / ML Portfolio</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
              A clear view of NeatCity’s detection flow.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              A photo-free UI illustration of image analysis, material
              classification, and human review. It does not show a live model
              result.
            </p>
          </div>
          <WasteDetectionShowcase />
          <div className="mt-7 flex justify-center">
            <Link to="/features" className="nc-btn-outline">
              Explore platform features <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <PublicCtaBand />
    </PublicLayout>
  );
}

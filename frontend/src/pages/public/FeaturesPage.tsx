import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Camera,
  CheckSquare,
  Lock,
  MailPlus,
  MapPin,
  ScanSearch,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PublicCtaBand, PublicLayout, PublicPageHero } from '../../components/PublicLayout';
import { WasteDetectionShowcase } from '../../components/WasteDetectionShowcase';

type StateKind = 'Implemented' | 'Config Required' | 'Planned';

const FEATURES: {
  icon: React.ReactNode;
  title: string;
  state: StateKind;
  detail: string;
  category: string;
}[] = [
  {
    icon: <Camera className="h-5 w-5" />,
    title: 'Citizen Waste Reporting',
    state: 'Implemented',
    category: 'Core Workflow',
    detail: 'Submit structured complaints with title, waste category, district, locality, description, coordinates, and server-validated JPEG/PNG/WebP images.',
  },
  {
    icon: <Lock className="h-5 w-5" />,
    title: 'Secure Auth & Backend RBAC',
    state: 'Implemented',
    category: 'Security',
    detail: 'Every API route verifies Cloud ID tokens, email verification status, account status, role, district scope, and task ownership on the server.',
  },
  {
    icon: <MailPlus className="h-5 w-5" />,
    title: 'Secure Invitation System',
    state: 'Implemented',
    category: 'Security',
    detail: 'Citizens self-register; Admins invite Team Leaders/Staff and Team Leaders invite district Staff using SHA-256 hashed expiring tokens with audit logs.',
  },
  {
    icon: <CheckSquare className="h-5 w-5" />,
    title: 'Task Dispatch & Before/After Proof',
    state: 'Implemented',
    category: 'Operations',
    detail: 'Atomic Firestore transactions prevent double-claims. Tasks require both before- and after-cleaning photos before entering human verification.',
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: 'Human Verification & Escalation',
    state: 'Implemented',
    category: 'Accountability',
    detail: 'Reviewers verify completion or request rework. Team Leaders can escalate major issues to city Admins with recorded notes and notifications.',
  },
  {
    icon: <ScrollText className="h-5 w-5" />,
    title: 'Audit Logs & System Settings',
    state: 'Implemented',
    category: 'Governance',
    detail: 'Tracks complaint reviews, task transitions, invitations, suspensions, role updates, contact messages, and platform-wide configuration.',
  },
  {
    icon: <Bell className="h-5 w-5" />,
    title: 'In-App Notifications',
    state: 'Implemented',
    category: 'Engagement',
    detail: 'Users receive role-relevant Firestore notifications for new complaints, task assignments, rework notes, escalations, and resolved issues.',
  },
  {
    icon: <BarChart3 className="h-5 w-5" />,
    title: 'Role-Scoped Analytics Dashboards',
    state: 'Implemented',
    category: 'Intelligence',
    detail: 'Live Recharts visualizations powered by real API aggregations across complaint statuses, task queues, waste categories, and Karachi districts.',
  },
  {
    icon: <MapPin className="h-5 w-5" />,
    title: 'Google Maps & Places Picker',
    state: 'Config Required',
    category: 'Integrations',
    detail: 'Interactive report markers, location search, map-click pinning, and browser GPS selection activate when a restricted Google Maps API key is provided.',
  },
  {
    icon: <ScanSearch className="h-5 w-5" />,
    title: 'Gemini AI Waste Identification',
    state: 'Config Required',
    category: 'AI Assistance',
    detail: 'The existing Node.js image-analysis adapter can use Gemini to suggest visible waste categories and related guidance when configured. Results remain advisory and do not approve reports or verify work.',
  },
  {
    icon: <ScrollText className="h-5 w-5" />,
    title: 'Complaint Tracking',
    state: 'Implemented',
    category: 'Core Workflow',
    detail: 'Citizens can follow complaint status updates while authorized personnel review and progress reports through the existing workflow.',
  },
  {
    icon: <MapPin className="h-5 w-5" />,
    title: 'District Management',
    state: 'Implemented',
    category: 'Coordination',
    detail: 'Complaint review, team coordination, and staff work are organized by district, with access controlled by the user’s assigned role and scope.',
  },
  {
    icon: <CheckSquare className="h-5 w-5" />,
    title: 'Staff Task Assignment',
    state: 'Implemented',
    category: 'Operations',
    detail: 'Team Leaders can assign approved work to eligible staff and monitor task progress through the field workflow.',
  },
  {
    icon: <Camera className="h-5 w-5" />,
    title: 'Before-and-After Evidence',
    state: 'Implemented',
    category: 'Accountability',
    detail: 'Staff attach before-and-after photographs when submitting work for review, creating a visual record for authorized personnel.',
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: 'Complaint Verification',
    state: 'Implemented',
    category: 'Accountability',
    detail: 'Authorized Admins and Team Leaders review completion evidence and update the workflow after verification.',
  },
  {
    icon: <BarChart3 className="h-5 w-5" />,
    title: 'Administrative Monitoring',
    state: 'Implemented',
    category: 'Monitoring',
    detail: 'Role-based dashboards provide views of complaints, tasks, district operations, and available platform analytics.',
  },
];

const STATE_STYLES: Record<StateKind, string> = {
  Implemented: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  'Config Required': 'bg-amber-50 text-amber-800 ring-amber-200',
  Planned: 'bg-slate-100 text-slate-700 ring-slate-200',
};

export function FeaturesPage() {
  return (
    <PublicLayout>
      <PublicPageHero
        eyebrow="Platform Capabilities"
        title="Honest status for every"
        highlight="feature."
        description="Explore the reporting, coordination, task management, AI assistance, and verification features included in NeatCity. Some integrations require external service configuration."
      >
        <Link to="/register" className="nc-btn-primary">
          Try Citizen Portal <ArrowRight className="h-4 w-4" />
        </Link>
      </PublicPageHero>

      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="nc-container">
          <div className="mb-6 text-center">
            <h2 className="font-display text-2xl font-extrabold text-navy-900">AI-assisted material identification</h2>
            <p className="mt-1 text-sm text-slate-600">A visual preview of how image analysis results can be presented for human review.</p>
          </div>
          <WasteDetectionShowcase />
        </div>
      </section>

      <section className="py-14">
        <div className="nc-container space-y-10">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-800 ring-1 ring-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Implemented in codebase
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-bold text-amber-800 ring-1 ring-amber-200">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> Requires API key / external service
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-bold text-slate-700 ring-1 ring-slate-200">
              <span className="h-2 w-2 rounded-full bg-slate-400" /> Planned future enhancement
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, index) => (
              <motion.article
                key={f.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.24) }}
                whileHover={{ y: -6, boxShadow: '0 24px 50px rgba(15,23,42,.12)' }}
                className="nc-card flex flex-col p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <motion.span
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-200/20 bg-gradient-to-br from-navy-900 to-[#153246] text-cyan-200 shadow-[0_8px_18px_rgba(8,47,73,.2)]"
                    style={{ transformStyle: 'preserve-3d' }}
                    whileHover={{ rotateX: -12, rotateY: 14, z: 14, scale: 1.06 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                  >
                    {f.icon}
                  </motion.span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${STATE_STYLES[f.state]}`}>
                    {f.state}
                  </span>
                </div>
                <span className="mt-4 text-[10px] font-bold uppercase tracking-widest text-civic-700">
                  {f.category}
                </span>
                <h2 className="mt-1 font-display text-lg font-bold text-navy-900">{f.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.detail}</p>
              </motion.article>
            ))}
          </div>

          <div className="nc-card flex flex-col items-start gap-4 border-sky-200 bg-sky-50/60 p-7 sm:flex-row sm:items-center">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-civic-700 shadow-sm ring-1 ring-sky-200">
              <Sparkles className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-navy-900">Why AI Is Advisory — Never Authoritative</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                External AI models can experience high load, return low-confidence guesses, or misclassify obstructed waste.
                NeatCity displays exact model names, confidence percentages, and disclaimers — and requires authorized human
                reviewers for complaint approval and clean-up verification.
              </p>
            </div>
          </div>
        </div>
      </section>

      <PublicCtaBand />
    </PublicLayout>
  );
}

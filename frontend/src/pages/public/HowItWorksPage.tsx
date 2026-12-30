import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  ScanSearch,
  ShieldCheck,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { PublicCtaBand, PublicLayout, PublicPageHero } from '../../components/PublicLayout';

const STEPS = [
  {
    num: '01',
    title: 'Citizen Reports a Waste Issue',
    role: 'Citizen',
    icon: <Camera className="h-5 w-5" />,
    description:
      'A citizen submits a waste concern with a description, category, district, location, and supporting photograph.',
    note: 'The report is linked to the citizen account for status tracking.',
  },
  {
    num: '02',
    title: 'The Platform Records the Complaint',
    role: 'NeatCity Platform',
    icon: <MapPin className="h-5 w-5" />,
    description: 'The submitted details and image are processed by the application and added to the complaint workflow for the relevant district.',
    note: 'Complaint records and task records follow separate status workflows.',
  },
  {
    num: '03',
    title: 'AI-Assisted Waste Identification',
    role: 'AI / ML Assistance',
    icon: <ScanSearch className="h-5 w-5" />,
    description: 'Where the configured image-detection service is available, the existing Gemini integration can analyze a photograph and suggest visible waste categories and related guidance.',
    note: 'AI results are advisory and do not approve complaints or verify field work.',
  },
  {
    num: '04',
    title: 'Authorized Personnel Review the Complaint',
    role: 'Admin · Team Leader',
    icon: <ClipboardCheck className="h-5 w-5" />,
    description:
      'An authorized Admin or district Team Leader reviews the report details and chooses the appropriate next status, such as approval, a request for more information, rejection, or escalation.',
    note: 'District Team Leaders only review complaints inside their own assigned Karachi district.',
  },
  {
    num: '05',
    title: 'Cleaning Task Creation & Assignment',
    role: 'Admin · Team Leader',
    icon: <UserCheck className="h-5 w-5" />,
    description:
      'An approved complaint can be linked to a cleaning task. A Team Leader assigns the work to eligible district staff or makes it available for an eligible worker to claim.',
    note: 'Only active Staff accounts belonging to the same district can receive an assignment.',
  },
  {
    num: '06',
    title: 'Field Execution & Evidence Upload',
    role: 'Workers / Staff',
    icon: <Wrench className="h-5 w-5" />,
    description:
      'Assigned staff review the task and its location, carry out the work, update the task status, and record the outcome in the platform.',
    note: 'The API blocks submission for verification until both before-cleaning and after-cleaning images are attached.',
  },
  {
    num: '07',
    title: 'Staff Submit Completion Evidence',
    role: 'Staff',
    icon: <Camera className="h-5 w-5" />,
    description: 'Staff attach before-and-after photographs to document the work and submit the task for review.',
    note: 'Both before and after evidence are required for verification submission.',
  },
  {
    num: '08',
    title: 'Authorized Personnel Verify the Work',
    role: 'Admin · Team Leader',
    icon: <ShieldCheck className="h-5 w-5" />,
    description:
      'An authorized reviewer inspects the before/after photographic evidence side by side. They can either Verify the work or return it as Rework Required with an explanatory note. Staff cannot verify their own work.',
    note: 'AI never marks a task as verified or closes a citizen complaint.',
  },
  {
    num: '09',
    title: 'Resolution, Citizen Evidence & Feedback',
    role: 'Citizen',
    icon: <CheckCircle2 className="h-5 w-5" />,
    description:
      'After verification, the complaint status is updated and the citizen can follow the latest status and available completion evidence in their account.',
    note: 'All transitions remain permanently preserved inside the audit trail.',
  },
];

export function HowItWorksPage() {
  return (
    <PublicLayout>
      <PublicPageHero
        eyebrow="How NeatCity Works"
        title="From a citizen report to"
        highlight="verified field work."
        description="NeatCity connects complaint submission, optional AI-assisted identification, authorized review, staff assignment, evidence submission, and status tracking in one workflow."
      >
        <Link to="/app/citizen/complaints/new" className="nc-btn-primary">
          Start Reporting <ArrowRight className="h-4 w-4" />
        </Link>
        <Link to="/hierarchy" className="nc-btn-outline">
          Role Permissions
        </Link>
      </PublicPageHero>

      <section className="py-14">
        <div className="nc-container space-y-12">
          <div className="space-y-5">
            {[...STEPS].sort((a, b) => Number(a.num) - Number(b.num)).map((s) => (
              <article key={s.num} className="nc-card grid gap-5 p-6 sm:p-8 lg:grid-cols-[88px_1fr_280px] lg:items-center">
                <div className="flex items-center gap-3 lg:flex-col lg:items-start">
                  <span className="font-display text-3xl font-extrabold text-emerald-600">{s.num}</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-emerald-400">
                    {s.icon}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-civic-700">{s.role}</span>
                  <h2 className="mt-1 font-display text-xl font-bold text-navy-900">{s.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.description}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
                  <strong className="block font-bold text-navy-900">Key Safeguard</strong>
                  <span className="mt-1 block">{s.note}</span>
                </div>
              </article>
            ))}
          </div>

          {/* Separate Status Lifecycles */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="nc-card p-7">
              <div className="flex items-center gap-2 text-civic-700">
                <MapPin className="h-4 w-4" />
                <span className="text-[11px] font-bold uppercase tracking-widest">Complaint Statuses</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  ['Submitted', 'Initial citizen entry'],
                  ['Under Review', 'Reviewer assessing photo & location'],
                  ['More Info Required', 'Waiting on clarification'],
                  ['Escalated', 'Flagged by Team Leader to Admin'],
                  ['Approved', 'Ready for task dispatch'],
                  ['In Progress', 'Linked clean-up underway'],
                  ['Resolved', 'Task verified with evidence'],
                  ['Rejected / Closed', 'Formally concluded'],
                ].map(([label, desc]) => (
                  <div key={label} className="w-full rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 sm:w-[calc(50%-0.25rem)]">
                    <div className="text-xs font-bold text-navy-900">{label}</div>
                    <div className="text-[11px] text-slate-500">{desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="nc-card p-7">
              <div className="flex items-center gap-2 text-emerald-700">
                <ScanSearch className="h-4 w-4" />
                <span className="text-[11px] font-bold uppercase tracking-widest">Cleaning Task Statuses</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  ['Available', 'Open for district assignment'],
                  ['Assigned', 'Sent to a specific worker'],
                  ['Claimed', 'Worker accepted atomically'],
                  ['In Progress', 'On-site cleaning started'],
                  ['Verification Pending', 'Before/after photos submitted'],
                  ['Rework Required', 'Reviewer asked for follow-up'],
                  ['Verified', 'Approved by human reviewer'],
                  ['Closed', 'Archived in task history'],
                ].map(([label, desc]) => (
                  <div key={label} className="w-full rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 sm:w-[calc(50%-0.25rem)]">
                    <div className="text-xs font-bold text-navy-900">{label}</div>
                    <div className="text-[11px] text-slate-500">{desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicCtaBand />
    </PublicLayout>
  );
}

import { ArrowUpRight, Box, Camera, FileImage, Recycle, ScanSearch, ShieldCheck, Sparkles } from 'lucide-react';

const CATEGORIES = [
  { icon: <Recycle className="h-5 w-5" />, label: 'Material type', value: 'Plastic / mixed material', tone: 'text-cyan-700 bg-cyan-50' },
  { icon: <Box className="h-5 w-5" />, label: 'Visible items', value: 'Grouped for review', tone: 'text-emerald-700 bg-emerald-50' },
  { icon: <ShieldCheck className="h-5 w-5" />, label: 'Next step', value: 'Human review', tone: 'text-indigo-700 bg-indigo-50' },
];

export function WasteDetectionShowcase({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <div className="relative flex h-full min-h-[280px] flex-col justify-between overflow-hidden rounded-[inherit] bg-[radial-gradient(ellipse_at_48%_44%,rgba(34,211,238,.18),transparent_35%),linear-gradient(145deg,#07111f,#102c38_58%,#07111f)] p-5 text-white sm:p-7">
        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px)] [background-size:34px_34px]" />
        <div className="relative z-10 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-100/20 bg-slate-950/55 px-3 py-1.5 text-[11px] font-bold text-cyan-100 backdrop-blur">
            <ScanSearch className="h-4 w-4" /> AI-assisted detection
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-semibold text-slate-300">Illustration</span>
        </div>

        <div className="relative z-10 flex flex-1 items-center justify-center py-4">
          <div className="relative grid h-48 w-48 place-items-center sm:h-56 sm:w-56">
            <div className="absolute inset-1 rounded-full border border-cyan-200/20" />
            <div className="absolute inset-5 rounded-full border border-dashed border-cyan-200/25" />
            <div className="absolute inset-10 rounded-full bg-cyan-300/10 blur-2xl" />
            <div className="relative grid h-24 w-24 place-items-center rounded-[1.75rem] border border-cyan-100/25 bg-slate-950/60 text-cyan-100 shadow-[0_0_50px_rgba(34,211,238,.12)] backdrop-blur sm:h-28 sm:w-28">
              <FileImage className="h-10 w-10 sm:h-12 sm:w-12" strokeWidth={1.25} />
              <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full border border-cyan-100/25 bg-cyan-300 text-slate-950"><Sparkles className="h-3.5 w-3.5" /></span>
            </div>
            <span className="absolute left-2 top-12 h-5 w-5 rounded-tl-md border-l-2 border-t-2 border-cyan-200" />
            <span className="absolute right-2 top-12 h-5 w-5 rounded-tr-md border-r-2 border-t-2 border-cyan-200" />
            <span className="absolute bottom-12 left-2 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-cyan-200" />
            <span className="absolute bottom-12 right-2 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-cyan-200" />
            <span className="absolute left-1/2 top-1/2 h-px w-[78%] -translate-x-1/2 -translate-y-1/2 bg-cyan-200/50 shadow-[0_0_12px_rgba(103,232,249,.7)]" />
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-cyan-100/15 bg-slate-950/75 px-3 py-1 text-[10px] font-semibold tracking-wide text-cyan-100">Image ready for analysis</span>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/65 p-3.5 backdrop-blur sm:p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200"><Camera className="h-5 w-5" /></span>
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-white">NeatCity image analysis</div>
              <div className="mt-0.5 text-[10px] text-slate-400">Preview only · human review required</div>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-cyan-200" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-3">
        {CATEGORIES.map((item) => (
          <article key={item.label} className="nc-card p-5 transition duration-300 hover:-translate-y-1 hover:shadow-elevated">
            <div className="flex items-center gap-3">
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${item.tone}`}>{item.icon}</span>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{item.label}</div>
                <h3 className="mt-1 font-display text-base font-bold text-navy-900">{item.value}</h3>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">Illustrative interface preview. Actual AI output depends on service configuration and is always advisory.</p>
    </div>
  );
}

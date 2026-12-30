import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  MailPlus,
  MapPin,
  ScanSearch,
  ScrollText,
  ShieldCheck,
  UserRound,
  Users,
  Wrench,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiService, type ApiUser } from '../../lib/api';
import { GreetingBanner } from '../../components/GreetingBanner';
import { Avatar, EmptyState, LoadingState, MetricCard, PriorityBadge, StatusBadge } from '../../components/ui';
import {
  DISTRICT_DETAILS,
  formatDistrictLabel,
  formatDistrictShortLabel,
  formatRelativeTime,
} from '../../lib/domain';

export function AdminDashboard({ user, district }: { user: ApiUser; district: string }) {
  const [quickDistrict, setQuickDistrict] = useState<string>('All districts');
  const effectiveDistrict = district !== 'All districts' ? district : quickDistrict;
  const scopeDistrict = effectiveDistrict === 'All districts' ? undefined : effectiveDistrict;

  const analyticsQ = useQuery({
    queryKey: ['analytics', user.uid, scopeDistrict],
    queryFn: () => apiService.analytics(scopeDistrict),
  });
  const complaintsQ = useQuery({
    queryKey: ['complaints', user.uid, scopeDistrict, 'recent'],
    queryFn: () => apiService.complaints({ district: scopeDistrict, limit: 8 }),
  });
  const auditQ = useQuery({
    queryKey: ['audit', user.uid, scopeDistrict],
    queryFn: () => apiService.auditLogs(scopeDistrict, 6),
  });
  const invitesQ = useQuery({
    queryKey: ['invitations', user.uid, 'pending'],
    queryFn: () => apiService.invitations({ state: 'pending' }),
  });

  const stats = analyticsQ.data;
  const complaints = complaintsQ.data?.data || [];
  const audits = auditQ.data || [];
  const pendingInvites = invitesQ.data?.length || 0;
  const activeTaskCount =
    (stats?.tasks?.assigned || 0) +
    (stats?.tasks?.claimed || 0) +
    (stats?.tasks?.in_progress || 0);
  const escalatedCount = stats?.escalated_total ?? 0;

  const districtChartData = DISTRICT_DETAILS.map((d) => ({
    key: d.name,
    name: d.shortName,
    count: stats?.by_district?.[d.name] || 0,
  }));

  const statusChartData = [
    { name: 'Submitted', value: stats?.complaints?.submitted || 0, fill: '#0284c7' },
    { name: 'Review', value: stats?.complaints?.under_review || 0, fill: '#d97706' },
    { name: 'Approved', value: stats?.complaints?.approved || 0, fill: '#0d9488' },
    { name: 'In Progress', value: stats?.complaints?.in_progress || 0, fill: '#2563eb' },
    { name: 'Escalated', value: escalatedCount, fill: '#e11d48' },
    { name: 'Resolved', value: stats?.resolved_total || 0, fill: '#059669' },
  ];

  const escalatedComplaints = complaints.filter((c) => c.escalated || c.status === 'escalated');
  const resolutionRate =
    stats && stats.complaint_total > 0
      ? Math.round((stats.resolved_total / stats.complaint_total) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <GreetingBanner
        user={user}
        subtitle={
          scopeDistrict
            ? `Focused on ${formatDistrictLabel(scopeDistrict)} · Clear the district chip below to view all 7 Karachi zones.`
            : 'City-wide operations console · Live Firestore metrics across all 7 Karachi districts.'
        }
      />

      {/* Interactive District Quick-Filter Pills */}
      <div className="nc-card flex flex-wrap items-center gap-2 p-3.5">
        <span className="inline-flex items-center gap-1.5 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <MapPin className="h-3.5 w-3.5 text-emerald-600" /> Zone:
        </span>
        <button
          type="button"
          onClick={() => setQuickDistrict('All districts')}
          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
            effectiveDistrict === 'All districts'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All 7 Districts
        </button>
        {DISTRICT_DETAILS.map((d) => {
          const active = effectiveDistrict === d.name;
          return (
            <button
              key={d.name}
              type="button"
              onClick={() => setQuickDistrict(d.name)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-navy-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {d.shortName}
            </button>
          );
        })}
      </div>

      {/* Interactive KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          to="/app/admin/people"
          label="Registered Citizens"
          value={analyticsQ.isLoading ? '…' : stats?.registered_citizens ?? '—'}
          hint={scopeDistrict ? formatDistrictShortLabel(scopeDistrict) : 'Live account count'}
          icon={<Users className="h-5 w-5" />}
          tone="civic"
        />
        <MetricCard
          to="/app/admin/complaints"
          label="Total Complaints"
          value={analyticsQ.isLoading ? '…' : stats?.complaint_total ?? 0}
          hint={scopeDistrict ? formatDistrictShortLabel(scopeDistrict) : 'Click to inspect queue →'}
          icon={<ClipboardList className="h-5 w-5" />}
          tone="civic"
        />
        <MetricCard
          to="/app/admin/complaints"
          label="Escalated Cases"
          value={analyticsQ.isLoading ? '…' : escalatedCount}
          hint="Flagged by Team Leaders"
          icon={<AlertTriangle className="h-5 w-5" />}
          tone="rose"
        />
        <MetricCard
          to="/app/admin/tasks"
          label="Active Tasks"
          value={analyticsQ.isLoading ? '…' : activeTaskCount}
          hint={`${stats?.tasks?.verification_pending || 0} awaiting verification`}
          icon={<Wrench className="h-5 w-5" />}
          tone="amber"
        />
        <MetricCard
          to="/app/admin/analytics"
          label="Resolved & Verified"
          value={analyticsQ.isLoading ? '…' : stats?.resolved_total ?? 0}
          hint={`${resolutionRate}% rate · ${pendingInvites} pending invite(s)`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="emerald"
        />
      </div>

      {/* Quick Action Bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/app/admin/complaints/new" className="nc-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-emerald-400">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <FilePlus2 className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold text-navy-900">Create Complaint</div>
            <div className="text-[11px] text-slate-500">Log a new city issue</div>
          </div>
        </Link>
        <Link to="/app/admin/people" className="nc-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-emerald-400">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-civic-700">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold text-navy-900">Users &amp; Profiles</div>
            <div className="text-[11px] text-slate-500">View email, role &amp; zone</div>
          </div>
        </Link>
        <Link to="/app/admin/invitations" className="nc-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-emerald-400">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <MailPlus className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold text-navy-900">Invite Team / Staff</div>
            <div className="text-[11px] text-slate-500">{pendingInvites} pending link(s)</div>
          </div>
        </Link>
        <Link to="/app/admin/detection" className="nc-card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-emerald-400">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <ScanSearch className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold text-navy-900">AI Waste Scanner</div>
            <div className="text-[11px] text-slate-500">Instant Gemini check</div>
          </div>
        </Link>
      </div>

      {/* Escalation Alert Banner */}
      {escalatedCount > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <div className="text-sm font-bold text-rose-900">
                {escalatedCount} escalated complaint{escalatedCount > 1 ? 's' : ''} require admin attention
              </div>
              {escalatedComplaints[0] && (
                <div className="text-xs text-rose-700">
                  {escalatedComplaints[0].title} · {formatDistrictLabel(escalatedComplaints[0].district)}
                </div>
              )}
            </div>
          </div>
          <Link
            to={escalatedComplaints[0] ? `/app/admin/complaints/${escalatedComplaints[0].id}` : '/app/admin/complaints'}
            className="nc-btn-navy shrink-0 py-2 text-xs"
          >
            Inspect Escalation <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Interactive Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="nc-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">Complaints by District</h2>
              <p className="text-xs text-slate-500">Click any bar to filter by district</p>
            </div>
            <Link to="/app/admin/analytics" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline">
              <BarChart3 className="h-3.5 w-3.5" /> Analytics →
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={districtChartData}
                margin={{ top: 8, right: 8, left: -20, bottom: 10 }}
              >
                <CartesianGrid vertical={false} stroke="#cbd5e1" strokeDasharray="3 3" opacity={0.35} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={40}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar
                  dataKey="count"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={36}
                  className="cursor-pointer"
                  onClick={(data) => {
                    const key = (data as { key?: string })?.key;
                    if (key) setQuickDistrict((prev) => (prev === key ? 'All districts' : key));
                  }}
                >
                  {districtChartData.map((entry) => (
                    <Cell
                      key={entry.key}
                      fill={effectiveDistrict === entry.key ? '#0284c7' : '#059669'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="nc-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">Complaint Lifecycle Distribution</h2>
              <p className="text-xs text-slate-500">Live counts by workflow stage</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              {resolutionRate}% Resolved
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#cbd5e1" strokeDasharray="3 3" opacity={0.35} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={36}>
                  {statusChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Recent Complaints + Audit Log */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section className="nc-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">Recent City Complaints</h2>
              <p className="text-xs text-slate-500">Latest submissions with reporter attribution</p>
            </div>
            <Link to="/app/admin/complaints" className="text-xs font-semibold text-emerald-700 hover:underline">
              View all →
            </Link>
          </div>
          {complaintsQ.isLoading ? (
            <LoadingState label="Loading complaints…" />
          ) : complaints.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<ClipboardList className="h-5 w-5" />}
                title="No complaints recorded yet"
                description="Citizen submissions will appear here automatically once submitted via the platform."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {complaints.slice(0, 6).map((c) => (
                <Link
                  key={c.id}
                  to={`/app/admin/complaints/${c.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 transition hover:bg-slate-50/70"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={c.reporter_name || c.reporter_email || 'Citizen'} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-navy-900">{c.title}</div>
                      <div className="truncate text-xs text-slate-500">
                        By <span className="font-medium text-slate-700">{c.reporter_name || c.reporter_email || 'Citizen'}</span> · {formatDistrictShortLabel(c.district)} · {c.area} · {formatRelativeTime(c.created_at)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <PriorityBadge value={c.priority} />
                    <StatusBadge value={c.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="nc-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ScrollText className="h-4 w-4 text-emerald-600" />
              <h2 className="font-display text-base font-bold text-navy-900">Recent Audit Log</h2>
            </div>
            <Link to="/app/admin/audit" className="text-xs font-semibold text-civic-700 hover:underline">
              All logs
            </Link>
          </div>
          {auditQ.isLoading ? (
            <LoadingState label="Loading logs…" />
          ) : audits.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">No audit events recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {audits.map((log) => (
                <li key={log.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                  <div className="font-semibold text-navy-900">{log.action.replace(/\./g, ' · ')}</div>
                  <div className="mt-0.5 text-slate-500">
                    {log.actor_name || log.actor_role} · {formatRelativeTime(log.created_at)}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
            <Link to="/app/admin/settings" className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-200">
              <UserRound className="h-3.5 w-3.5" /> My Profile
            </Link>
            <Link to="/app/admin/system" className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-200">
              <ShieldCheck className="h-3.5 w-3.5" /> Settings
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

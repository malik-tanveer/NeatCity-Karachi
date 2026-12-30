import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiService, type ApiUser } from '../../lib/api';
import { GreetingBanner } from '../../components/GreetingBanner';
import { EmptyState, LoadingState, MetricCard, StatusBadge } from '../../components/ui';
import { formatDistrictLabel, formatRelativeTime } from '../../lib/domain';

export function TeamLeaderDashboard({ user }: { user: ApiUser }) {
  const district = user.district || '';

  const analyticsQ = useQuery({
    queryKey: ['analytics', user.uid, district],
    queryFn: () => apiService.analytics(district),
    enabled: Boolean(district),
  });
  const complaintsQ = useQuery({
    queryKey: ['complaints', user.uid, district, 'tl-dash'],
    queryFn: () => apiService.complaints({ district, limit: 10 }),
    enabled: Boolean(district),
  });
  const tasksQ = useQuery({
    queryKey: ['tasks', user.uid, district, 'tl-dash'],
    queryFn: () => apiService.tasks({ district, limit: 10 }),
    enabled: Boolean(district),
  });
  const staffQ = useQuery({
    queryKey: ['district-staff', district],
    queryFn: () => apiService.districtStaff(district),
    enabled: Boolean(district),
  });

  const stats = analyticsQ.data;
  const complaints = complaintsQ.data?.data || [];
  const tasks = tasksQ.data?.data || [];
  const staff = staffQ.data || [];
  const needsVerificationCount = stats?.tasks?.verification_pending || 0;
  const pendingReviewCount =
    (stats?.complaints?.submitted || 0) + (stats?.complaints?.under_review || 0);
  const categoryData = Object.entries(stats?.by_category || {}).map(([name, count]) => ({ name, count }));

  return (
    <div className="space-y-6">
      <GreetingBanner
        user={user}
        subtitle={`Managing ${formatDistrictLabel(district)} · Review reports, assign field teams, and verify clean-up evidence.`}
      />

      {/* Exact District KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          to="/app/team-leader/complaints"
          label="Pending Review"
          value={analyticsQ.isLoading ? '…' : pendingReviewCount}
          hint="Complaints awaiting triage"
          icon={<ClipboardList className="h-5 w-5" />}
          tone="civic"
        />
        <MetricCard
          to="/app/team-leader/tasks"
          label="Needs Verification"
          value={analyticsQ.isLoading ? '…' : needsVerificationCount}
          hint="Evidence ready to inspect"
          icon={<ShieldCheck className="h-5 w-5" />}
          tone="amber"
        />
        <MetricCard
          to="/app/team-leader/people"
          label="District Staff"
          value={staffQ.isLoading ? '…' : staff.length}
          hint={`Active workers in ${formatDistrictLabel(district)}`}
          icon={<Users className="h-5 w-5" />}
          tone="navy"
        />
        <MetricCard
          to="/app/team-leader/analytics"
          label="District Resolved"
          value={analyticsQ.isLoading ? '…' : stats?.resolved_total || 0}
          hint="Human-verified completions"
          icon={<CheckCircle2 className="h-5 w-5" />}
          tone="emerald"
        />
      </div>

      {/* Verification Attention Banner */}
      {needsVerificationCount > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <div className="text-sm font-bold text-amber-950">
                {needsVerificationCount} cleaning task{needsVerificationCount > 1 ? 's' : ''} awaiting your verification
              </div>
              <div className="text-xs text-amber-800">
                Inspect before &amp; after photographs before marking any issue as resolved.
              </div>
            </div>
          </div>
          <Link to="/app/team-leader/tasks" className="nc-btn-navy shrink-0 py-2 text-xs">
            Review Evidence
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        {/* District Review Queue */}
        <section className="nc-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">District Complaints Queue</h2>
              <p className="text-xs text-slate-500">Scoped strictly to {formatDistrictLabel(district)}</p>
            </div>
            <Link to="/app/team-leader/complaints" className="text-xs font-semibold text-emerald-700 hover:underline">
              View all →
            </Link>
          </div>
          {complaintsQ.isLoading ? (
            <LoadingState label="Loading district complaints…" />
          ) : complaints.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<ClipboardList className="h-5 w-5" />}
                title="No complaints in this district yet"
                description={`New citizen reports submitted inside ${formatDistrictLabel(district)} will appear here.`}
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {complaints.slice(0, 6).map((c) => (
                <Link
                  key={c.id}
                  to={`/app/team-leader/complaints/${c.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 transition hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-navy-900">{c.title}</div>
                    <div className="text-xs text-slate-500">
                      {c.reporter_name ? `By ${c.reporter_name} · ` : ''}{c.area} · {c.category} · {formatRelativeTime(c.created_at)}
                    </div>
                  </div>
                  <StatusBadge value={c.status} />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Active Workers Roster */}
        <section className="nc-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">Field Workers</h2>
              <p className="text-xs text-slate-500">Active staff ({tasks.length} recent task(s))</p>
            </div>
            <Link to="/app/team-leader/people" className="text-xs font-semibold text-civic-700 hover:underline">
              Manage
            </Link>
          </div>
          {staffQ.isLoading ? (
            <LoadingState label="Loading roster…" />
          ) : staff.length === 0 ? (
            <EmptyState
              icon={<Wrench className="h-5 w-5" />}
              title="No active staff yet"
              description="Invite eligible workers for your district to dispatch cleaning tasks."
              action={
                <Link to="/app/team-leader/invitations" className="nc-btn-primary py-2 text-xs">
                  Invite Staff Member
                </Link>
              }
            />
          ) : (
            <ul className="space-y-2.5">
              {staff.slice(0, 6).map((s) => (
                <li key={s.uid} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                  <div>
                    <div className="font-semibold text-navy-900">{s.name || s.email}</div>
                    <div className="text-slate-500">{s.area || formatDistrictLabel(district)}</div>
                  </div>
                  <StatusBadge value={s.status || 'active'} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Category Breakdown */}
      <section className="nc-card p-6">
        <h2 className="font-display text-base font-bold text-navy-900">Waste Categories in {formatDistrictLabel(district)}</h2>
        <p className="text-xs text-slate-500">Distribution of reported categories inside your assigned area</p>
        {categoryData.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-500">Category chart will populate as district reports arrive.</p>
        ) : (
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#cbd5e1" strokeDasharray="3 3" opacity={0.35} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="count" fill="#0284c7" radius={[8, 8, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}

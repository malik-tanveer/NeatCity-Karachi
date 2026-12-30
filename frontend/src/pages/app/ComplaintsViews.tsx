import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FilePlus2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ScanSearch,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  UserRound,
} from 'lucide-react';
import { apiService, type ApiComplaint, type ApiUser, type WasteAnalysis } from '../../lib/api';
import { GoogleMapsPanel, GpsLocateButton, PlacesSearchInput } from '../../components/GoogleMapsPanel';
import { CameraCapture } from '../../components/CameraCapture';
import {
  Avatar,
  EmptyState,
  ErrorBanner,
  EvidenceImage,
  LoadingState,
  Modal,
  PageHeader,
  PriorityBadge,
  StatusBadge,
  SuccessBanner,
} from '../../components/ui';
import {
  DISTRICT_DETAILS,
  KARACHI_DISTRICTS,
  ROLE_TO_DISPLAY,
  ROLE_TO_SLUG,
  WASTE_CATEGORIES,
  extractApiError,
  formatDateTime,
  formatDistrictLabel,
  formatRelativeTime,
  validateImageUpload,
} from '../../lib/domain';
import { dateStamp, downloadCsv, downloadJson } from '../../lib/exportReports';

const ALLOWED_STATUS_TRANSITIONS: Record<string, string[]> = {
  submitted: ['under_review', 'approved', 'more_information_required', 'rejected'],
  more_information_required: ['under_review', 'approved', 'submitted', 'rejected'],
  under_review: ['approved', 'more_information_required', 'rejected'],
  escalated: ['under_review', 'approved', 'rejected', 'closed'],
  approved: ['in_progress', 'closed'],
  in_progress: ['resolved', 'closed'],
  resolved: ['closed'],
};

export function ComplaintsListPage({
  user,
  selectedDistrict,
  onNotify,
}: {
  user: ApiUser;
  selectedDistrict: string;
  onNotify?: (msg: string) => void;
}) {
  const base = `/app/${ROLE_TO_SLUG[user.role]}`;
  const qc = useQueryClient();
  const isReviewer = user.role === 'admin' || user.role === 'team_leader';
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [statusTarget, setStatusTarget] = useState<ApiComplaint | null>(null);
  const [nextStatus, setNextStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [statusBusy, setStatusBusy] = useState(false);
  const [statusErr, setStatusErr] = useState('');

  const scopeDistrict =
    user.role === 'admin'
      ? selectedDistrict === 'All districts'
        ? undefined
        : selectedDistrict
      : user.role === 'team_leader'
        ? user.district || undefined
        : undefined;

  const query = useQuery({
    queryKey: ['complaints', user.uid, scopeDistrict, statusFilter],
    queryFn: () =>
      apiService.complaints({
        district: scopeDistrict,
        status: statusFilter || undefined,
        limit: 50,
      }),
  });

  const rows = (query.data?.data || []).filter((c) =>
    `${c.id} ${c.title} ${c.area} ${c.category} ${c.district} ${formatDistrictLabel(c.district)} ${c.reporter_name || ''} ${c.reporter_email || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openStatusModal = (c: ApiComplaint) => {
    const allowed = ALLOWED_STATUS_TRANSITIONS[c.status] || [];
    setStatusTarget(c);
    setNextStatus(allowed[0] || '');
    setStatusNote('');
    setStatusErr('');
  };

  const submitQuickStatus = async () => {
    if (!statusTarget || !nextStatus) return;
    setStatusBusy(true);
    setStatusErr('');
    try {
      await apiService.reviewComplaint(statusTarget.id, nextStatus, statusNote.trim());
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['complaints'] }),
        qc.invalidateQueries({ queryKey: ['complaint', statusTarget.id] }),
        qc.invalidateQueries({ queryKey: ['analytics'] }),
        qc.invalidateQueries({ queryKey: ['audit'] }),
      ]);
      onNotify?.(`Status updated to ${nextStatus.replace(/_/g, ' ')}.`);
      setStatusTarget(null);
    } catch (e) {
      setStatusErr(extractApiError(e));
    } finally {
      setStatusBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={user.role === 'citizen' ? 'My Reports' : 'Complaint Management'}
        title={user.role === 'citizen' ? 'My Complaints' : 'Complaints Queue'}
        description={
          user.role === 'citizen'
            ? 'Track every waste report submitted from your account and inspect resolution proof.'
            : user.role === 'team_leader'
              ? `Complaints inside your assigned district (${formatDistrictLabel(user.district)}).`
              : 'Review incoming waste complaints across Karachi, inspect submitter details, and update statuses.'
        }
        action={
          <div className="flex flex-wrap items-center gap-2">
            {isReviewer && rows.length > 0 && (
              <>
                <button
                  type="button"
                  className="nc-btn-outline px-3 py-2 text-xs"
                  onClick={() =>
                    downloadCsv(
                      `neatcity-complaints-${dateStamp()}.csv`,
                      ['ID', 'Title', 'Category', 'Priority', 'Status', 'District', 'Town/Area', 'Reporter Name', 'Reporter Email', 'Reporter Phone', 'Created At'],
                      rows.map((c) => [
                        c.id,
                        c.title,
                        c.category,
                        c.priority,
                        c.status,
                        formatDistrictLabel(c.district),
                        c.area,
                        c.reporter_name || '',
                        c.reporter_email || '',
                        c.reporter_phone || '',
                        c.created_at || '',
                      ])
                    )
                  }
                >
                  <Download className="h-3.5 w-3.5" /> CSV
                </button>
                <button
                  type="button"
                  className="nc-btn-outline px-3 py-2 text-xs"
                  onClick={() => downloadJson(`neatcity-complaints-${dateStamp()}.json`, rows)}
                >
                  <Download className="h-3.5 w-3.5" /> JSON
                </button>
              </>
            )}
            {(user.role === 'citizen' || user.role === 'admin') && (
              <Link to={`${base}/complaints/new`} className="nc-btn-primary">
                <FilePlus2 className="h-4 w-4" /> {user.role === 'admin' ? 'Create Complaint' : 'New Complaint'}
              </Link>
            )}
          </div>
        }
      />

      <div className="nc-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="nc-input pl-9"
              placeholder="Search title, reporter, email, area…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="nc-input sm:w-52"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {[
              'submitted',
              'under_review',
              'more_information_required',
              'escalated',
              'approved',
              'in_progress',
              'resolved',
              'rejected',
              'closed',
            ].map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
              </option>
            ))}
          </select>
        </div>

        {query.isLoading ? (
          <LoadingState label="Loading complaints…" />
        ) : query.isError ? (
          <div className="p-6">
            <ErrorBanner message={extractApiError(query.error)} />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ClipboardList className="h-5 w-5" />}
              title="No matching complaints"
              description="Adjust your filters or check back when new complaints are submitted."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Complaint</th>
                  {isReviewer && <th className="px-4 py-3">Submitted By</th>}
                  <th className="px-4 py-3">District / Town</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((c) => {
                  const canUpdate = isReviewer && (ALLOWED_STATUS_TRANSITIONS[c.status]?.length || 0) > 0;
                  return (
                    <tr key={c.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-3.5">
                        <Link to={`${base}/complaints/${c.id}`} className="font-semibold text-navy-900 hover:text-emerald-700">
                          {c.title}
                        </Link>
                        <div className="text-xs text-slate-500">{c.category}</div>
                      </td>
                      {isReviewer && (
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <Avatar name={c.reporter_name || c.reporter_email || 'Citizen'} size="sm" />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-navy-900">
                                {c.reporter_name || 'Citizen'}
                              </div>
                              <div className="truncate text-[11px] text-slate-500">
                                {c.reporter_email || '—'}
                              </div>
                            </div>
                          </div>
                        </td>
                      )}
                      <td className="px-4 py-3.5">
                        <div className="text-xs font-medium text-slate-800">{formatDistrictLabel(c.district)}</div>
                        <div className="text-xs text-slate-500">{c.area}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityBadge value={c.priority} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge value={c.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{formatRelativeTime(c.created_at)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`${base}/complaints/${c.id}`}
                            className="nc-btn-outline px-2.5 py-1.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </Link>
                          {canUpdate && (
                            <button
                              type="button"
                              onClick={() => openStatusModal(c)}
                              className="nc-btn-primary px-2.5 py-1.5 text-xs"
                            >
                              <RefreshCw className="h-3.5 w-3.5" /> Status
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Status Update Modal */}
      <Modal
        open={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        eyebrow={statusTarget ? formatDistrictLabel(statusTarget.district) : undefined}
        title="Update Complaint Status"
      >
        {statusTarget && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-3 text-xs">
              <div className="font-bold text-navy-900">{statusTarget.title}</div>
              <div className="mt-1 text-slate-500">
                Current: <StatusBadge value={statusTarget.status} />
              </div>
            </div>
            {statusErr && <ErrorBanner message={statusErr} />}
            <div>
              <label className="nc-label">New Status</label>
              <select className="nc-input" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                {(ALLOWED_STATUS_TRANSITIONS[statusTarget.status] || []).map((st) => (
                  <option key={st} value={st}>
                    {st.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="nc-label">Note (optional)</label>
              <textarea
                className="nc-input"
                rows={3}
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Reason or update for the citizen and team…"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="nc-btn-outline" onClick={() => setStatusTarget(null)}>Cancel</button>
              <button type="button" disabled={statusBusy || !nextStatus} className="nc-btn-primary" onClick={submitQuickStatus}>
                {statusBusy ? 'Updating…' : 'Save Status'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function mapAiCategoryToForm(analysis: WasteAnalysis): string {
  const categories = analysis.items.map((item) => item.category.toLowerCase());
  const first = categories[0] || '';
  if (categories.includes('mixed_waste') || new Set(categories).size >= 3) return 'Mixed waste';
  if (first === 'plastic') return 'Plastic waste';
  if (first === 'organic') return 'Organic waste';
  if (first === 'electronic') return 'Electronic waste';
  if (first === 'cardboard' || first === 'paper' || first === 'glass' || first === 'metal' || first === 'textile' || /synthetic|fiber|fabric/.test(first)) {
    return 'Household waste';
  }
  return 'Mixed waste';
}

function inferAiPriority(analysis: WasteAnalysis): 'low' | 'medium' | 'high' {
  const text = `${analysis.summary} ${analysis.items.map((i) => `${i.waste_name} ${i.category} ${i.condition}`).join(' ')}`.toLowerCase();
  if (
    analysis.items.length >= 3 ||
    /hazard|electronic|overflow|dump|debris|medical|broken glass|sewage|block|heap|large pile|pile/.test(text)
  ) {
    return 'high';
  }
  if (analysis.items.length >= 2 || /mixed|organic|garbage bag|rotten|dirty|used/.test(text)) {
    return 'medium';
  }
  return 'low';
}

function buildAiTitle(analysis: WasteAnalysis): string {
  const primary = analysis.items[0]?.waste_name?.trim();
  const suffix = analysis.items.length > 1 ? ` & ${analysis.items.length - 1} more item(s)` : '';
  const raw = primary ? `${primary}${suffix} detected` : analysis.summary.slice(0, 80);
  return raw.slice(0, 140);
}

function buildAiDescription(analysis: WasteAnalysis): string {
  const summary = analysis.summary.trim().replace(/\s+/g, ' ');
  const itemNames = analysis.items.map((item) => item.waste_name.trim()).filter(Boolean);
  if (!summary) return itemNames.length ? `Waste detected: ${itemNames.join(', ')}.` : 'Waste detected in the uploaded photo.';
  return summary.slice(0, 280);
}

export function ComplaintFormPage({ user, onNotify }: { user: ApiUser; onNotify: (msg: string) => void }) {
  const navigate = useNavigate();
  const routeLoc = useLocation();
  const navState = (routeLoc.state || {}) as { scannedFile?: File; scannedResult?: WasteAnalysis };
  const qc = useQueryClient();
  const base = `/app/${ROLE_TO_SLUG[user.role]}`;
  const isAdmin = user.role === 'admin';
  const photoRequired = user.role === 'citizen';

  const [title, setTitle] = useState(navState.scannedResult?.image_status === 'waste_detected' ? buildAiTitle(navState.scannedResult) : '');
  const [category, setCategory] = useState<string>(
    navState.scannedResult?.image_status === 'waste_detected' ? mapAiCategoryToForm(navState.scannedResult) : WASTE_CATEGORIES[0]
  );
  const [district, setDistrict] = useState<string>(user.district || 'Karachi East');
  const [area, setArea] = useState(user.area || '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(
    navState.scannedResult?.image_status === 'waste_detected' ? inferAiPriority(navState.scannedResult) : 'medium'
  );
  const [description, setDescription] = useState(
    navState.scannedResult?.image_status === 'waste_detected' ? buildAiDescription(navState.scannedResult) : ''
  );
  const [location, setLocation] = useState<{ lat: number; lng: number }>({ lat: 24.901, lng: 67.074 });
  const [file, setFile] = useState<File | null>(navState.scannedFile || null);
  const [preview, setPreview] = useState('');
  const [aiResult, setAiResult] = useState<WasteAnalysis | null>(navState.scannedResult || null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fallback manual report form state (shown when AI is offline/unreachable)
  const [fbTitle, setFbTitle] = useState('');
  const [fbLocation, setFbLocation] = useState(user.area ? `${user.area}, ${formatDistrictLabel(user.district)}` : '');
  const [fbDesc, setFbDesc] = useState('');
  const [fbBusy, setFbBusy] = useState(false);
  const [fbSent, setFbSent] = useState(false);
  const [fbErr, setFbErr] = useState('');

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (user.role !== 'citizen' && user.role !== 'admin') {
    return (
      <ErrorBanner message="Only Citizen or Admin accounts can submit waste complaints." />
    );
  }

  const applyAiAutoFill = (res: WasteAnalysis) => {
    if (res.image_status === 'waste_detected') {
      setTitle(buildAiTitle(res));
      setCategory(mapAiCategoryToForm(res));
      setPriority(inferAiPriority(res));
      setDescription(buildAiDescription(res));
    }
  };

  const runAiCheck = async (targetFile?: File) => {
    const chosen = targetFile || file;
    if (!chosen) return;
    setAiBusy(true);
    setAiError('');
    setAiResult(null);
    setFbSent(false);
    try {
      const res = await apiService.analyzeWasteImage(chosen);
      setAiResult(res);
      applyAiAutoFill(res);
    } catch (err) {
      setAiError(extractApiError(err));
    } finally {
      setAiBusy(false);
    }
  };

  const selectComplaintPhoto = (next: File | null) => {
    setError('');
    setAiError('');
    setAiResult(null);
    if (!next) {
      setFile(null);
      return;
    }
    const validationError = validateImageUpload(next);
    if (validationError) {
      setFile(null);
      setError(validationError);
      return;
    }
    setFile(next);
    void runAiCheck(next);
  };

  const wasteConfirmed = aiResult?.image_status === 'waste_detected';
  const noWasteDetected = aiResult?.image_status === 'no_waste_detected';
  const canSubmitCitizen = !photoRequired || wasteConfirmed;

  const handleFallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbErr('');
    if (fbTitle.trim().length < 3) return setFbErr('Enter a short title (at least 3 characters).');
    if (fbLocation.trim().length < 3) return setFbErr('Enter the location / town / landmark.');
    if (fbDesc.trim().length < 10) return setFbErr('Describe the issue (at least 10 characters).');
    setFbBusy(true);
    try {
      await apiService.submitSupport({
        subject: `[Manual Report] ${fbTitle.trim()}`.slice(0, 180),
        category: 'complaint',
        message: `Location: ${fbLocation.trim()}\nDistrict: ${formatDistrictLabel(district)}\n\nDescription:\n${fbDesc.trim()}`,
      });
      setFbSent(true);
      setFbTitle('');
      setFbDesc('');
      onNotify('Manual report sent directly to Admin!');
    } catch (err) {
      setFbErr(extractApiError(err));
    } finally {
      setFbBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (photoRequired && !file) return setError('Upload a clear photograph of the waste issue first.');
    if (photoRequired && !wasteConfirmed) {
      return setError(
        noWasteDetected
          ? 'AI detected no recognizable waste in this photo. Please upload a valid waste photo.'
          : 'Wait for AI waste detection to confirm waste before submitting.'
      );
    }
    if (title.trim().length < 5) return setError('Title must be at least 5 characters.');
    if (description.trim().length < 10) return setError('Description must be at least 10 characters.');
    if (area.trim().length < 2) return setError('Select your town or enter a landmark.');

    setSubmitting(true);
    try {
      let imagePath: string | null = null;
      if (file) {
        const uploaded = await apiService.uploadImage(file, 'complaint', district);
        imagePath = uploaded.id;
      }
      const res = await apiService.createComplaint({
        title: title.trim(),
        description: description.trim(),
        category,
        district,
        area: area.trim(),
        latitude: location.lat,
        longitude: location.lng,
        image_path: imagePath,
        priority,
      });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['complaints'] }),
        qc.invalidateQueries({ queryKey: ['analytics'] }),
        qc.invalidateQueries({ queryKey: ['audit'] }),
      ]);
      onNotify(isAdmin ? 'Complaint created successfully.' : 'Complaint submitted successfully for review.');
      navigate(`${base}/complaints/${res.data.id}`);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isAdmin ? 'Admin Operations' : 'AI-Verified Waste Reporting'}
        title={isAdmin ? 'Create a Complaint' : 'Report a Waste Issue'}
        description={
          isAdmin
            ? 'Create an operational complaint for a district. Uploading a photo runs AI auto-fill automatically.'
            : 'Upload a waste photo — AI detects waste and auto-fills Title, Category, Priority, and Description. You only pick District & Town!'
        }
        action={
          <Link to={`${base}/complaints`} className="nc-btn-outline">
            <ArrowLeft className="h-4 w-4" /> Cancel
          </Link>
        }
      />

      {/* Fallback Manual Report Card (Shown Automatically if AI Fails / Unreachable) */}
      {aiError && (
        <section className="nc-card space-y-4 border-amber-200 bg-amber-50/70 p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h2 className="font-display text-base font-bold text-amber-950">
                AI Service Temporarily Unavailable — Send Quick Manual Report
              </h2>
              <p className="mt-0.5 text-xs text-amber-800">
                {aiError} — Aap neeche simple form se apna message direct Admin ko bhej sakte hain (Title, Location, Description).
              </p>
            </div>
          </div>

          {fbSent ? (
            <SuccessBanner message="Your manual report has been saved and sent directly to Admin! Thank you for reporting." />
          ) : (
            <form onSubmit={handleFallbackSubmit} className="grid gap-3 rounded-2xl border border-amber-200 bg-white p-4 sm:grid-cols-2">
              {fbErr && <div className="sm:col-span-2"><ErrorBanner message={fbErr} /></div>}
              <div>
                <label className="nc-label">Title *</label>
                <input
                  className="nc-input"
                  required
                  value={fbTitle}
                  onChange={(e) => setFbTitle(e.target.value)}
                  placeholder="Short title of the issue"
                />
              </div>
              <div>
                <label className="nc-label">Location (Town / Area / Landmark) *</label>
                <input
                  className="nc-input"
                  required
                  value={fbLocation}
                  onChange={(e) => setFbLocation(e.target.value)}
                  placeholder="e.g. Gulshan-e-Iqbal Block 7, near park"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="nc-label">Description / Message *</label>
                <textarea
                  className="nc-input"
                  rows={3}
                  required
                  value={fbDesc}
                  onChange={(e) => setFbDesc(e.target.value)}
                  placeholder="Write details about the waste problem so Admin can review it…"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => void runAiCheck()}
                  disabled={aiBusy || !file}
                  className="nc-btn-outline py-2 text-xs"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${aiBusy ? 'animate-spin' : ''}`} /> Retry AI Scan
                </button>
                <button type="submit" disabled={fbBusy} className="nc-btn-primary py-2 text-xs">
                  {fbBusy ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending…</> : 'Send Manual Report to Admin'}
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="nc-card space-y-5 p-6 sm:p-7">
          {error && <ErrorBanner message={error} />}

          {/* Step 1: Photo Upload FIRST (triggers automatic AI detection & auto-fill) */}
          <div>
            <label className="nc-label">
              1. Take or Upload a Waste Photo (JPEG / PNG / WebP · max 4 MB){photoRequired ? ' *' : ' · Optional'}
            </label>
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center transition hover:border-emerald-500 hover:bg-emerald-50/30">
              {!preview && (
                <>
                  <Upload className="h-7 w-7 text-slate-400" />
                  <span className="mt-2 text-sm font-semibold text-navy-900">
                    {photoRequired ? 'Take a photo or upload one from your device' : 'Optional — take or upload a photo for AI auto-fill'}
                  </span>
                  <span className="mt-0.5 text-xs text-slate-500">
                    AI checks the photo and fills the complaint details.
                  </span>
                </>
              )}
              <div className="mt-4">
                <CameraCapture
                  preview={preview || undefined}
                  onCapture={selectComplaintPhoto}
                  onClear={() => selectComplaintPhoto(null)}
                  disabled={aiBusy || submitting}
                />
              </div>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">or choose a file</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>
              <label htmlFor="complaint-waste-photo" className={`nc-btn-outline mt-4 w-full cursor-pointer justify-center ${aiBusy || submitting ? 'pointer-events-none opacity-50' : ''}`}>
                <Upload className="h-4 w-4" /> Upload image from device
              </label>
              <input
                id="complaint-waste-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={aiBusy || submitting}
                onChange={(event) => {
                  selectComplaintPhoto(event.target.files?.[0] || null);
                  event.target.value = '';
                }}
              />
            </div>
          </div>

          {/* Live AI Status Card */}
          <div className={`rounded-2xl border p-4 ${
            wasteConfirmed
              ? 'border-emerald-200 bg-emerald-50/70'
              : noWasteDetected
                ? 'border-rose-200 bg-rose-50'
                : 'border-sky-200 bg-sky-50/60'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                <Sparkles className={`h-4 w-4 ${wasteConfirmed ? 'text-emerald-600' : noWasteDetected ? 'text-rose-600' : 'text-civic-600'}`} />
                {aiBusy
                  ? 'Analyzing photo with Gemini AI…'
                  : wasteConfirmed
                    ? 'Waste Verified by AI — Form Auto-Filled!'
                    : noWasteDetected
                      ? 'No Waste Detected — Upload Another Photo'
                      : 'AI Auto-Detection & Form Fill'}
              </div>
              {file && (
                <button
                  type="button"
                  disabled={aiBusy}
                  onClick={() => void runAiCheck()}
                  className="nc-btn-outline py-1.5 text-xs"
                >
                  {aiBusy ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Scanning…</> : <><ScanSearch className="h-3.5 w-3.5" /> Re-scan</>}
                </button>
              )}
            </div>
            {wasteConfirmed && aiResult && (
              <div className="mt-2 space-y-1.5 text-xs text-slate-700">
                <p>{aiResult.items.length ? `Detected: ${aiResult.items.map((item) => item.waste_name).join(', ')}.` : aiResult.summary}</p>
              </div>
            )}
            {noWasteDetected && aiResult && (
              <p className="mt-2 text-xs text-rose-700">
                {aiResult.summary} Citizen complaints require AI-detected waste in the photo. Please upload a clearer photo showing the waste.
              </p>
            )}
            {!aiBusy && !aiResult && !aiError && (
              <p className="mt-1.5 text-xs text-slate-600">
                As soon as you choose a photo, Gemini analyzes it automatically and fills Title, Waste Category, Priority, and Description.
              </p>
            )}
          </div>

          {/* Step 2: Location (District & Town picked by user) */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="nc-label">2. District *</label>
              {user.role === 'citizen' ? (
                <input className="nc-input cursor-not-allowed bg-slate-100" value={formatDistrictLabel(user.district || district)} readOnly aria-readonly="true" />
              ) : <select className="nc-input" value={district} onChange={(e) => { setDistrict(e.target.value); setArea(''); }}>
                {district && !KARACHI_DISTRICTS.includes(district as (typeof KARACHI_DISTRICTS)[number]) && <option value={district}>{district}</option>}
                {KARACHI_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{formatDistrictLabel(d)}</option>
                ))}
              </select>}
            </div>
            <div>
              <label className="nc-label">Town / Area (Ilaqa) *</label>
              <input
                className="nc-input"
                required
                list="district-towns-list"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="Select town or type landmark"
              />
              <datalist id="district-towns-list">
                {(DISTRICT_DETAILS.find((d) => d.name === district)?.areas || []).map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Step 3: Auto-filled Fields (Read-clear, editable by Admin or refined after AI) */}
          <div>
            <label className="nc-label">
              Issue Title {wasteConfirmed && <span className="ml-1 text-emerald-600">(AI Auto-filled)</span>} *
            </label>
            <input
              className="nc-input"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={photoRequired ? 'Auto-filled after uploading a waste photo…' : 'e.g. Overflowing waste near school gate'}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="nc-label">
                Waste Category {wasteConfirmed && <span className="ml-1 text-emerald-600">(AI Auto-filled)</span>} *
              </label>
              <select className="nc-input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {WASTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="nc-label">
                Priority {wasteConfirmed && <span className="ml-1 text-emerald-600">(AI Auto-filled)</span>}
              </label>
              <select className="nc-input" value={priority} onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="nc-label">
              Description {wasteConfirmed && <span className="ml-1 text-emerald-600">(AI Auto-filled)</span>} *
            </label>
            <textarea
              className="nc-input min-h-[110px]"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={photoRequired ? 'Auto-filled by Gemini from your photo…' : 'Describe the waste pile and nearby blockage.'}
            />
          </div>

          <button type="submit" disabled={submitting || aiBusy || !canSubmitCitizen} className="nc-btn-primary w-full py-3">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> {file ? 'Uploading & Submitting…' : 'Submitting…'}
              </>
            ) : aiBusy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Verifying photo with AI…
              </>
            ) : photoRequired && !wasteConfirmed ? (
              <>
                <ScanSearch className="h-4 w-4" />
                {noWasteDetected ? 'Upload a Valid Waste Photo to Submit' : 'Upload Photo for AI Verification First'}
              </>
            ) : (
              <>
                {isAdmin ? 'Create Complaint' : 'Submit Verified Waste Complaint'} <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </section>

        <aside className="space-y-4">
          <div className="nc-card space-y-4 p-5">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">Pin Location</h2>
              <p className="text-xs text-slate-500">Use search, click map, GPS, or adjust coordinates manually.</p>
            </div>
            <PlacesSearchInput
              onSelect={(pt, addr) => {
                setLocation(pt);
                setArea(addr);
              }}
            />
            <GoogleMapsPanel
              items={[]}
              height="h-56"
              selectedPoint={location}
              onSelectLocation={(pt) => setLocation(pt)}
            />
            <GpsLocateButton
              onLocated={(pt, label) => {
                setLocation(pt);
                if (!area.trim()) setArea(label);
              }}
            />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="nc-label">Latitude</label>
                <input
                  className="nc-input"
                  type="number"
                  step="any"
                  value={location.lat}
                  onChange={(e) => setLocation((p) => ({ ...p, lat: Number(e.target.value) }))}
                />
              </div>
              <div>
                <label className="nc-label">Longitude</label>
                <input
                  className="nc-input"
                  type="number"
                  step="any"
                  value={location.lng}
                  onChange={(e) => setLocation((p) => ({ ...p, lng: Number(e.target.value) }))}
                />
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

export function ComplaintDetailPage({ user, onNotify }: { user: ApiUser; onNotify: (msg: string) => void }) {
  const { id = '' } = useParams();
  const base = `/app/${ROLE_TO_SLUG[user.role]}`;
  const qc = useQueryClient();
  const navigate = useNavigate();

  const [reviewNote, setReviewNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');
  const [taskOpen, setTaskOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState('');
  const [taskInstructions, setTaskInstructions] = useState('');
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const query = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => apiService.complaint(id),
    enabled: Boolean(id),
  });

  const c = query.data;
  const staffQ = useQuery({
    queryKey: ['district-staff', c?.district],
    queryFn: () => apiService.districtStaff(c?.district || ''),
    enabled: Boolean(c && (user.role === 'admin' || user.role === 'team_leader') && taskOpen),
  });

  if (query.isLoading) return <LoadingState label="Loading complaint details…" />;
  if (query.isError || !c) {
    return (
      <div className="space-y-4">
        <ErrorBanner message={query.isError ? extractApiError(query.error) : 'Complaint not found.'} />
        <Link to={`${base}/complaints`} className="nc-btn-outline">
          <ArrowLeft className="h-4 w-4" /> Back to Complaints
        </Link>
      </div>
    );
  }

  const isReviewer = user.role === 'admin' || user.role === 'team_leader';

  const doReview = async (nextStatus: string) => {
    setBusy(true);
    setErr('');
    try {
      await apiService.reviewComplaint(c.id, nextStatus, reviewNote);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['complaint', id] }),
        qc.invalidateQueries({ queryKey: ['complaints'] }),
        qc.invalidateQueries({ queryKey: ['analytics'] }),
        qc.invalidateQueries({ queryKey: ['audit'] }),
      ]);
      onNotify(`Complaint updated to ${nextStatus.replace(/_/g, ' ')}.`);
      setReviewNote('');
    } catch (e) {
      setErr(extractApiError(e));
    } finally {
      setBusy(false);
    }
  };

  const doCreateTask = async () => {
    setBusy(true);
    setErr('');
    try {
      await apiService.createTask({
        complaint_id: c.id,
        title: `Clean-up: ${c.title}`,
        instructions: taskInstructions,
        district: c.district,
        area: c.area,
        priority: c.priority,
        assignee_uid: selectedStaff || undefined,
      });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['complaint', id] }),
        qc.invalidateQueries({ queryKey: ['complaints'] }),
        qc.invalidateQueries({ queryKey: ['tasks'] }),
        qc.invalidateQueries({ queryKey: ['analytics'] }),
        qc.invalidateQueries({ queryKey: ['audit'] }),
      ]);
      setTaskOpen(false);
      onNotify(selectedStaff ? 'Cleaning task created and assigned.' : 'Cleaning task created as available.');
      navigate(`${base}/tasks`);
    } catch (e) {
      setErr(extractApiError(e));
    } finally {
      setBusy(false);
    }
  };

  const doEscalate = async () => {
    if (escalateReason.trim().length < 5) {
      setErr('Provide at least 5 characters explaining why this issue is escalated.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      await apiService.escalateComplaint(c.id, escalateReason.trim());
      await qc.invalidateQueries({ queryKey: ['complaint', id] });
      setEscalateOpen(false);
      setEscalateReason('');
      onNotify('Complaint escalated to city Admin.');
    } catch (e) {
      setErr(extractApiError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link to={`${base}/complaints`} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900">
        <ArrowLeft className="h-4 w-4" /> Back to complaints
      </Link>

      <PageHeader
        eyebrow={`Complaint · ${c.id}`}
        title={c.title}
        description={`${formatDistrictLabel(c.district)} · ${c.area} · Reported ${formatDateTime(c.created_at)}`}
        action={
          <div className="flex items-center gap-2">
            <PriorityBadge value={c.priority} />
            <StatusBadge value={c.status} />
          </div>
        }
      />

      {err && <ErrorBanner message={err} />}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          {/* Complaint Photo & Description */}
          <section className="nc-card space-y-4 p-6">
            <EvidenceImage
              fileId={c.image_path}
              label="Submitted Waste Photograph"
              emptyLabel="No photograph attached"
            />
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">Description</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{c.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs sm:grid-cols-3">
              <div>
                <span className="text-slate-400">Category</span>
                <div className="font-semibold text-navy-900">{c.category}</div>
              </div>
              <div>
                <span className="text-slate-400">District</span>
                <div className="font-semibold text-navy-900">{formatDistrictLabel(c.district)}</div>
              </div>
              <div>
                <span className="text-slate-400">Coordinates</span>
                <div className="font-semibold text-navy-900">
                  {c.latitude?.toFixed(4)}, {c.longitude?.toFixed(4)}
                </div>
              </div>
            </div>
          </section>

          {/* Resolution Evidence (visible to Citizen, Admin & TL!) */}
          {c.linked_task && (
            <section className="nc-card space-y-4 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-navy-900">Assigned Work &amp; Resolution Evidence</h2>
                  <p className="text-xs text-slate-500">Task {c.linked_task.id} · {c.linked_task.title}</p>
                </div>
                <StatusBadge value={c.linked_task.status} />
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 rounded-xl bg-slate-50 px-4 py-3 text-xs">
                <span className="text-slate-500">Assigned staff: <strong className="text-navy-900">{c.linked_task.assignee_name || 'Unassigned'}</strong></span>
                {c.linked_task.due_at && <span className="text-slate-500">Due: <strong className="text-navy-900">{formatDateTime(c.linked_task.due_at)}</strong></span>}
                {c.linked_task.verified_at && <span className="text-slate-500">Verified: <strong className="text-navy-900">{formatDateTime(c.linked_task.verified_at)}</strong></span>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <EvidenceImage fileId={c.linked_task.before_image_ids?.[0]} label="Before Cleaning" />
                <EvidenceImage fileId={c.linked_task.after_image_ids?.[0]} label="After Cleaning" />
              </div>
            </section>
          )}

          {/* History Timeline */}
          <section className="nc-card p-6">
            <h2 className="font-display text-base font-bold text-navy-900">Status History</h2>
            <ol className="mt-4 space-y-3 border-l-2 border-emerald-100 pl-4">
              {(c.history || []).map((ev, i) => (
                <li key={i} className="relative text-xs">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-white" />
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={ev.status} />
                    <span className="text-slate-400">{formatDateTime(ev.at)}</span>
                  </div>
                  {ev.note && <p className="mt-1 text-slate-600">{ev.note}</p>}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-4">
          {isReviewer && (
            <div className="nc-card space-y-3 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                <UserRound className="h-4 w-4 text-emerald-600" /> Submitted By
              </div>
              <div className="flex items-center gap-3">
                <Avatar name={c.reporter_name || c.reporter_email || 'Citizen'} size="md" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-navy-900">{c.reporter_name || 'Citizen'}</div>
                  <div className="text-[11px] font-medium text-emerald-700">
                    {ROLE_TO_DISPLAY[(c as { reporter_role?: 'admin' | 'team_leader' | 'staff' | 'citizen' }).reporter_role || 'citizen']}
                  </div>
                </div>
              </div>
              <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{c.reporter_email || 'Not recorded'}</span>
                </div>
                {c.reporter_phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{c.reporter_phone}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="nc-card space-y-3 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <MapPin className="h-4 w-4 text-emerald-600" /> Location Preview
            </div>
            <GoogleMapsPanel
              items={[{ id: c.id, title: c.title, area: c.area, status: c.status, priority: c.priority, lat: c.latitude, lng: c.longitude }]}
              height="h-48"
            />
          </div>

          {isReviewer && (
            <div className="nc-card space-y-3 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Reviewer Actions
              </div>
              <textarea
                className="nc-input text-xs"
                rows={2}
                placeholder="Optional review note…"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
              />
              <div className="flex flex-col gap-2">
                {c.status === 'submitted' && (
                  <>
                    <button disabled={busy} className="nc-btn-civic w-full py-2 text-xs" onClick={() => doReview('under_review')}>
                      Start Review
                    </button>
                    <button disabled={busy} className="nc-btn-primary w-full py-2 text-xs" onClick={() => doReview('approved')}>
                      Approve Complaint
                    </button>
                  </>
                )}
                {c.status === 'under_review' && (
                  <>
                    <button disabled={busy} className="nc-btn-primary w-full py-2 text-xs" onClick={() => doReview('approved')}>
                      Approve Complaint
                    </button>
                    <button disabled={busy} className="nc-btn-outline w-full py-2 text-xs" onClick={() => doReview('more_information_required')}>
                      Request More Info
                    </button>
                    <button disabled={busy} className="nc-btn-outline w-full py-2 text-xs text-rose-700" onClick={() => doReview('rejected')}>
                      Reject Report
                    </button>
                  </>
                )}
                {c.status === 'escalated' && (
                  <button disabled={busy} className="nc-btn-primary w-full py-2 text-xs" onClick={() => doReview('approved')}>
                    Approve Escalated Case
                  </button>
                )}
                {c.status === 'approved' && !c.linked_task && (
                  <button disabled={busy} className="nc-btn-primary w-full py-2 text-xs" onClick={() => setTaskOpen(true)}>
                    Create &amp; Assign Task <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {user.role === 'team_leader' && !['resolved', 'closed', 'rejected', 'escalated'].includes(c.status) && (
                  <button
                    disabled={busy}
                    className="nc-btn-outline w-full py-2 text-xs text-rose-700"
                    onClick={() => setEscalateOpen(true)}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" /> Escalate to Admin
                  </button>
                )}
              </div>
            </div>
          )}

          {user.role === 'citizen' && c.status === 'resolved' && (
            <div className="nc-card space-y-4 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Resolved Feedback
              </div>
              {feedbackSent ? (
                <SuccessBanner message="Thank you for rating this clean-up!" />
              ) : (
                <>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setRating(n)} aria-label={`Rate ${n} stars`}>
                        <Star className={`h-5 w-5 ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    className="nc-input text-xs"
                    rows={2}
                    placeholder="Share optional feedback…"
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                  />
                  <button
                    className="nc-btn-primary w-full py-2 text-xs"
                    onClick={async () => {
                      await apiService.submitFeedback(c.id, rating, feedbackText);
                      setFeedbackSent(true);
                      onNotify('Feedback submitted.');
                    }}
                  >
                    Submit Feedback
                  </button>
                </>
              )}
              <button
                className="nc-btn-outline w-full py-2 text-xs"
                onClick={async () => {
                  await apiService.reopenComplaint(c.id);
                  await qc.invalidateQueries({ queryKey: ['complaint', id] });
                  onNotify('Complaint reopened for review.');
                }}
              >
                Reopen Unresolved Issue
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Create Task Modal */}
      <Modal open={taskOpen} onClose={() => setTaskOpen(false)} eyebrow={c.district} title="Create Cleaning Task">
        <div className="space-y-4">
          <div>
            <label className="nc-label">Assign Active Staff (optional)</label>
            <select className="nc-input" value={selectedStaff} onChange={(e) => setSelectedStaff(e.target.value)}>
              <option value="">Leave available for district staff</option>
              {(staffQ.data || []).map((s) => (
                <option key={s.uid} value={s.uid}>
                  {s.name || s.email} ({s.area || c.district})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="nc-label">Field Instructions</label>
            <textarea
              className="nc-input"
              rows={3}
              value={taskInstructions}
              onChange={(e) => setTaskInstructions(e.target.value)}
              placeholder="Any safety or access notes for the worker…"
            />
          </div>
          <button disabled={busy} className="nc-btn-primary w-full" onClick={doCreateTask}>
            {busy ? 'Creating…' : 'Create Task'}
          </button>
        </div>
      </Modal>

      {/* Escalation Modal */}
      <Modal open={escalateOpen} onClose={() => setEscalateOpen(false)} eyebrow="Team Leader Escalation" title="Escalate to City Admin">
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Escalating flags this complaint as high-priority for city Admin oversight and sends an immediate notification.
          </p>
          <textarea
            className="nc-input"
            rows={3}
            value={escalateReason}
            onChange={(e) => setEscalateReason(e.target.value)}
            placeholder="Explain why admin intervention or extra resources are needed…"
          />
          <button disabled={busy} className="nc-btn-navy w-full" onClick={doEscalate}>
            {busy ? 'Escalating…' : 'Send Escalation'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

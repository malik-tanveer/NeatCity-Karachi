import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  Download,
  FilePlus2,
  Loader2,
  Mail,
  RefreshCw,
  ScanSearch,
  ScrollText,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { apiService, type ApiUser, type WasteAnalysis } from "../../lib/api";
import { useAuth } from "../../auth/AuthProvider";
import { PhoneInputWithCountry } from "../../components/PhoneInputWithCountry";
import { CameraCapture } from "../../components/CameraCapture";
import {
  Avatar,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  StatusBadge,
  SuccessBanner,
} from "../../components/ui";
import {
  DISTRICT_DETAILS,
  KARACHI_DISTRICTS,
  ROLE_TO_DISPLAY,
  ROLE_TO_SLUG,
  extractApiError,
  formatDateTime,
  formatDistrictLabel,
  formatRelativeTime,
  validateImageUpload,
} from "../../lib/domain";
import { dateStamp, downloadCsv } from "../../lib/exportReports";

export function NotificationsPage({
  user,
  onNotify,
}: {
  user: ApiUser;
  onNotify: (msg: string) => void;
}) {
  const qc = useQueryClient();
  const [unreadOnly, setUnreadOnly] = useState(false);

  const query = useQuery({
    queryKey: ["notifications", user.uid, unreadOnly],
    queryFn: () => apiService.notifications(unreadOnly),
  });

  const rows = query.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Updates & Alerts"
        title="Notifications"
        description="Stay informed on complaint reviews, assignments, rework requests, escalations, and resolved issues."
        action={
          <button
            type="button"
            className="nc-btn-outline"
            onClick={async () => {
              await apiService.markAllNotificationsRead();
              await qc.invalidateQueries({ queryKey: ["notifications"] });
              onNotify("All notifications marked as read.");
            }}
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        }
      />

      <div className="nc-card overflow-hidden">
        <div className="flex gap-2 border-b border-slate-100 p-4">
          <button
            type="button"
            onClick={() => setUnreadOnly(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${!unreadOnly ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600"}`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setUnreadOnly(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${unreadOnly ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600"}`}
          >
            Unread Only
          </button>
        </div>

        {query.isLoading ? (
          <LoadingState label="Loading notifications…" />
        ) : rows.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Bell className="h-5 w-5" />}
              title="All caught up"
              description="No notifications in this view."
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {rows.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={async () => {
                  if (!n.read) {
                    await apiService.markNotificationRead(n.id);
                    await qc.invalidateQueries({ queryKey: ["notifications"] });
                  }
                }}
                className={`flex w-full items-start justify-between gap-4 px-6 py-4 text-left transition hover:bg-slate-50 ${
                  n.read ? "" : "bg-emerald-50/40"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    {!n.read && (
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    )}
                    <span className="text-sm font-semibold text-navy-900">
                      {n.title}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{n.body}</p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {formatRelativeTime(n.created_at)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ProfileSettingsPage({
  user,
  onNotify,
}: {
  user: ApiUser;
  onNotify: (msg: string) => void;
}) {
  const auth = useAuth();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "+92 ");
  const [city, setCity] = useState(user.city || "Karachi");
  const [designation, setDesignation] = useState(user.designation || "");
  const [bio, setBio] = useState(user.bio || "");
  const [photoPath, setPhotoPath] = useState<string | null>(
    user.photo_path || null,
  );
  const [photoBusy, setPhotoBusy] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const initialDistrictKnown = KARACHI_DISTRICTS.includes(
    (user.district || "") as (typeof KARACHI_DISTRICTS)[number],
  );
  const [districtChoice, setDistrictChoice] = useState(
    initialDistrictKnown
      ? user.district || "Karachi East"
      : user.district
        ? "Other"
        : "Karachi East",
  );
  const [otherDistrict, setOtherDistrict] = useState(
    initialDistrictKnown ? "" : user.district || "",
  );
  const [areaChoice, setAreaChoice] = useState(() => {
    const allowed =
      DISTRICT_DETAILS.find((item) => item.name === user.district)?.areas || [];
    return allowed.includes(user.area || "")
      ? user.area || ""
      : user.area
        ? "Other"
        : "";
  });
  const [otherArea, setOtherArea] = useState(() => {
    const allowed =
      DISTRICT_DETAILS.find((item) => item.name === user.district)?.areas || [];
    return allowed.includes(user.area || "") ? "" : user.area || "";
  });
  const [address, setAddress] = useState(user.address || "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const canEditDistrict = user.role === "citizen" || user.role === "admin";

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setPhotoBusy(true);
    setErr("");
    setOk("");
    try {
      const uploaded = await apiService.uploadImage(
        file,
        "profile",
        user.district || undefined,
      );
      await auth.updateAccount({ photo_path: uploaded.id });
      setPhotoPath(uploaded.id);
      setOk("Profile photo updated.");
      onNotify("Profile picture saved!");
    } catch (e) {
      setErr(extractApiError(e));
    } finally {
      setPhotoBusy(false);
    }
  };

  const handlePhotoRemove = async () => {
    setPhotoBusy(true);
    setErr("");
    try {
      await auth.updateAccount({ photo_path: null });
      setPhotoPath(null);
      setOk("Profile photo removed.");
      onNotify("Profile picture removed.");
    } catch (e) {
      setErr(extractApiError(e));
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedDistrict =
      districtChoice === "Other" ? otherDistrict.trim() : districtChoice;
    const resolvedArea = areaChoice === "Other" ? otherArea.trim() : areaChoice;
    if (user.role === "citizen" && resolvedDistrict.length < 2) {
      setErr("Enter a valid district.");
      return;
    }
    if (user.role === "citizen" && resolvedArea.length < 2) {
      setErr("Select or enter a town or locality.");
      return;
    }
    setBusy(true);
    setErr("");
    setOk("");
    try {
      const payload: Partial<ApiUser> = {
        name: name.trim(),
        phone: phone.trim(),
        city: city.trim() || "Karachi",
        address: address.trim(),
        bio: bio.trim(),
        designation: designation.trim(),
      };
      if (resolvedArea) payload.area = resolvedArea;
      if (canEditDistrict && resolvedDistrict)
        payload.district = resolvedDistrict;
      await auth.updateAccount(payload);
      setOk("Profile changes saved.");
      onNotify("Profile updated successfully.");
    } catch (e) {
      setErr(extractApiError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account & Profile Studio"
        title="My Profile"
        description="Upload your profile picture, enrich your details, and manage your Karachi district & town info."
      />

      {/* Modern Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-[#0f3430] p-6 text-white shadow-elevated">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative w-fit">
            <Avatar name={name || user.name} photoPath={photoPath} size="xl" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-extrabold text-white">
                {name || user.name}
              </h2>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                {ROLE_TO_DISPLAY[user.role]}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-300">{user.email}</p>
            {designation && (
              <p className="mt-1 text-xs font-medium text-emerald-200">
                {designation}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <CameraCapture
                onCapture={(captured) => void handlePhotoUpload(captured)}
                disabled={photoBusy}
              />
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const selected = event.target.files?.[0];
                  event.target.value = "";
                  void handlePhotoUpload(selected);
                }}
              />
              {photoPath && (
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={() => void handlePhotoRemove()}
                  className="rounded-xl bg-rose-500/20 px-3 py-1.5 text-xs font-semibold text-rose-200 ring-1 ring-rose-400/30 transition hover:bg-rose-500/30"
                >
                  Remove Photo
                </button>
              )}
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Photo
              </button>
            </div>
          </div>
          {user.public_code && (
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left sm:text-right">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Account Code
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold text-emerald-300">
                {user.public_code}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <form onSubmit={handleSave} className="nc-card space-y-4 p-6 sm:p-7">
          {err && <ErrorBanner message={err} />}
          {ok && <SuccessBanner message={ok} />}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="nc-label">Full Name *</label>
              <input
                className="nc-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="nc-label">Designation / Title</label>
              <input
                className="nc-input"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder={
                  user.role === "admin"
                    ? "e.g. Chief Civic Administrator"
                    : "e.g. Community Volunteer"
                }
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="nc-label">
                Phone Number (PK or International)
              </label>
              <PhoneInputWithCountry value={phone} onChange={setPhone} />
            </div>
            <div>
              <label className="nc-label">City</label>
              <input
                className="nc-input font-semibold"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Karachi"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="nc-label">District</label>
              {canEditDistrict ? (
                <>
                  <select
                    className="nc-input"
                    value={districtChoice}
                    onChange={(e) => {
                      setDistrictChoice(e.target.value);
                      setAreaChoice("");
                      setOtherArea("");
                    }}
                  >
                    {KARACHI_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {formatDistrictLabel(d)}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                  {districtChoice === "Other" && (
                    <input
                      className="nc-input mt-2"
                      aria-label="Other district"
                      value={otherDistrict}
                      onChange={(e) => setOtherDistrict(e.target.value)}
                      placeholder="Enter your district"
                      required
                    />
                  )}
                </>
              ) : (
                <input
                  className="nc-input"
                  value={formatDistrictLabel(user.district)}
                  readOnly
                  disabled
                />
              )}
            </div>
            <div>
              <label className="nc-label">Town / Area (Ilaqa)</label>
              {canEditDistrict ? (
                <>
                  <select
                    className="nc-input"
                    value={areaChoice}
                    onChange={(e) => setAreaChoice(e.target.value)}
                  >
                    <option value="">Select town / area</option>
                    {(
                      DISTRICT_DETAILS.find(
                        (item) => item.name === districtChoice,
                      )?.areas || []
                    ).map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                    <option value="Other">Other area</option>
                  </select>
                  {areaChoice === "Other" && (
                    <input
                      className="nc-input mt-2"
                      aria-label="Other area"
                      value={otherArea}
                      onChange={(e) => setOtherArea(e.target.value)}
                      placeholder="Enter your town or locality"
                      required
                    />
                  )}
                </>
              ) : (
                <input
                  className="nc-input"
                  value={user.area || ""}
                  readOnly
                  disabled
                />
              )}
            </div>
          </div>

          <div>
            <label className="nc-label">Street Address</label>
            <textarea
              className="nc-input"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / block / street / nearby landmark"
            />
          </div>

          <div>
            <label className="nc-label">About / Bio</label>
            <textarea
              className="nc-input"
              rows={3}
              maxLength={400}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Add a short bio, responsibilities, or neighborhood note…"
            />
          </div>

          <button type="submit" disabled={busy} className="nc-btn-primary">
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Saving…
              </>
            ) : (
              "Save Profile Changes"
            )}
          </button>
        </form>

        <aside className="nc-card h-fit space-y-4 p-6">
          <div className="flex items-center gap-2 text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="font-display text-base font-bold text-navy-900">
              Access Summary
            </h2>
          </div>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Assigned Role</span>
              <strong className="text-navy-900">
                {ROLE_TO_DISPLAY[user.role]}
              </strong>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">District Scope</span>
              <strong className="text-right text-navy-900">
                {user.role === "admin"
                  ? "All 7 Districts"
                  : formatDistrictLabel(user.district)}
              </strong>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">Town / Area</span>
              <strong className="text-right text-navy-900">
                {user.area || "—"}
              </strong>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-500">City</span>
              <strong className="text-navy-900">
                {user.city || "Karachi"}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email Verified</span>
              <StatusBadge value={user.email_verified ? "active" : "pending"} />
            </div>
          </div>
          <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            Supported profile photo formats: JPEG, PNG, or WebP up to 4 MB.
            Stored securely inside NeatCity.
          </p>
        </aside>
      </div>
    </div>
  );
}

export function AuditInboxPage({ user }: { user: ApiUser }) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"audit" | "support" | "contact">("audit");
  const [statusError, setStatusError] = useState("");

  const auditQ = useQuery({
    queryKey: ["audit", user.uid, "full"],
    queryFn: () => apiService.auditLogs(undefined, 100),
    enabled: user.role === "admin",
  });
  const supportQ = useQuery({
    queryKey: ["support-requests"],
    queryFn: () => apiService.supportRequests(),
    enabled: user.role === "admin" && tab === "support",
  });
  const contactQ = useQuery({
    queryKey: ["contact-messages"],
    queryFn: () => apiService.contactMessages(),
    enabled: user.role === "admin" && tab === "contact",
  });

  if (user.role !== "admin")
    return <ErrorBanner message="Admin access required." />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Governance & Oversight"
        title="Audit Logs, Manual Reports & Inbox"
        description="Inspect platform security events, manual fallback reports submitted when AI was offline, and public inquiries."
      />
      {statusError && <ErrorBanner message={statusError} />}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("audit")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${tab === "audit" ? "bg-navy-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
          >
            <ScrollText className="h-4 w-4" /> Audit Trail
          </button>
          <button
            onClick={() => setTab("support")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${tab === "support" ? "bg-navy-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
          >
            <AlertTriangle className="h-4 w-4" /> Manual / Support Reports
          </button>
          <button
            onClick={() => setTab("contact")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold ${tab === "contact" ? "bg-navy-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
          >
            <Mail className="h-4 w-4" /> Contact Inbox
          </button>
        </div>

        {tab === "support" && (supportQ.data || []).length > 0 && (
          <button
            type="button"
            className="nc-btn-outline px-3 py-2 text-xs"
            onClick={() =>
              downloadCsv(
                `neatcity-manual-reports-${dateStamp()}.csv`,
                [
                  "ID",
                  "Subject",
                  "Category",
                  "Sender",
                  "Email",
                  "Role",
                  "Status",
                  "Message",
                  "Created At",
                ],
                (supportQ.data || []).map((r) => [
                  r.id,
                  r.subject,
                  r.category,
                  r.name || "",
                  r.email,
                  r.role || "",
                  r.status,
                  r.message,
                  r.created_at || "",
                ]),
              )
            }
          >
            <Download className="h-3.5 w-3.5" /> Download CSV
          </button>
        )}
      </div>

      {tab === "support" ? (
        <div className="space-y-3">
          {supportQ.isLoading ? (
            <LoadingState label="Loading manual & support reports…" />
          ) : (supportQ.data || []).length === 0 ? (
            <EmptyState
              icon={<AlertTriangle className="h-5 w-5" />}
              title="No manual fallback reports yet"
              description="When AI is temporarily offline, citizen manual reports (title, location, description) appear here automatically."
            />
          ) : (
            (supportQ.data || []).map((r) => (
              <div key={r.id} className="nc-card space-y-2 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-sm font-bold text-navy-900">
                      {r.subject}
                    </div>
                    <div className="text-xs text-slate-500">
                      {r.name || "User"} ({r.email}) · {r.role || "citizen"} ·{" "}
                      {formatDateTime(r.created_at)}
                    </div>
                  </div>
                  <StatusBadge value={r.status} />
                </div>
                <p className="whitespace-pre-wrap text-sm text-slate-600">
                  {r.message}
                </p>
              </div>
            ))
          )}
        </div>
      ) : tab === "audit" ? (
        <div className="nc-card overflow-hidden">
          {auditQ.isLoading ? (
            <LoadingState label="Loading audit trail…" />
          ) : (auditQ.data || []).length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<ScrollText className="h-5 w-5" />}
                title="No audit logs yet"
                description="Actions across complaints, tasks, and users will be recorded here."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Action</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">District</th>
                    <th className="px-4 py-3">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(auditQ.data || []).map((log) => (
                    <tr key={log.id}>
                      <td className="px-5 py-3 font-semibold text-navy-900">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {log.actor_name || log.actor_uid} ({log.actor_role})
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {log.district || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatDateTime(log.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {contactQ.isLoading ? (
            <LoadingState label="Loading contact messages…" />
          ) : (contactQ.data || []).length === 0 ? (
            <EmptyState
              icon={<Mail className="h-5 w-5" />}
              title="No contact inquiries yet"
              description="Public contact form submissions will appear here."
            />
          ) : (
            (contactQ.data || []).map((m) => (
              <div key={m.id} className="nc-card space-y-2 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-sm font-bold text-navy-900">
                      {m.subject}
                    </div>
                    <div className="text-xs text-slate-500">
                      {m.name} ({m.email}) · {m.category} ·{" "}
                      {formatDateTime(m.created_at)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge value={m.status} />
                    <label
                      className="sr-only"
                      htmlFor={`contact-status-${m.id}`}
                    >
                      Update inquiry status
                    </label>
                    <select
                      id={`contact-status-${m.id}`}
                      className="nc-input min-w-36 py-1 text-xs"
                      value={
                        m.status === "reviewed"
                          ? "under_review"
                          : m.status === "resolved"
                            ? "closed"
                            : m.status
                      }
                      onChange={async (event) => {
                        const next = event.target.value as
                          | "new"
                          | "under_review"
                          | "responded"
                          | "closed";
                        try {
                          setStatusError("");
                          await apiService.updateContactStatus(m.id, next);
                          await qc.invalidateQueries({
                            queryKey: ["contact-messages"],
                          });
                        } catch (error) {
                          setStatusError(extractApiError(error));
                        }
                      }}
                    >
                      <option value="new">New</option>
                      <option value="under_review">Under Review</option>
                      <option value="responded">Responded</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function AdminSystemSettingsPage({
  user,
  onNotify,
}: {
  user: ApiUser;
  onNotify: (msg: string) => void;
}) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["system-settings"],
    queryFn: () => apiService.systemSettings(),
    enabled: user.role === "admin",
  });

  const [allowReg, setAllowReg] = useState(true);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [expiryDays, setExpiryDays] = useState(7);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (query.data) {
      setAllowReg(query.data.allow_citizen_registration);
      setAiEnabled(query.data.ai_assistance_enabled);
      setExpiryDays(query.data.invitation_expiry_days);
      setNotice(query.data.maintenance_notice || "");
    }
  }, [query.data]);

  if (user.role !== "admin")
    return <ErrorBanner message="Admin access required." />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Governance"
        title="System Settings"
        description="Global configuration stored in Firestore (system_settings/global)."
      />
      <div className="nc-card max-w-2xl space-y-5 p-6">
        {query.isLoading ? (
          <LoadingState label="Loading system settings…" />
        ) : (
          <>
            <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
              <div>
                <div className="text-sm font-bold text-navy-900">
                  Allow Public Citizen Registration
                </div>
                <div className="text-xs text-slate-500">
                  Controls whether new citizens can self-register (operational
                  roles always require invitations).
                </div>
              </div>
              <input
                type="checkbox"
                checked={allowReg}
                onChange={(e) => setAllowReg(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
            </label>
            <label className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
              <div>
                <div className="text-sm font-bold text-navy-900">
                  Enable AI Waste Assistance
                </div>
                <div className="text-xs text-slate-500">
                  Shows optional AI scanning suggestions (never auto-verifies
                  tasks).
                </div>
              </div>
              <input
                type="checkbox"
                checked={aiEnabled}
                onChange={(e) => setAiEnabled(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
            </label>
            <div>
              <label className="nc-label">Invitation Expiry (Days, 1–30)</label>
              <input
                className="nc-input w-36"
                type="number"
                min={1}
                max={30}
                value={expiryDays}
                onChange={(e) => setExpiryDays(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="nc-label">Maintenance Notice (optional)</label>
              <textarea
                className="nc-input"
                rows={2}
                value={notice}
                onChange={(e) => setNotice(e.target.value)}
                placeholder="Optional banner message"
              />
            </div>
            <button
              disabled={busy}
              className="nc-btn-primary"
              onClick={async () => {
                setBusy(true);
                await apiService.updateSystemSettings({
                  allow_citizen_registration: allowReg,
                  ai_assistance_enabled: aiEnabled,
                  invitation_expiry_days: expiryDays,
                  maintenance_notice: notice,
                });
                await qc.invalidateQueries({ queryKey: ["system-settings"] });
                setBusy(false);
                onNotify("System settings saved.");
              }}
            >
              {busy ? "Saving…" : "Save System Settings"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function WasteDetectionPage({ user }: { user: ApiUser }) {
  const navigate = useNavigate();
  const base = `/app/${ROLE_TO_SLUG[user.role]}`;
  const canFileComplaint = user.role === "citizen" || user.role === "admin";
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState<WasteAnalysis | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const statusQ = useQuery({
    queryKey: ["ai-status", user.uid],
    queryFn: () => apiService.aiStatus(),
    staleTime: 15_000,
  });

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const statusLabel = (() => {
    const s = statusQ.data;
    if (!s)
      return {
        text: "Checking AI service…",
        tone: "bg-slate-100 text-slate-600",
      };
    if (
      (s.status === "ready" || s.status === "configured_unverified") &&
      s.key_configured
    ) {
      return {
        text: `Gemini Online · ${s.model || "Ready"}`,
        tone: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
      };
    }
    if (s.status === "key_missing") {
      return {
        text: "GEMINI_API_KEY Missing",
        tone: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
      };
    }
    if (s.status === "route_mismatch") {
      return {
        text: "Adapter Redeploy Needed (404)",
        tone: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
      };
    }
    if (s.status === "unreachable") {
      return {
        text: "AI Adapter Unreachable",
        tone: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
      };
    }
    return {
      text: "AI Not Configured",
      tone: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    };
  })();

  const analyze = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const data = await apiService.analyzeWasteImage(file);
      setResult(data);
    } catch (e) {
      setError(extractApiError(e));
    } finally {
      setBusy(false);
    }
  };

  const chooseImage = (next: File | null) => {
    setError("");
    setResult(null);
    if (next) {
      const validationError = validateImageUpload(next);
      if (validationError) {
        setFile(null);
        setError(validationError);
        return;
      }
    }
    setFile(next);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI-Assisted Tool · Human Review Required"
        title="Waste & Recycling Scanner"
        description="Upload a photo to detect waste instantly via AI, inspect recyclability & confidence scores, and proceed directly to complaint submission when waste is found."
        action={
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold ${statusLabel.tone}`}
            >
              <span className="h-2 w-2 rounded-full bg-current" />
              {statusLabel.text}
            </span>
            <button
              type="button"
              onClick={() => void statusQ.refetch()}
              disabled={statusQ.isFetching}
              className="nc-btn-outline px-3 py-1.5 text-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${statusQ.isFetching ? "animate-spin" : ""}`}
              />
              Check
            </button>
          </div>
        }
      />

      {(statusQ.data?.status === "unreachable" ||
        statusQ.data?.status === "route_mismatch") && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <b>
              {statusQ.data.status === "route_mismatch"
                ? "AI adapter responded with HTTP 404 (route mismatch)."
                : "AI adapter is currently unreachable."}
            </b>
            <p className="mt-1 text-xs text-rose-700">
              {statusQ.data.status === "route_mismatch"
                ? "Redeploy the updated image-detection service (or set GEMINI_API_KEY on the backend) so /health and /analyze resolve cleanly."
                : "Verify deployment/DNS or GEMINI_API_KEY environment variables. You can still submit complaints directly for human review."}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => void statusQ.refetch()}
              className="nc-btn-outline border-rose-200 bg-white text-xs text-rose-700"
            >
              Retry connection
            </button>
            {canFileComplaint && (
              <button
                type="button"
                onClick={() =>
                  navigate(`${base}/complaints/new`, {
                    state: file ? { scannedFile: file } : undefined,
                  })
                }
                className="nc-btn-primary text-xs"
              >
                <FilePlus2 className="h-3.5 w-3.5" /> Submit Anyway
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="nc-card space-y-4 p-6">
          <h2 className="font-display text-base font-bold text-navy-900">
            Capture a Waste Photo
          </h2>
          <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
            <CameraCapture
              preview={preview || undefined}
              onCapture={chooseImage}
              onClear={() => chooseImage(null)}
            />
            <span className="mt-3 text-xs text-slate-500">
              Captured photo is analyzed in memory and not stored by this tool.
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">or upload a file</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>
          <label htmlFor="waste-image-upload" className={`nc-btn-outline w-full cursor-pointer justify-center ${busy ? "pointer-events-none opacity-50" : ""}`}>
            <Upload className="h-4 w-4" /> Choose image from device
          </label>
          <input
            id="waste-image-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              chooseImage(event.target.files?.[0] || null);
              event.target.value = "";
            }}
          />
          <p className="text-center text-[11px] text-slate-500">JPEG, PNG, or WebP · up to 4 MB</p>

          {error && <ErrorBanner message={error} />}

          <button
            type="button"
            disabled={!file || busy}
            onClick={analyze}
            className="nc-btn-primary w-full py-3"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Analyzing via AI
                Adapter…
              </>
            ) : (
              <>
                <ScanSearch className="h-4 w-4" /> Run Waste Detection
              </>
            )}
          </button>
        </section>

        <section className="nc-card space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-navy-900">
              Classification Output
            </h2>
            {result?.model_version && (
              <span className="text-[11px] font-medium text-slate-500">
                Model: {result.model_version}
              </span>
            )}
          </div>

          {busy ? (
            <LoadingState label="Waiting for response…" />
          ) : !result ? (
            <EmptyState
              icon={<ScanSearch className="h-5 w-5" />}
              title="No analysis yet"
              description="Upload an image and click Run Waste Detection to view real model predictions."
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  <strong>AI-Assisted Prediction · Not Human-Verified.</strong>{" "}
                  Use this output only as guidance; official approval and
                  recycling acceptance require human verification.
                </span>
              </div>

              <div className="rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                    <CheckCircle2 className="h-4 w-4" />
                    {result.image_status === "waste_detected"
                      ? "Waste Detected"
                      : "No Recognizable Waste Detected"}
                  </div>
                  {canFileComplaint &&
                    file &&
                    result.image_status === "waste_detected" && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`${base}/complaints/new`, {
                            state: { scannedFile: file, scannedResult: result },
                          })
                        }
                        className="nc-btn-primary px-3 py-1.5 text-xs"
                      >
                        Submit Complaint <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                </div>
                <p className="mt-1 text-xs text-slate-700">{result.summary}</p>
              </div>

              <div className="space-y-3">
                {result.items.map((item, idx) => (
                  <article
                    key={`${item.waste_name}-${idx}`}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                          Item {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3 className="font-display text-sm font-bold text-navy-900">
                          {item.waste_name}
                        </h3>
                      </div>
                      <StatusBadge
                        value={
                          item.recycling_classification === "Recyclable"
                            ? "resolved"
                            : item.recycling_classification === "Non-Recyclable"
                              ? "rejected"
                              : "under_review"
                        }
                      />
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                      <div>
                        <span className="text-slate-400">Class</span>
                        <div className="font-semibold text-slate-800">
                          {item.recycling_classification}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400">Material</span>
                        <div className="font-semibold text-slate-800">
                          {item.material_type}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400">Condition</span>
                        <div className="font-semibold text-slate-800">
                          {item.condition}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400">Confidence</span>
                        <div className="font-semibold text-emerald-700">
                          {Math.round(item.confidence * 100)}%
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-600">
                      {item.disposal_guidance}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

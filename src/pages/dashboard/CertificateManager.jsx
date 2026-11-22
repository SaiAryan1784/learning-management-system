import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/api";
import toastr from "toastr";
import { PageHeader, Card, Button, Badge, Modal, EmptyState, SkeletonCard } from "../../components/ui";
import FilePreview from "../../components/lesson/FilePreview";
import { onFilePick } from "../../utils/fileInput";
import { useAuth } from "../../auth/AuthContext";
import { certificateCapabilities } from "../../auth/access";
import { downloadStaffCertificates } from "../../utils/downloadCertificates";
import { toAbsoluteUrl } from "../../utils/fileUrl";
import CertificatePreview, {
  CertificatePrintStyles,
  resolveCertDesign,
} from "../../components/certificates/CertificatePreview";


const inputClass =
  "w-full px-3.5 py-2.5 border border-brand-border rounded-lg text-sm text-brand-text placeholder-brand-muted bg-white focus:outline-none focus:ring-2 focus:ring-emerald focus:border-transparent";

const STATUS_TONE = { active: "success", expired: "warning", revoked: "danger", renewed: "neutral" };
const STATUS_FILTERS = ["all", "active", "expired", "revoked"];
const STAFF_STATES = [
  { v: "all", label: "All staff" },
  { v: "current", label: "Current staff" },
  { v: "removed", label: "Removed staff" },
];

const emptyDesign = {
  enabled: true,
  mode: "template",
  designUrl: "",
  designType: "image",
  title: "Certificate of Completion",
  signatoryName: "",
  signatoryRole: "",
  logoUrl: "",
};

export default function CertificateManager() {
  const { hasPermission } = useAuth();
  // Issuers and designers get the full console; Franchise Owners and Managers
  // get the Issued list read-only (view + download) for their own locations.
  // canDesign (canDesignTemplate) mirrors PERM.settingsUpdate — it gates every
  // navigate() to /dashboard/certificates/setup below.
  const { canIssue, canRevoke, canEditDesigns, canDesignTemplate: canDesign, canDownloadAll } =
    certificateCapabilities(hasPermission);
  const navigate = useNavigate();
  const [view, setView] = useState("issued"); // issued | designs
  const [certificates, setCertificates] = useState([]);
  const [staff, setStaff] = useState([]);
  const [courses, setCourses] = useState([]);
  // Paths carry their own certificate too — a learner earns it once every course
  // in the path is complete — and it was impossible to configure from here.
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  // all | current | removed. Removed people keep their certificates; this is
  // how head office finds and downloads them after someone leaves.
  const [staffState, setStaffState] = useState("all");
  const [downloadingId, setDownloadingId] = useState(null);
  const [issueOpen, setIssueOpen] = useState(false);
  const [issueForm, setIssueForm] = useState({ staffId: "", courseId: "" });
  const [issuing, setIssuing] = useState(false);

  // Backfill — staff who earned a certificate before certificates were switched
  // on. Issuance only ever fires on a learner action, so without this they are
  // invisible and stay uncertified forever.
  const [eligible, setEligible] = useState([]);
  const [selected, setSelected] = useState(() => new Set());
  const [bulkIssuing, setBulkIssuing] = useState(false);

  // Design editing
  const [designCourse, setDesignCourse] = useState(null);
  const [designForm, setDesignForm] = useState(emptyDesign);
  const [savingDesign, setSavingDesign] = useState(false);
  const [uploadingDesign, setUploadingDesign] = useState(false);
  const [templateConfigured, setTemplateConfigured] = useState(true);
  // The org-wide certificate defaults, needed to render an issued certificate
  // exactly as its recipient sees it.
  const [orgCert, setOrgCert] = useState({});
  const [viewCert, setViewCert] = useState(null);

  const load = async () => {
    try {
      const [certRes, staffRes, courseRes, pathRes, eligibleRes] = await Promise.all([
        api.get("/certificates/org", { params: staffState === "all" ? {} : { staffState } }),
        api.get("/staff").catch(() => ({ data: { staff: [] } })),
        api.get("/courses").catch(() => ({ data: { courses: [] } })),
        api.get("/paths").catch(() => ({ data: { paths: [] } })),
        // Only issuers have a backfill list; for anyone else the call is a certain 403.
        canIssue
          ? api.get("/certificates/eligible").catch(() => ({ data: { eligible: [] } }))
          : Promise.resolve({ data: { eligible: [] } }),
      ]);
      setCertificates(certRes.data.certificates || []);
      setEligible(eligibleRes.data.eligible || []);
      setStaff((staffRes.data.staff || []).filter((s) => s.inviteStatus === "accepted"));
      setCourses(courseRes.data.courses || []);
      setPaths(pathRes.data.paths || []);
      // Has the org configured its default certificate template yet?
      api
        .get("/organization/settings")
        .then((r) => {
          const c = r.data.organization?.certificateSettings || {};
          setOrgCert(c);
          setTemplateConfigured(!!(c.templateUrl || c.logoUrl || c.signatoryName));
        })
        .catch(() => {});
    } catch {
      toastr.error("Failed to load certificates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [staffState]);

  const filtered = certificates.filter((c) => statusFilter === "all" || c.status === statusFilter);

  // One row per removed person, for the "Former staff" table.
  const formerStaff = (() => {
    if (staffState !== "removed") return [];
    const byId = new Map();
    for (const c of certificates) {
      const id = c.staff?.id;
      if (!id) continue;
      const row = byId.get(id) || { id, name: c.staff.name, email: c.staff.email, removedAt: c.staff.removedAt, count: 0 };
      row.count += 1;
      byId.set(id, row);
    }
    return [...byId.values()];
  })();

  const handleDownloadAll = async (staffId) => {
    try {
      setDownloadingId(staffId);
      await downloadStaffCertificates(staffId);
    } catch (err) {
      toastr.error(err.message);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleIssue = async () => {
    if (!issueForm.staffId || !issueForm.courseId) return toastr.warning("Select a staff member and a course");
    try {
      setIssuing(true);
      await api.post("/certificates/issue", issueForm);
      toastr.success("Certificate issued");
      setIssueOpen(false);
      setIssueForm({ staffId: "", courseId: "" });
      await load();
    } catch (err) {
      toastr.error(err.response?.data?.message || "Could not issue certificate");
    } finally {
      setIssuing(false);
    }
  };

  const handleRevoke = async (cert) => {
    if (!window.confirm(`Revoke this certificate for ${cert.staff?.name || "this staff member"}?`)) return;
    try {
      await api.post(`/certificates/${cert._id}/revoke`);
      toastr.success("Certificate revoked");
      await load();
    } catch (err) {
      toastr.error(err.response?.data?.message || "Revoke failed");
    }
  };

  const staffName = (s) => s.name || s.user?.name || s.email || "Unknown";

  /* ── Design editing ── */

  const openDesign = async (item) => {
    setDesignCourse(item);
    setDesignForm(emptyDesign); // optimistic; replaced once detail loads
    try {
      const res = await api.get(
        item.kind === "path" ? `/paths/${item._id}` : `/courses/${item._id}`,
      );
      const c = (res.data.course || res.data.path || res.data).certificate || {};
      setDesignForm({
        enabled: c.enabled ?? true,
        mode: c.mode || "template",
        designUrl: c.designUrl || "",
        designType: c.designType || "image",
        title: c.title || "Certificate of Completion",
        signatoryName: c.signatoryName || "",
        signatoryRole: c.signatoryRole || "",
        logoUrl: c.logoUrl || "",
      });
    } catch {
      toastr.error("Failed to load certificate settings");
    }
  };

  const setDesign = (patch) => setDesignForm((p) => ({ ...p, ...patch }));

  const handleDesignUpload = async (file) => {
    if (!file) return;
    const isPdf = file.type === "application/pdf";
    const fd = new FormData();
    fd.append("file", file);
    try {
      setUploadingDesign(true);
      const res = await api.post(`/uploads/lessons/file/${isPdf ? "document" : "image"}`, fd);
      setDesign({ designUrl: res.data.publicUrl, designType: isPdf ? "pdf" : "image" });
      toastr.success("Design uploaded");
    } catch {
      toastr.error("Upload failed");
    } finally {
      setUploadingDesign(false);
    }
  };

  const saveDesign = async () => {
    try {
      setSavingDesign(true);
      await api.put(
        designCourse.kind === "path"
          ? `/paths/${designCourse._id}`
          : `/courses/${designCourse._id}`,
        { certificate: designForm },
      );
      toastr.success("Certificate design saved");
      setDesignCourse(null);
      await load();
    } catch (err) {
      toastr.error(err.response?.data?.message || "Save failed");
    } finally {
      setSavingDesign(false);
    }
  };

  const rowKey = (r) => `${r.courseId}:${r.staffId}`;

  const toggleRow = (r) => {
    setSelected((prev) => {
      const next = new Set(prev);
      const k = rowKey(r);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((prev) =>
      prev.size === eligible.length ? new Set() : new Set(eligible.map(rowKey)),
    );
  };

  const handleBulkIssue = async () => {
    const pairs = eligible
      .filter((r) => selected.has(rowKey(r)))
      .map((r) => ({ staffId: r.staffId, courseId: r.courseId }));
    if (pairs.length === 0) return;

    if (
      !window.confirm(
        `Issue ${pairs.length} certificate${pairs.length === 1 ? "" : "s"}? Each person is notified.`,
      )
    ) {
      return;
    }

    try {
      setBulkIssuing(true);
      const res = await api.post("/certificates/issue-bulk", { pairs });
      const { issuedCount = 0, skippedCount = 0 } = res.data || {};
      toastr.success(res.data?.message || "Certificates issued");
      // Anything skipped was stale or no longer qualifies — say so rather than
      // reporting a clean success the numbers don't support.
      if (skippedCount > 0) {
        toastr.warning(
          `${skippedCount} skipped — they no longer qualify or already hold one.`,
        );
      }
      if (issuedCount > 0) setView("issued");
      setSelected(new Set());
      await load();
    } catch (err) {
      toastr.error(
        err.response?.data?.error || err.response?.data?.message || "Bulk issue failed",
      );
    } finally {
      setBulkIssuing(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={canIssue ? "Manage Certificates" : "Team Certificates"}
        subtitle={
          canIssue
            ? "Issued certificates, and the certificate design for each course and path"
            : "Certificates earned by the people at your location — open one to view or download it"
        }
      >
        {canDesign && (
          <Button
            variant="ghost"
            size="sm"
            className="!text-white !border-white/20 hover:!bg-white/10"
            leadingIcon={<i className="fa-solid fa-sliders text-xs" />}
            onClick={() => navigate("/dashboard/certificates/setup")}
          >
            Template Setup
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="!text-white !border-white/20 hover:!bg-white/10"
          leadingIcon={<i className="fa-solid fa-arrow-left text-xs" />}
          onClick={() => navigate("/dashboard/certificates")}
        >
          Back
        </Button>
      </PageHeader>

      {!templateConfigured && canDesign && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3">
          <p className="text-sm text-amber-800">
            <i className="fa-solid fa-triangle-exclamation mr-2" />
            No certificate template set up yet — courses will use the built-in default.
          </p>
          {canDesign && (
            <button
              className="text-sm font-semibold text-amber-900 hover:underline whitespace-nowrap"
              onClick={() => navigate("/dashboard/certificates/setup")}
            >
              Configure template →
            </button>
          )}
        </div>
      )}

      {/* View tabs */}
      {(() => {
        const tabs = [
          { v: "issued", label: "Issued", icon: "fa-certificate", show: true },
          { v: "eligible", label: `Ready to Issue${eligible.length ? ` (${eligible.length})` : ""}`, icon: "fa-user-check", show: canIssue },
          { v: "designs", label: "Certificate Designs", icon: "fa-palette", show: canEditDesigns },
        ].filter((t) => t.show);
        return tabs.length > 1 ? (
          <div className="flex items-center gap-1 bg-canvas border border-brand-border rounded-lg p-1 w-fit">
            {tabs.map((t) => (
              <button
                key={t.v}
                onClick={() => setView(t.v)}
                className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${view === t.v ? "bg-surface text-brand-text shadow-soft" : "text-brand-muted hover:text-brand-text"}`}
              >
                <i className={`fa-solid ${t.icon} mr-1.5 text-xs`} />
                {t.label}
              </button>
            ))}
          </div>
        ) : null;
      })()}

      {/* ── ISSUED ── */}
      {view === "issued" && (
        <>
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1 bg-canvas border border-brand-border rounded-lg p-1">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-md text-sm font-semibold capitalize transition-colors ${statusFilter === s ? "bg-surface text-brand-text shadow-soft" : "text-brand-muted hover:text-brand-text"}`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 bg-canvas border border-brand-border rounded-lg p-1">
              {STAFF_STATES.map((s) => (
                <button
                  key={s.v}
                  onClick={() => setStaffState(s.v)}
                  className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${staffState === s.v ? "bg-surface text-brand-text shadow-soft" : "text-brand-muted hover:text-brand-text"}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {canIssue && (
              <Button variant="primary" size="sm" leadingIcon={<i className="fa-solid fa-plus text-xs" />} onClick={() => setIssueOpen(true)}>
                Issue Certificate
              </Button>
            )}
          </div>

          {!loading && formerStaff.length > 0 && (
            <Card padded={false} className="overflow-x-auto">
              <h2 className="px-4 pt-4 text-sm font-semibold text-brand-text uppercase tracking-wide">Former staff</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-caption text-brand-muted border-b border-brand-border">
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Email</th>
                    <th className="px-4 py-3 font-semibold">Removed on</th>
                    <th className="px-4 py-3 font-semibold">Certificates</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {formerStaff.map((p) => (
                    <tr key={p.id} className="border-b border-brand-border last:border-0">
                      <td className="px-4 py-3 text-brand-text font-medium">{p.name || "—"}</td>
                      <td className="px-4 py-3 text-brand-muted">{p.email || "—"}</td>
                      <td className="px-4 py-3 text-brand-muted">{p.removedAt ? new Date(p.removedAt).toLocaleDateString() : "—"}</td>
                      <td className="px-4 py-3 text-brand-text">{p.count}</td>
                      <td className="px-4 py-3 text-right">
                        {canDownloadAll && (
                          <Button
                            variant="secondary"
                            size="sm"
                            loading={downloadingId === p.id}
                            leadingIcon={<i className="fa-solid fa-download text-xs" />}
                            onClick={() => handleDownloadAll(p.id)}
                          >
                            Download all
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <Card padded={false}>
              {staffState === "removed" && certificates.length === 0 ? (
                <EmptyState icon={<i className="fa-solid fa-user-slash" />} title="No removed staff" description="Certificates of people you remove will be listed here." />
              ) : (
                <EmptyState icon={<i className="fa-solid fa-certificate" />} title="No certificates" description="No certificates match this filter yet." />
              )}
            </Card>
          ) : (
            <Card padded={false} className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-caption text-brand-muted border-b border-brand-border">
                    <th className="px-4 py-3 font-semibold">Staff</th>
                    <th className="px-4 py-3 font-semibold">Course / Path</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Issued</th>
                    <th className="px-4 py-3 font-semibold">Expires</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((cert) => (
                    <tr key={cert._id} className="border-b border-brand-border last:border-0">
                      <td className="px-4 py-3 text-brand-text font-medium">
                        <span className="inline-flex items-center gap-2">
                          {cert.staff?.name || "—"}
                          {cert.staff?.removed && <Badge tone="neutral" size="sm">Removed</Badge>}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-brand-text">{cert.subject?.title || cert.course?.title || "—"}</td>
                      <td className="px-4 py-3">
                        <Badge tone={STATUS_TONE[cert.status] || "neutral"} size="sm" className="capitalize">{cert.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-brand-muted">{new Date(cert.issuedAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-brand-muted">{cert.expiresAt ? new Date(cert.expiresAt).toLocaleDateString() : "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            className="text-xs font-semibold text-emerald hover:underline"
                            onClick={() => setViewCert(cert)}
                          >
                            <i className="fa-solid fa-eye mr-1 text-[10px]" />View
                          </button>
                          {cert.status === "active" && canRevoke && (
                            <button className="text-xs font-semibold text-brand-danger hover:underline" onClick={() => handleRevoke(cert)}>
                              <i className="fa-solid fa-ban mr-1 text-[10px]" />Revoke
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}

      {/* ── DESIGNS ── */}
      {/* ── READY TO ISSUE (backfill) ── */}
      {view === "eligible" && (
        <>
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <p className="text-sm text-brand-muted max-w-2xl">
              These people finished the course and passed every quiz, but have no
              certificate — usually because they completed it before certificates
              were switched on. Issuing here awards exactly what the system would
              have awarded them at the time.
            </p>
            <Button
              variant="primary"
              size="sm"
              disabled={selected.size === 0}
              loading={bulkIssuing}
              leadingIcon={<i className="fa-solid fa-certificate text-xs" />}
              onClick={handleBulkIssue}
            >
              Issue {selected.size > 0 ? selected.size : ""} Selected
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : eligible.length === 0 ? (
            <Card padded={false}>
              <EmptyState
                icon={<i className="fa-solid fa-circle-check" />}
                title="Everyone is up to date"
                description="Nobody is waiting on a certificate they have already earned."
              />
            </Card>
          ) : (
            <Card padded={false} className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-caption text-brand-muted border-b border-brand-border">
                    <th className="px-4 py-3 w-10">
                      <input
                        type="checkbox"
                        className="accent-emerald w-4 h-4 align-middle"
                        checked={selected.size === eligible.length && eligible.length > 0}
                        onChange={toggleAll}
                        aria-label="Select all"
                      />
                    </th>
                    <th className="px-4 py-3 font-semibold">Staff</th>
                    <th className="px-4 py-3 font-semibold">Course / Path</th>
                    <th className="px-4 py-3 font-semibold">Completed</th>
                  </tr>
                </thead>
                <tbody>
                  {eligible.map((r) => {
                    const k = rowKey(r);
                    return (
                      <tr
                        key={k}
                        className="border-b border-brand-border last:border-0 hover:bg-canvas cursor-pointer"
                        onClick={() => toggleRow(r)}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            className="accent-emerald w-4 h-4 align-middle"
                            checked={selected.has(k)}
                            onChange={() => toggleRow(r)}
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Select ${r.staffName || "staff member"}`}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-brand-text">{r.staffName || "—"}</p>
                          <p className="text-caption text-brand-muted">{r.staffEmail || ""}</p>
                        </td>
                        <td className="px-4 py-3 text-brand-text">{r.courseTitle || "—"}</td>
                        <td className="px-4 py-3 text-brand-muted">
                          {r.completedAt ? new Date(r.completedAt).toLocaleDateString() : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          )}
        </>
      )}

      {view === "designs" && (
        loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : courses.length === 0 && paths.length === 0 ? (
          <Card padded={false}>
            <EmptyState
              icon={<i className="fa-solid fa-palette" />}
              title="Nothing to design yet"
              description="Create a course or a path first, then set its certificate here."
            />
          </Card>
        ) : (
          <Card padded={false} className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-caption text-brand-muted border-b border-brand-border">
                  <th className="px-4 py-3 font-semibold">Course / Path</th>
                  <th className="px-4 py-3 font-semibold">Certificate</th>
                  <th className="px-4 py-3 font-semibold">Design</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ...courses.map((c) => ({ ...c, kind: "course" })),
                  ...paths.map((pth) => ({ ...pth, kind: "path" })),
                ].map((c) => {
                  const cfg = c.certificate || {};
                  const enabled = cfg.enabled !== false;
                  const mode = cfg.mode || "template";
                  return (
                    <tr key={`${c.kind}-${c._id}`} className="border-b border-brand-border last:border-0">
                      <td className="px-4 py-3 text-brand-text font-medium">
                        <span className="flex items-center gap-2">
                          {c.title}
                          <Badge tone={c.kind === "path" ? "info" : "neutral"} size="sm" className="capitalize">
                            {c.kind}
                          </Badge>
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={enabled ? "success" : "neutral"} size="sm">{enabled ? "On" : "Off"}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={mode === "upload" ? "info" : "neutral"} size="sm" className="capitalize">
                          {mode === "upload" ? "Uploaded design" : "Template"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button className="text-xs font-semibold text-emerald hover:underline" onClick={() => openDesign(c)}>
                          <i className="fa-solid fa-pen mr-1 text-[10px]" />Edit design
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        )
      )}

      {/* Issue modal */}
      <CertificatePrintStyles />

      <Modal
        isOpen={!!viewCert}
        onClose={() => setViewCert(null)}
        title={viewCert ? `Certificate — ${viewCert.staff?.name || viewCert.staff?.email || ""}` : "Certificate"}
        maxWidth="max-w-2xl"
      >
        {viewCert && (
          <>
            <CertificatePreview cert={viewCert} orgCert={orgCert} />
            <div className="no-print flex justify-end gap-2 mt-4">
              <Button variant="ghost" size="sm" onClick={() => setViewCert(null)}>
                Close
              </Button>
              {(() => {
                const { isUpload, designSrc, designType } = resolveCertDesign(viewCert, orgCert);
                return isUpload && designType === "pdf" ? (
                  <a href={designSrc} target="_blank" rel="noreferrer" download>
                    <Button variant="primary" size="sm" leadingIcon={<i className="fa-solid fa-download text-xs" />}>
                      Download PDF
                    </Button>
                  </a>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    leadingIcon={<i className="fa-solid fa-download text-xs" />}
                    onClick={() => window.print()}
                  >
                    Print / Save PDF
                  </Button>
                );
              })()}
            </div>
          </>
        )}
      </Modal>

      <Modal isOpen={issueOpen} onClose={() => setIssueOpen(false)} title="Issue Certificate" maxWidth="max-w-md">
        <div className="space-y-4">
          <p className="text-caption text-brand-muted">Manually award a certificate. This bypasses the normal completion requirement.</p>
          <div>
            <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wide mb-1">Staff Member</label>
            <select className={inputClass} value={issueForm.staffId} onChange={(e) => setIssueForm((p) => ({ ...p, staffId: e.target.value }))}>
              <option value="">Select staff…</option>
              {staff.map((s) => <option key={s._id} value={s._id}>{staffName(s)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wide mb-1">Course</label>
            <select className={inputClass} value={issueForm.courseId} onChange={(e) => setIssueForm((p) => ({ ...p, courseId: e.target.value }))}>
              <option value="">Select course…</option>
              {courses.map((c) => <option key={c._id} value={c._id}>{c.title}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setIssueOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" loading={issuing} onClick={handleIssue}>Issue</Button>
          </div>
        </div>
      </Modal>

      {/* Design edit modal */}
      <Modal isOpen={!!designCourse} onClose={() => setDesignCourse(null)} title={`Certificate Design — ${designCourse?.title || ""}`} maxWidth="max-w-lg">
        <div className="space-y-4">
          <p className="text-caption text-brand-muted">
            Overrides for this course only. Anything left blank falls back to your{" "}
            {canDesign ? (
              <button className="font-semibold text-emerald hover:underline" onClick={() => navigate("/dashboard/certificates/setup")}>
                organization template
              </button>
            ) : (
              <span className="font-semibold">organization template</span>
            )}.
          </p>
          <label className="flex items-center gap-2 text-sm text-brand-text cursor-pointer">
            <input type="checkbox" className="accent-emerald w-4 h-4" checked={designForm.enabled} onChange={(e) => setDesign({ enabled: e.target.checked })} />
            Grant a certificate on completion
          </label>

          {designForm.enabled && (
            <>
              {/* Mode toggle */}
              <div className="flex items-center gap-1 bg-canvas border border-brand-border rounded-lg p-1 w-fit">
                {[
                  { v: "template", label: "Template", icon: "fa-wand-magic-sparkles" },
                  { v: "upload", label: "Upload your own", icon: "fa-cloud-arrow-up" },
                ].map((m) => (
                  <button
                    key={m.v}
                    type="button"
                    onClick={() => setDesign({ mode: m.v })}
                    className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors ${designForm.mode === m.v ? "bg-surface text-brand-text shadow-soft" : "text-brand-muted hover:text-brand-text"}`}
                  >
                    <i className={`fa-solid ${m.icon} mr-1.5 text-xs`} />
                    {m.label}
                  </button>
                ))}
              </div>

              {designForm.mode === "upload" ? (
                <div className="space-y-3">
                  <p className="text-caption text-brand-muted">
                    Upload your finished certificate design (PNG, JPG, or PDF — e.g. from Canva). Shown to every recipient as-is and downloadable.
                  </p>
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-brand-border text-xs font-semibold text-brand-text cursor-pointer hover:border-emerald/50 w-fit">
                    <i className="fa-solid fa-cloud-arrow-up text-icon" />
                    {designForm.designUrl ? "Replace design" : "Upload design"}
                    <input type="file" accept="image/*,.pdf,application/pdf" className="hidden" onChange={onFilePick(handleDesignUpload)} />
                  </label>
                  {uploadingDesign ? (
                    <div className="flex items-center gap-2 rounded-lg border border-brand-border bg-canvas px-3 py-6 text-xs text-brand-muted">
                      <i className="fa-solid fa-spinner fa-spin" /> Uploading…
                    </div>
                  ) : designForm.designUrl ? (
                    <FilePreview
                      src={toAbsoluteUrl(designForm.designUrl)}
                      fileName="Certificate design"
                      height={260}
                    />
                  ) : null}
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wide mb-1">Certificate Title</label>
                    <input className={inputClass} value={designForm.title} onChange={(e) => setDesign({ title: e.target.value })} placeholder="Certificate of Completion" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wide mb-1">Signatory Name</label>
                      <input className={inputClass} value={designForm.signatoryName} onChange={(e) => setDesign({ signatoryName: e.target.value })} placeholder="e.g. Jane Smith" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wide mb-1">Signatory Role</label>
                      <input className={inputClass} value={designForm.signatoryRole} onChange={(e) => setDesign({ signatoryRole: e.target.value })} placeholder="e.g. Training Director" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-brand-muted uppercase tracking-wide mb-1">Logo URL (optional)</label>
                    <input className={inputClass} value={designForm.logoUrl} onChange={(e) => setDesign({ logoUrl: e.target.value })} placeholder="https://… or /images/your-logo.png" />
                  </div>
                </div>
              )}
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setDesignCourse(null)}>Cancel</Button>
            <Button variant="primary" size="sm" loading={savingDesign} onClick={saveDesign}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

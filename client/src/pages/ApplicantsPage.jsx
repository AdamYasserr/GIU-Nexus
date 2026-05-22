import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getJobApplicants, updateApplicationStatus } from "../services/applicationService";
import { getJobById } from "../services/jobService";
import StatusBadge from "../components/applications/StatusBadge";

// ── Icons ──────────────────────────────────────────────────────────────────
function ArrowLeftIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
  );
}
function UserIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  );
}
function ExclamationIcon() {
  return (
    <svg className="w-8 h-8 text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  );
}

// ── Status actions a recruiter can take ───────────────────────────────────
const STATUS_ACTIONS = [
  { value: "reviewed",    label: "Mark Reviewed",  style: "bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200" },
  { value: "shortlisted", label: "Shortlist",       style: "bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200" },
  { value: "accepted",    label: "Accept",          style: "bg-green-50 text-green-700 hover:bg-green-100 border-green-200" },
  { value: "rejected",    label: "Reject",          style: "bg-red-50 text-red-600 hover:bg-red-100 border-red-200" },
];

// ── Skeleton ───────────────────────────────────────────────────────────────
function ApplicantSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 animate-pulse flex gap-4">
      <div className="w-10 h-10 rounded-xl bg-slate-200 shrink-0" />
      <div className="flex-1 flex flex-col gap-2">
        <div className="h-4 w-1/3 bg-slate-200 rounded-md" />
        <div className="h-3 w-1/4 bg-slate-100 rounded-md" />
        <div className="flex gap-1.5 mt-1">
          {[50, 60, 45].map((w) => (
            <div key={w} className="h-5 bg-slate-100 rounded-md" style={{ width: w }} />
          ))}
        </div>
      </div>
      <div className="h-6 w-20 bg-slate-100 rounded-full self-start shrink-0" />
    </div>
  );
}

// ── Format date ────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// ── Applicant card ─────────────────────────────────────────────────────────
function ApplicantCard({ application, onStatusChange, updating }) {
  const student = application.student ?? application.applicant ?? {};
  const skills  = student.skills ?? [];
  const isUpdating = updating === application._id;

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.07)] transition-all duration-200">

      {/* Top row */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-600 font-semibold shrink-0 select-none">
          {(student.name ?? student.email ?? "?").charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">{student.name ?? "Unknown"}</p>
              <p className="text-xs text-[#94A3B8]">{student.email ?? "—"}</p>
            </div>
            <StatusBadge status={application.status ?? "pending"} />
          </div>

          <p className="text-xs text-[#94A3B8] mt-1">
            Applied {formatDate(application.createdAt)}
          </p>
        </div>
      </div>

      {/* Skills */}
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {skills.slice(0, 8).map((skill) => (
            <span key={skill} className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
              {skill}
            </span>
          ))}
          {skills.length > 8 && (
            <span className="text-xs text-[#94A3B8]">+{skills.length - 8} more</span>
          )}
        </div>
      )}

      {/* Profile link */}
      {student._id && (
        <div className="mt-3">
          <Link
            to={`/profile/${student._id}`}
            className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            View Profile →
          </Link>
        </div>
      )}

      {/* Status actions */}
      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#E2E8F0]">
        {STATUS_ACTIONS.filter((a) => a.value !== application.status).map((action) => (
          <button
            key={action.value}
            onClick={() => onStatusChange(application._id, action.value)}
            disabled={isUpdating}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all
              ${action.style}
              disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isUpdating ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Updating…
              </span>
            ) : action.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function ApplicantsPage() {
  const { id: jobId } = useParams();
  const navigate      = useNavigate();

  const [applicants,  setApplicants]  = useState([]);
  const [job,         setJob]         = useState(null);
  const [pageStatus,  setPageStatus]  = useState("loading");
  const [errorMsg,    setErrorMsg]    = useState("");
  const [updating,    setUpdating]    = useState(null); // applicationId being updated
  const [filter,      setFilter]      = useState("All");
  const [retryCount,  setRetryCount]  = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setPageStatus("loading");
      setErrorMsg("");
      try {
        const [applicantsData, jobData] = await Promise.all([
          getJobApplicants(jobId),
          getJobById(jobId).catch(() => null),
        ]);
        if (!cancelled) {
          setApplicants(Array.isArray(applicantsData) ? applicantsData : []);
          if (jobData) setJob(jobData?.data ?? jobData?.job ?? jobData);
          setPageStatus("success");
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err.response?.data?.message || err.message || "Failed to load applicants.");
          setPageStatus("error");
        }
      }
    };

    load();
    return () => { cancelled = true; };
  }, [jobId, retryCount]);

  const handleStatusChange = async (applicationId, newStatus) => {
    setUpdating(applicationId);
    try {
      await updateApplicationStatus(applicationId, newStatus);
      setApplicants((prev) =>
        prev.map((a) => a._id === applicationId ? { ...a, status: newStatus } : a)
      );
    } catch (err) {
      console.error("Failed to update status:", err.message);
    } finally {
      setUpdating(null);
    }
  };

  const STATUS_FILTERS = ["All", "pending", "reviewed", "shortlisted", "accepted", "rejected"];

  const displayed = filter === "All"
    ? applicants
    : applicants.filter((a) => (a.status ?? "pending") === filter);

  const countFor = (s) => s === "All"
    ? applicants.length
    : applicants.filter((a) => (a.status ?? "pending") === s).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7">

          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm text-[#475569] hover:text-blue-600 transition-colors mb-4"
          >
            <ArrowLeftIcon />
            Back
          </button>

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">Applicants</h1>
              {job && (
                <p className="text-sm text-[#475569] mt-1">
                  {job.title}
                  {job.company && <span className="text-[#94A3B8]"> · {job.company}</span>}
                </p>
              )}
              {pageStatus === "success" && (
                <p className="text-xs text-[#94A3B8] mt-1">
                  {applicants.length} applicant{applicants.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>
          </div>

          {/* Status filter tabs */}
          {pageStatus === "success" && applicants.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-5">
              {STATUS_FILTERS.map((s) => {
                const count = countFor(s);
                if (s !== "All" && count === 0) return null;
                return (
                  <button
                    key={s}
                    onClick={() => setFilter(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors duration-150
                      ${filter === s
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-[#475569] border-[#E2E8F0] hover:border-blue-300 hover:text-blue-600"}`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                    <span className={`ml-1.5 ${filter === s ? "opacity-75" : "text-[#94A3B8]"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────────── */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Loading */}
        {pageStatus === "loading" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => <ApplicantSkeleton key={i} />)}
          </div>
        )}

        {/* Error */}
        {pageStatus === "error" && (
          <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
              <ExclamationIcon />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] mb-1">Failed to load applicants</h3>
              <p className="text-sm text-[#475569] max-w-sm">{errorMsg}</p>
            </div>
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {pageStatus === "success" && applicants.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <UserIcon className="w-8 h-8 text-slate-300" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] mb-1">No applicants yet</h3>
              <p className="text-sm text-[#475569] max-w-xs">Applications will appear here once students apply.</p>
            </div>
          </div>
        )}

        {/* Filtered empty */}
        {pageStatus === "success" && applicants.length > 0 && displayed.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <p className="text-sm text-[#475569]">No {filter} applicants.</p>
            <button onClick={() => setFilter("All")} className="text-sm text-blue-600 hover:underline font-medium">
              Show all
            </button>
          </div>
        )}

        {/* Grid */}
        {pageStatus === "success" && displayed.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {displayed.map((app) => (
              <ApplicantCard
                key={app._id}
                application={app}
                onStatusChange={handleStatusChange}
                updating={updating}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
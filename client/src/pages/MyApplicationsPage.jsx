import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyApplications } from "../services/applicationService";
import StatusBadge from "../components/applications/StatusBadge";

// ── Icons ──────────────────────────────────────────────────────────────────
function BriefcaseIcon({ className = "w-8 h-8" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.073a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-4.073M16.5 9.75V6.75A2.25 2.25 0 0014.25 4.5h-4.5A2.25 2.25 0 007.5 6.75v3M3.75 14.15h16.5" />
    </svg>
  );
}
function LocationIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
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

// ── Skeleton card ──────────────────────────────────────────────────────────
function ApplicationSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 flex gap-4 animate-pulse">
      <div className="w-11 h-11 rounded-xl bg-slate-200 shrink-0" />
      <div className="flex-1 flex flex-col gap-2.5">
        <div className="h-4 w-1/2 bg-slate-200 rounded-md" />
        <div className="h-3 w-1/3 bg-slate-100 rounded-md" />
        <div className="flex gap-2 mt-1">
          <div className="h-5 w-20 bg-slate-100 rounded-full" />
          <div className="h-5 w-24 bg-slate-100 rounded-full" />
        </div>
      </div>
      <div className="h-6 w-20 bg-slate-100 rounded-full self-start" />
    </div>
  );
}

// ── Empty state ────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
      <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center">
        <BriefcaseIcon className="w-10 h-10 text-blue-300" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-[#0F172A] mb-1">No applications yet</h3>
        <p className="text-sm text-[#475569] max-w-xs">
          Start applying to jobs and track all your applications here.
        </p>
      </div>
      <Link
        to="/jobs"
        className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
      >
        Browse Jobs
      </Link>
    </div>
  );
}

// ── Format date ────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// ── Application card ───────────────────────────────────────────────────────
function ApplicationCard({ application }) {
  const navigate = useNavigate();
  const job = application.job ?? application;
  const jobId = job._id ?? application.jobId;

  return (
    <div className="group bg-white rounded-2xl border border-[#E2E8F0] p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.08)] hover:border-blue-200 transition-all duration-200">

      {/* Company avatar */}
      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 font-bold text-base shrink-0 select-none">
        {(job.company ?? "?").charAt(0)}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-[#0F172A] truncate group-hover:text-blue-600 transition-colors">
          {job.title ?? "Untitled Role"}
        </h3>
        <p className="text-xs text-[#475569] mt-0.5">{job.company ?? "—"}</p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
          {job.location && (
            <span className="inline-flex items-center gap-1 text-xs text-[#94A3B8]">
              <LocationIcon />
              {job.location}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-[#94A3B8]">
            <CalendarIcon />
            Applied {formatDate(application.createdAt)}
          </span>
          {job.category && (
            <span className="text-xs text-[#94A3B8]">{job.category}</span>
          )}
        </div>
      </div>

      {/* Right side: status + action */}
      <div className="flex sm:flex-col items-center sm:items-end gap-3 shrink-0">
        <StatusBadge status={application.status ?? "pending"} />
        {jobId && (
          <button
            onClick={() => navigate(`/jobs/${jobId}`)}
            className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors whitespace-nowrap"
          >
            View Job →
          </button>
        )}
      </div>
    </div>
  );
}

// ── Status filter tabs ─────────────────────────────────────────────────────
const STATUS_FILTERS = ["All", "pending", "reviewed", "shortlisted", "accepted", "rejected"];

// ── Main Page ──────────────────────────────────────────────────────────────
export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [status,       setStatus]       = useState("loading");
  const [errorMsg,     setErrorMsg]     = useState("");
  const [filter,       setFilter]       = useState("All");
  const [retryCount,   setRetryCount]   = useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setStatus("loading");
      setErrorMsg("");
      try {
        const data = await getMyApplications();
        if (!cancelled) {
          setApplications(Array.isArray(data) ? data : []);
          setStatus("success");
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err.response?.data?.message || err.message || "Failed to load applications.");
          setStatus("error");
        }
      }
    };

    load();
    return () => { cancelled = true; };
  }, [retryCount]);

  const displayed = filter === "All"
    ? applications
    : applications.filter((a) => (a.status ?? "pending") === filter);

  const countFor = (s) => s === "All"
    ? applications.length
    : applications.filter((a) => (a.status ?? "pending") === s).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">My Applications</h1>
              <p className="mt-1 text-sm text-[#475569]">
                {status === "success"
                  ? `${applications.length} application${applications.length !== 1 ? "s" : ""} submitted`
                  : "Track your job applications"}
              </p>
            </div>
            <Link
              to="/jobs"
              className="shrink-0 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse Jobs
            </Link>
          </div>

          {/* Status filter tabs */}
          {status === "success" && applications.length > 0 && (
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
                    <span className={`ml-1.5 text-xs ${filter === s ? "opacity-75" : "text-[#94A3B8]"}`}>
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Loading */}
        {status === "loading" && (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 5 }).map((_, i) => <ApplicationSkeleton key={i} />)}
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
              <ExclamationIcon />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] mb-1">Failed to load applications</h3>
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
        {status === "success" && applications.length === 0 && <EmptyState />}

        {/* Filtered empty */}
        {status === "success" && applications.length > 0 && displayed.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <p className="text-sm text-[#475569]">No {filter} applications.</p>
            <button onClick={() => setFilter("All")} className="text-sm text-blue-600 hover:underline font-medium">
              Show all
            </button>
          </div>
        )}

        {/* List */}
        {status === "success" && displayed.length > 0 && (
          <div className="flex flex-col gap-4">
            {displayed.map((app) => (
              <ApplicationCard key={app._id} application={app} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
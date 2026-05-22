import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDarkMode } from "../context/DarkModeContext";
import AuthContext from "../context/AuthContext";
import { getSavedJobs, unsaveJob } from "../services/jobService";
import Toast from "../components/common/Toast";
import { Link } from "react-router-dom";

/* ─── Category badge ────────────────────────────────────── */
const CATEGORY_COLORS = {
  Frontend:    { bg: "bg-frontendBg",  text: "text-frontendText"  },
  Backend:     { bg: "bg-backendBg",   text: "text-backendText"   },
  "AI/ML":     { bg: "bg-aimlBg",      text: "text-aimlText"      },
  DevOps:      { bg: "bg-devopsBg",    text: "text-devopsText"    },
  "Data Science": { bg: "bg-dataBg",   text: "text-dataText"      },
  Default:     { bg: "bg-otherBg",     text: "text-otherText"     },
};

function CategoryBadge({ category }) {
  const c = CATEGORY_COLORS[category] || CATEGORY_COLORS.Default;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
      {category || "General"}
    </span>
  );
}

/* ─── Skeleton ──────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 flex flex-col gap-3 animate-pulse">
      <div className="flex justify-between">
        <div className="flex gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-700" />
          <div className="flex flex-col gap-2">
            <div className="w-40 h-4 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="w-28 h-3 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        </div>
        <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-xl" />
      </div>
      <div className="flex gap-2 mt-1">
        <div className="w-20 h-5 bg-slate-200 dark:bg-slate-700 rounded-full" />
        <div className="w-16 h-5 bg-slate-200 dark:bg-slate-700 rounded-full" />
      </div>
      <div className="flex gap-2 mt-1">
        <div className="flex-1 h-8 bg-slate-200 dark:bg-slate-700 rounded-xl" />
        <div className="flex-1 h-8 bg-slate-200 dark:bg-slate-700 rounded-xl" />
      </div>
    </div>
  );
}

/* ─── Saved Job Card ────────────────────────────────────── */
function SavedJobCard({ job, onRemove, removing }) {
  const navigate = useNavigate();
  return (
    <div className={`group bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 flex flex-col gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ${removing ? "opacity-40 scale-95" : ""}`}>

      {/* Top */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 cursor-pointer" onClick={() => navigate(`/jobs/${job._id}`)}>
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-950 dark:to-indigo-950 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm shrink-0">
            {job.company?.charAt(0) || "?"}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white group-hover:text-blue-600 transition-colors line-clamp-1">
              {job.title}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">{job.company}</p>
          </div>
        </div>

        {/* Remove button */}
        <button
          onClick={() => onRemove(job._id)}
          disabled={removing}
          title="Remove from saved"
          className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-300 hover:bg-red-50 hover:text-red-400 dark:hover:bg-red-950 dark:hover:text-red-400 transition-all shrink-0"
        >
          {removing ? (
            <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 3H7a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2z" />
            </svg>
          )}
        </button>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-2">
        <CategoryBadge category={job.category} />
        {job.type && (
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0H8m8 0a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2" />
            </svg>
            {job.type}
          </span>
        )}
        {job.location && (
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {job.location}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-auto">
        <button
          onClick={() => navigate(`/jobs/${job._id}`)}
          className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all"
        >
          View Details
        </button>
        <button
          onClick={() => onRemove(job._id)}
          disabled={removing}
          className="flex-1 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-red-300 hover:text-red-500 text-xs font-semibold transition-all"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

/* ─── Empty State ───────────────────────────────────────── */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
        <svg className="w-10 h-10 text-slate-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 3H7a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2z" />
        </svg>
      </div>
      <div className="text-center">
        <h3 className="text-base font-semibold text-slate-700 dark:text-slate-200 mb-1">No saved jobs yet</h3>
        <p className="text-sm text-slate-400 max-w-xs">Browse jobs and click the bookmark icon to save them here for later.</p>
      </div>
      <Link to="/jobs"
        className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all"
        style={{ textDecoration: "none" }}>
        Browse Jobs
      </Link>
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────── */
export default function SavedJobsPage() {
  const { isDarkMode } = useDarkMode();
  useContext(AuthContext);

  const [jobs, setJobs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [removing, setRemoving] = useState(new Set());
  const [toast, setToast]       = useState(null);
  const [search, setSearch]     = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getSavedJobs();
        setJobs(Array.isArray(data) ? data : []);
      } catch {
        setToast({ msg: "Failed to load saved jobs", type: "error" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleRemove = async (jobId) => {
    // Optimistic remove
    setJobs(prev => prev.filter(j => j._id !== jobId));
    setRemoving(prev => new Set(prev).add(jobId));
    try {
      await unsaveJob(jobId);
      setToast({ msg: "Job removed from saved", type: "success" });
    } catch {
      // Revert
      setToast({ msg: "Failed to remove job", type: "error" });
    } finally {
      setRemoving(prev => { const n = new Set(prev); n.delete(jobId); return n; });
    }
  };

  const filtered = jobs.filter(j =>
    !search ||
    j.title?.toLowerCase().includes(search.toLowerCase()) ||
    j.company?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`min-h-screen ${isDarkMode ? "dark bg-gray-950" : "bg-slate-50"}`}>
      <div className="max-w-6xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-bold text-slate-800 dark:text-white">Saved Jobs</h1>
            <p className="text-sm text-slate-400 mt-1">
              {loading ? "Loading…" : `${jobs.length} job${jobs.length !== 1 ? "s" : ""} saved`}
            </p>
          </div>

          {/* Search */}
          {!loading && jobs.length > 0 && (
            <div className="relative">
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search saved jobs…"
                className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-300 outline-none focus:border-blue-400 transition-all w-56"
              />
            </div>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(job => (
              <SavedJobCard
                key={job._id}
                job={job}
                onRemove={handleRemove}
                removing={removing.has(job._id)}
              />
            ))}
          </div>
        )}
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
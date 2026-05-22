import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getJobs, saveJob } from "../services/jobService";
import JobCard from "../components/jobs/JobCard";
import JobCardSkeleton from "../components/jobs/JobCardSkeleton";

// ── Constants ──────────────────────────────────────────────────────────────
const CATEGORIES = ["All", "Frontend", "Backend", "AI/ML", "DevOps", "Data Engineering"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "title",  label: "Title A–Z" },
];

// ── Icons ──────────────────────────────────────────────────────────────────
function SearchIcon() {
  return (
    <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <circle cx="11" cy="11" r="8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
    </svg>
  );
}

function BriefcaseIcon() {
  return (
    <svg className="w-8 h-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.073a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-4.073M16.5 9.75V6.75A2.25 2.25 0 0014.25 4.5h-4.5A2.25 2.25 0 007.5 6.75v3M3.75 14.15h16.5" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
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

// ── Sort helper ────────────────────────────────────────────────────────────
function applySort(jobs, key) {
  return [...jobs].sort((a, b) => {
    if (key === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
    if (key === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    if (key === "title")  return (a.title ?? "").localeCompare(b.title ?? "");
    return 0;
  });
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function JobsPage() {
  const navigate = useNavigate();

  const [jobs,     setJobs]     = useState([]);
  const [status,   setStatus]   = useState("loading"); // loading | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [search,   setSearch]   = useState("");
  const [category, setCategory] = useState("All");
  const [sortKey,  setSortKey]  = useState("newest");
  const [retryCount, setRetryCount] = useState(0);

  // Fetch ────────────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setStatus("loading");
      setErrorMsg("");
      try {
        const data = await getJobs();
        if (!cancelled) {
          // Accept { jobs:[...] } or { data:[...] } or bare array
          const list = Array.isArray(data)
            ? data
            : (data.jobs ?? data.data ?? []);
          setJobs(list);
          setStatus("success");
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err.response?.data?.message || err.message || "Failed to load jobs.");
          setStatus("error");
        }
      }
    };

    load();
    return () => { cancelled = true; };
  }, [retryCount]);

  // Derived list ─────────────────────────────────────────────────────────
  const displayJobs = useMemo(() => {
    let result = jobs;

    if (category !== "All") {
      result = result.filter((j) => j.category === category);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (j) =>
          j.title?.toLowerCase().includes(q) ||
          j.company?.toLowerCase().includes(q) ||
          j.requirements?.some?.((s) => s.toLowerCase().includes(q)) ||
          j.description?.toLowerCase().includes(q)
      );
    }

    return applySort(result, sortKey);
  }, [jobs, category, search, sortKey]);

  // Handlers ─────────────────────────────────────────────────────────────
  const handleSaveToggle = async (jobId) => {
    await saveJob(jobId);
  };

  const handleCardClick = (job) => {
    navigate(`/jobs/${job._id}`);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSortKey("newest");
  };

  const hasActiveFilters = search || category !== "All" || sortKey !== "newest";

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">

            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight">
                Browse Jobs
              </h1>
              <p className="mt-1 text-sm text-[#475569]">
                {status === "success"
                  ? `${displayJobs.length} of ${jobs.length} position${jobs.length !== 1 ? "s" : ""} available`
                  : "Find your next opportunity"}
              </p>
            </div>

            {/* Search bar */}
            <div className="relative w-full sm:w-72">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <SearchIcon />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs, companies, skills…"
                className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-[#E2E8F0] bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400 transition"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <XIcon />
                </button>
              )}
            </div>
          </div>

          {/* ── Filter bar ──────────────────────────────────────────── */}
          <div className="mt-5 flex flex-col sm:flex-row gap-3 sm:items-center">

            {/* Category tabs */}
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors duration-150
                    ${category === cat
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                      : "bg-white text-[#475569] border-[#E2E8F0] hover:border-blue-300 hover:text-blue-600"
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 sm:ml-auto">
              {/* Sort */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#94A3B8] whitespace-nowrap">Sort by</span>
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value)}
                  className="text-xs border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 bg-white text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              {/* Clear filters */}
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2 transition"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Loading skeletons */}
        {status === "loading" && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <JobCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
              <ExclamationIcon />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] mb-1">Failed to load jobs</h3>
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

        {/* Empty — no jobs at all */}
        {status === "success" && jobs.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <BriefcaseIcon />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] mb-1">No jobs available yet</h3>
              <p className="text-sm text-[#475569] max-w-sm">Check back soon — new positions are posted regularly.</p>
            </div>
          </div>
        )}

        {/* Empty — filters produced no results */}
        {status === "success" && jobs.length > 0 && displayJobs.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <BriefcaseIcon />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] mb-1">No results found</h3>
              <p className="text-sm text-[#475569] max-w-sm">
                Try adjusting your search or filters.
              </p>
            </div>
            <button
              onClick={clearFilters}
              className="px-5 py-2 rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-[#475569] hover:border-blue-300 hover:text-blue-600 transition"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Job grid */}
        {status === "success" && displayJobs.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {displayJobs.map((job) => (
              <div
                key={job._id}
                onClick={() => handleCardClick(job)}
                className="cursor-pointer"
              >
                <JobCard
                  job={job}
                  onApply={() => handleCardClick(job)}
                  onSaveToggle={handleSaveToggle}
                />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import api from "../services/api";
import JobCard from "../components/JobCard";

const TYPE_OPTIONS = ["full-time", "part-time", "internship"];
const CATEGORY_OPTIONS = [
  "Frontend",
  "Backend",
  "AI/ML",
  "DevOps",
  "Data Engineering",
  "Other",
];

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    keyword: "",
    location: "",
    type: "",
    status: "open",
  });

  const LIMIT = 10;
  const totalPages = Math.ceil(total / LIMIT);

  useEffect(() => {
    fetchJobs();
  }, [page]);

  async function fetchJobs() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filters.keyword) params.append("keyword", filters.keyword);
      if (filters.location) params.append("location", filters.location);
      if (filters.type) params.append("type", filters.type);
      if (filters.status) params.append("status", filters.status);
      params.append("page", page);
      params.append("limit", LIMIT);

      const res = await api.get(`/jobs?${params.toString()}`);
      setJobs(res.data.jobs);
      setTotal(res.data.total);
    } catch (err) {
      setError("Failed to load jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  }

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters({ keyword: "", location: "", type: "", status: "open" });
    setPage(1);
  }

  const hasActiveFilters = filters.type || filters.location || filters.status !== "open";

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Hero Search Bar */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <h1 className="text-[#0F172A] text-3xl font-bold mb-1">
            Browse Jobs
          </h1>
          <p className="text-[#475569] text-sm mb-6">
            {total > 0 ? `${total} positions available` : "Find your next opportunity"}
          </p>

          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 relative">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />
              <input
                type="text"
                placeholder="Job title, keyword, or company..."
                value={filters.keyword}
                onChange={(e) => handleFilterChange("keyword", e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] placeholder-[#94A3B8] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent transition"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`px-4 py-2.5 rounded-xl border text-sm font-medium flex items-center gap-2 transition-colors ${
                showFilters || hasActiveFilters
                  ? "bg-[#DBEAFE] border-[#2563EB] text-[#2563EB]"
                  : "bg-white border-[#CBD5E1] text-[#0F172A] hover:border-[#2563EB]"
              }`}
            >
              <SlidersHorizontal size={16} />
              Filters
              {hasActiveFilters && (
                <span className="bg-[#2563EB] text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  !
                </span>
              )}
            </button>
          </form>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-4 p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] flex flex-wrap gap-4">
              {/* Location */}
              <div className="flex-1 min-w-[160px]">
                <label className="block text-xs font-medium text-[#475569] mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cairo, Remote"
                  value={filters.location}
                  onChange={(e) => handleFilterChange("location", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                />
              </div>

              {/* Type */}
              <div className="flex-1 min-w-[160px]">
                <label className="block text-xs font-medium text-[#475569] mb-1.5">
                  Job Type
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => handleFilterChange("type", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                >
                  <option value="">All Types</option>
                  {TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t.charAt(0).toUpperCase() + t.slice(1).replace("-", " ")}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div className="flex-1 min-w-[160px]">
                <label className="block text-xs font-medium text-[#475569] mb-1.5">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => handleFilterChange("status", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
                >
                  <option value="">All</option>
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              {/* Clear */}
              {hasActiveFilters && (
                <div className="flex items-end">
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1.5 text-sm text-[#475569] hover:text-[#0F172A] px-3 py-2 rounded-lg hover:bg-[#E2E8F0] transition-colors"
                  >
                    <X size={14} />
                    Clear
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 animate-pulse"
              >
                <div className="flex justify-between mb-4">
                  <div>
                    <div className="h-4 bg-[#E2E8F0] rounded w-40 mb-2" />
                    <div className="h-3 bg-[#E2E8F0] rounded w-24" />
                  </div>
                  <div className="h-6 bg-[#E2E8F0] rounded-full w-20" />
                </div>
                <div className="flex gap-4">
                  <div className="h-3 bg-[#E2E8F0] rounded w-20" />
                  <div className="h-3 bg-[#E2E8F0] rounded w-20" />
                </div>
                <div className="mt-4 pt-4 border-t border-[#E2E8F0] flex justify-between">
                  <div className="h-5 bg-[#E2E8F0] rounded-full w-14" />
                  <div className="h-3 bg-[#E2E8F0] rounded w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-[#991B1B] bg-[#FEE2E2] inline-block px-6 py-3 rounded-xl text-sm font-medium">
              {error}
            </p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[#475569] text-lg font-medium">No jobs found</p>
            <p className="text-[#94A3B8] text-sm mt-1">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-sm text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                      p === page
                        ? "bg-[#2563EB] text-white"
                        : "border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-sm text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

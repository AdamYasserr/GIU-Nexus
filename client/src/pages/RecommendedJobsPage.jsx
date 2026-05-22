import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import JobCard from "../components/jobs/JobCard";
import Spinner from "../components/jobs/Spinner";
import EmptyState from "../components/jobs/EmptyState";

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------
function SparklesIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path
        fillRule="evenodd"
        d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813A3.75 3.75 0 007.466 7.89l.813-2.846A.75.75 0 019 4.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function BriefcaseIcon({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.25 14.15v4.073a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-4.073M16.5 9.75V6.75A2.25 2.25 0 0014.25 4.5h-4.5A2.25 2.25 0 007.5 6.75v3M3.75 14.15h16.5"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Sort Options
// ---------------------------------------------------------------------------
const SORT_OPTIONS = [
  { value: "match", label: "Best Match" },
  { value: "title", label: "Job Title" },
  { value: "company", label: "Company" },
];

function sortJobs(jobs, key) {
  return [...jobs].sort((a, b) => {
    if (key === "match") {
      return (b.matchScore ?? 0) - (a.matchScore ?? 0);
    }

    if (key === "title") {
      return (a.title ?? "").localeCompare(b.title ?? "");
    }

    if (key === "company") {
      return (a.company ?? "").localeCompare(b.company ?? "");
    }

    return 0;
  });
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function RecommendedJobsPage() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [sortKey, setSortKey] = useState("match");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [retryCount, setRetryCount] = useState(0);

  // -------------------------------------------------------------------------
  // Auth Guard
  // -------------------------------------------------------------------------
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  // -------------------------------------------------------------------------
  // Fetch Recommended Jobs
  // -------------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setStatus("loading");
      setErrorMsg("");

      try {
        const { data } = await api.get("/jobs/recommended");

        console.log("Recommended Jobs API:", data);

        const jobsData = Array.isArray(data)
          ? data
          : data.jobs ?? [];

        // Normalize backend score values
        const normalizedJobs = jobsData.map((job) => {
          const rawScore =
            job.matchScore ??
            job.score ??
            job.match_percentage ??
            job.match ??
            0;

          // Convert decimals like 0.4 → 40
          const normalizedScore =
            rawScore <= 1
              ? Math.round(rawScore * 100)
              : Math.round(rawScore);

          return {
            ...job,
            matchScore: normalizedScore,
          };
        });

        if (!cancelled) {
          setJobs(normalizedJobs);
          setStatus("success");
        }
      } catch (err) {
        if (!cancelled) {
          const msg =
            err.response?.data?.message ||
            err.message ||
            "Failed to load recommendations.";

          setErrorMsg(msg);
          setStatus("error");
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  // -------------------------------------------------------------------------
  // Retry
  // -------------------------------------------------------------------------
  const handleRetry = () => {
    setRetryCount((c) => c + 1);
  };

  // -------------------------------------------------------------------------
  // Apply
  // -------------------------------------------------------------------------
  const handleApply = (job) => {
    if (job.applyUrl) {
      window.open(job.applyUrl, "_blank", "noopener,noreferrer");
    } else {
      navigate(`/jobs/${job._id}`);
    }
  };

  // -------------------------------------------------------------------------
  // Save Toggle
  // -------------------------------------------------------------------------
  const handleSaveToggle = async (jobId) => {
    await api.post(`/jobs/${jobId}/save`);
  };

  // -------------------------------------------------------------------------
  // Filters
  // -------------------------------------------------------------------------
  const categories = [
    "All",
    ...new Set(jobs.map((j) => j.category).filter(Boolean)),
  ];

  const filteredJobs =
    categoryFilter === "All"
      ? jobs
      : jobs.filter((j) => j.category === categoryFilter);

  const displayJobs = sortJobs(filteredJobs, sortKey);

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex items-center gap-2 mb-2">
            <SparklesIcon className="w-5 h-5 text-blue-600" />

            <span className="text-blue-600 text-sm font-semibold uppercase">
              AI Powered
            </span>
          </div>

          <h1 className="text-3xl font-bold text-slate-900">
            Recommended Jobs
          </h1>

          <p className="mt-2 text-slate-500">
            Personalized opportunities based on your skills and profile.
          </p>

          {/* Controls */}
          {status === "success" && jobs.length > 0 && (
            <div className="mt-6 flex flex-col md:flex-row gap-3 md:items-center">
              {/* Categories */}
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1 rounded-full text-sm border transition ${
                      categoryFilter === cat
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white border-slate-200 text-slate-600 hover:border-blue-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Sort */}
              <div className="md:ml-auto">
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value)}
                  className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Body */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Loading */}
        {status === "loading" && (
          <div className="flex justify-center items-center min-h-[40vh]">
            <Spinner />
          </div>
        )}

        {/* Error */}
        {status === "error" && (
          <div className="flex flex-col items-center gap-4">
            <p className="text-red-500">{errorMsg}</p>

            <button
              onClick={handleRetry}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {status === "success" &&
          displayJobs.length === 0 && (
            <EmptyState
              icon={BriefcaseIcon}
              title="No recommendations yet"
              description="Complete your profile and skills to improve recommendations."
            />
          )}

        {/* Jobs Grid */}
        {status === "success" &&
          displayJobs.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {displayJobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  onApply={handleApply}
                  onSaveToggle={handleSaveToggle}
                />
              ))}
            </div>
          )}
      </main>
    </div>
  );
}
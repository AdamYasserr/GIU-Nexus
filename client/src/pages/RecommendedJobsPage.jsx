import { useState, useEffect } from "react";
import { getRecommendedJobs } from "../services/jobService";
import EmptyState from "../components/common/EmptyState";
import Spinner from "../components/Spinner";
import RecommendedJobCard from "../components/jobs/RecommendedJobCard";

const FloatingPill = ({ label, className }) => (
  <div
    aria-hidden="true"
    className={`absolute rounded-full px-6 py-3 text-lg font-semibold text-slate-600/80 dark:text-slate-300/70 bg-white/50 dark:bg-slate-700/40 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-sm blur-[0.5px] ${className}`}
  >
    {label}
  </div>
);

const RecommendedJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);

        const data = await getRecommendedJobs();

        setJobs(Array.isArray(data) ? data : []);

      } catch (err) {

        console.error(
          "Error fetching recommendations:",
          err
        );

        setError(
          "Failed to load personalized job recommendations."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#eef2f7] to-[#dce6f2] dark:from-slate-950 dark:to-slate-900 p-4 sm:p-8 md:p-12">

      {/* Floating background pills */}
      <FloatingPill
        label="Node"
        className="-left-8 top-24 -rotate-6 z-0"
      />

      <FloatingPill
        label="MongoDB"
        className="-right-10 bottom-20 rotate-6 z-0"
      />

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Recommended Jobs ✨
          </h1>

          <p className="mt-3 text-slate-600 dark:text-slate-400 text-lg">
            Personalized opportunities based on your profile and skills.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col justify-center items-center h-64 text-[#2563EB]">
            <Spinner size="lg" />

            <p className="text-slate-500 font-medium mt-4">
              Analyzing your profile...
            </p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 shadow-sm">
            {error}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && jobs.length === 0 && (
          <div className="bg-white/70 dark:bg-slate-900/70 rounded-3xl border border-white/20 shadow-[0_10px_40px_rgba(0,0,0,0.08)] backdrop-blur-md">
            <EmptyState
              title="No recommendations yet"
              message="Update your profile and skills to improve matching quality."
              icon="🔍"
            />
          </div>
        )}

        {/* Jobs */}
        {!loading && !error && jobs.length > 0 && (
          <div className="flex flex-col items-center gap-10">

            {jobs.map((job, index) => {

              const pct = Math.max(
                0,
                Math.min(
                  100,
                  job.matchScore ||
                    Math.round(
                      (job.score || 0) * 100
                    )
                )
              );

              const transformedJob = {
                ...job,
                companyLetter:
                  job.company?.charAt(0) || "J",

                postedAt:
                  "Posted recently",

                matchScore: pct,
              };

              return (
                <RecommendedJobCard
                  key={job._id || index}
                  job={transformedJob}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendedJobsPage;
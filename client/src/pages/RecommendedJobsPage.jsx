import { useState, useEffect } from "react";
import { getRecommendedJobs } from "../services/jobService";
import EmptyState from "../components/common/EmptyState";
import Spinner from "../components/Spinner";

const getLabel = (score) => {
  if (score >= 85) return "Excellent Match";
  if (score >= 70) return "Strong Match";
  if (score >= 55) return "Good Match";
  return "Potential Match";
};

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
        console.error("Error fetching recommendations:", err);
        setError("Failed to load personalized job recommendations. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  return <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-10 text-[#0F172A]"><div className="max-w-7xl mx-auto">
    <h1 className="text-3xl font-bold mb-2">AI Recommended Jobs ✨</h1>
    <p className="text-[#475569] mb-8">Personalized opportunities based on your profile and skills.</p>
    {loading && <div className="flex flex-col justify-center items-center h-64 text-[#2563EB]"><Spinner size="lg" /><p className="text-[#475569] font-medium mt-4">Analyzing your profile...</p></div>}
    {error && !loading && <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-200 shadow-sm">{error}</div>}
    {!loading && !error && jobs.length === 0 && <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-[0_2px_8px_rgba(0,0,0,0.05)]"><EmptyState title="No recommendations yet" message="Update your profile and skills to improve matching quality." icon="🔍" /></div>}
    {!loading && !error && jobs.length > 0 && <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{jobs.map((job) => {
      const pct = Math.max(0, Math.min(100, job.matchScore || Math.round((job.score || 0) * 100)));
      return <div key={job._id} className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm">
        <div className="flex justify-between items-start gap-3"><div><h2 className="text-xl font-semibold">{job.title}</h2><p className="text-sm text-gray-500">{job.company} • {job.location}</p></div><span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">{getLabel(pct)}</span></div>
        <div className="mt-4"><div className="flex justify-between text-sm mb-1"><span>Compatibility</span><span className="font-semibold">{pct}%</span></div><div className="h-2 w-full rounded-full bg-gray-200 overflow-hidden"><div className="h-2 bg-blue-600 transition-all duration-700" style={{ width: `${pct}%` }} /></div></div>
        <p className="mt-3 text-sm text-gray-600 line-clamp-3">{job.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">{(job.matchedSkills || []).slice(0, 6).map((skill) => <span key={`${job._id}-${skill}`} className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">Matched: {skill}</span>)}</div>
      </div>;
    })}</div>}
  </div></div>;
};

export default RecommendedJobsPage;

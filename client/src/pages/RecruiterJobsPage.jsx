import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import RecruiterEmptyState from "../components/recruiter/RecruiterEmptyState";
import RecruiterJobCard from "../components/recruiter/RecruiterJobCard";
import Toast from "../components/common/Toast";
import {
  deleteRecruiterJob,
  getRecruiterJobApplicants,
  getRecruiterJobs,
} from "../services/recruiterService";

const JobsSkeleton = () => (
  <div className="grid gap-6 lg:grid-cols-2">
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className="animate-pulse rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="mt-3 h-4 w-1/2 rounded bg-slate-200" />
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="h-12 rounded bg-slate-100" />
          <div className="h-12 rounded bg-slate-100" />
          <div className="h-12 rounded bg-slate-100" />
        </div>
      </div>
    ))}
  </div>
);

const RecruiterJobsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [applicantCounts, setApplicantCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [deletingId, setDeletingId] = useState("");
  const [toast, setToast] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const jobsData = await getRecruiterJobs();
      setJobs(Array.isArray(jobsData) ? jobsData : []);

      const counts = await Promise.all(
        (Array.isArray(jobsData) ? jobsData : []).map((job) =>
          getRecruiterJobApplicants(job._id)
            .then((applications) => [job._id, applications.length])
            .catch(() => [job._id, 0])
        )
      );
      setApplicantCounts(Object.fromEntries(counts));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load recruiter jobs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesSearch =
        !query ||
        job.title?.toLowerCase().includes(query) ||
        job.company?.toLowerCase().includes(query) ||
        job.location?.toLowerCase().includes(query);
      const matchesFilter = filter === "all" || (job.status || "open") === filter;
      return matchesSearch && matchesFilter;
    });
  }, [jobs, search, filter]);

  const handleDelete = async (job) => {
    const confirmed = window.confirm(`Delete "${job.title}"? This action cannot be undone.`);
    if (!confirmed) return;

    const previousJobs = jobs;
    setDeletingId(job._id);
    setJobs((current) => current.filter((item) => item._id !== job._id));

    try {
      await deleteRecruiterJob(job._id);
      setToast({ msg: "Job deleted", type: "success" });
    } catch (err) {
      setJobs(previousJobs);
      setToast({ msg: err.response?.data?.message || "Failed to delete job", type: "error" });
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#0F172A]">My Jobs</h1>
            <p className="mt-2 text-sm font-medium text-[#475569]">Manage your job posts and open applicant lists.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/recruiter/jobs/create"
              className="inline-flex items-center justify-center rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Create Job
            </Link>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search jobs"
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-sm outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            />
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm text-[#0F172A] shadow-sm outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {loading && <JobsSkeleton />}

        {!loading && error && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-bold text-[#0F172A]">Unable to load jobs</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">{error}</p>
            <button type="button" onClick={loadJobs} className="mt-6 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && jobs.length === 0 && (
          <RecruiterEmptyState
            title="No jobs posted yet"
            message="Create your first job post to start receiving applications."
            actionLabel="Create Your First Job"
            actionTo="/recruiter/jobs/create"
          />
        )}

        {!loading && !error && jobs.length > 0 && filteredJobs.length === 0 && (
          <RecruiterEmptyState title="No matching jobs" message="Adjust your search or filter to find a job post." />
        )}

        {!loading && !error && filteredJobs.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-2">
            {filteredJobs.map((job) => (
              <RecruiterJobCard
                key={job._id}
                job={job}
                applicantsCount={applicantCounts[job._id] || 0}
                onDelete={handleDelete}
                deleting={deletingId === job._id}
              />
            ))}
          </div>
        )}
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default RecruiterJobsPage;

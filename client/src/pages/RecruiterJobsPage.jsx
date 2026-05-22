import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import DeleteJobModal from "../components/recruiter/DeleteJobModal";
import RecruiterJobCard from "../components/recruiter/RecruiterJobCard";
import RecruiterJobStats from "../components/recruiter/RecruiterJobStats";
import RecruiterJobsEmptyState from "../components/recruiter/RecruiterJobsEmptyState";
import RecruiterJobsFilterBar from "../components/recruiter/RecruiterJobsFilterBar";
import Toast from "../components/common/Toast";
import { getRecruiterJobApplicants } from "../services/recruiterService";
import {
  deleteRecruiterJob,
  getRecruiterJobs,
} from "../services/recruiterJobService";

const JobsSkeleton = () => (
  <div className="grid gap-6 lg:grid-cols-2">
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className="animate-pulse rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
        <div className="h-5 w-2/3 rounded bg-slate-200" />
        <div className="mt-3 h-4 w-1/2 rounded bg-slate-200" />
        <div className="mt-6 grid grid-cols-4 gap-3">
          <div className="h-14 rounded bg-slate-100" />
          <div className="h-14 rounded bg-slate-100" />
          <div className="h-14 rounded bg-slate-100" />
          <div className="h-14 rounded bg-slate-100" />
        </div>
      </div>
    ))}
  </div>
);

const buildMetrics = (applications) => ({
  total: applications.length,
  pending: applications.filter((application) => (application.status || "pending") === "pending").length,
  shortlisted: applications.filter((application) => application.status === "shortlisted").length,
  accepted: applications.filter((application) => application.status === "accepted").length,
  rejected: applications.filter((application) => application.status === "rejected").length,
});

const RecruiterJobsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [jobMetrics, setJobMetrics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const jobsData = await getRecruiterJobs();
      const normalizedJobs = Array.isArray(jobsData) ? jobsData : [];
      setJobs(normalizedJobs);

      const metricsEntries = await Promise.all(
        normalizedJobs.map((job) =>
          getRecruiterJobApplicants(job._id)
            .then((applications) => [job._id, buildMetrics(Array.isArray(applications) ? applications : [])])
            .catch(() => [job._id, buildMetrics([])])
        )
      );
      setJobMetrics(Object.fromEntries(metricsEntries));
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

    return [...jobs]
      .filter((job) => {
        const matchesSearch =
          !query ||
          job.title?.toLowerCase().includes(query) ||
          job.company?.toLowerCase().includes(query);
        const matchesCategory = category === "all" || (job.category || "Other") === category;
        const matchesStatus = status === "all" || (job.status || "open") === status;
        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        const first = new Date(a.createdAt || 0).getTime();
        const second = new Date(b.createdAt || 0).getTime();
        return sort === "oldest" ? first - second : second - first;
      });
  }, [jobs, search, category, status, sort]);

  const stats = useMemo(() => {
    const metrics = Object.values(jobMetrics);
    return {
      totalJobs: jobs.length,
      activeJobs: jobs.filter((job) => (job.status || "open") === "open").length,
      totalApplicants: metrics.reduce((sum, item) => sum + (item.total || 0), 0),
      shortlistedCandidates: metrics.reduce((sum, item) => sum + (item.shortlisted || 0), 0),
      acceptedCandidates: metrics.reduce((sum, item) => sum + (item.accepted || 0), 0),
      rejectedCandidates: metrics.reduce((sum, item) => sum + (item.rejected || 0), 0),
    };
  }, [jobs, jobMetrics]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const previousJobs = jobs;
    const previousMetrics = jobMetrics;

    setDeleting(true);
    setJobs((current) => current.filter((job) => job._id !== deleteTarget._id));
    setJobMetrics((current) => {
      const next = { ...current };
      delete next[deleteTarget._id];
      return next;
    });

    try {
      await deleteRecruiterJob(deleteTarget._id);
      setToast({ msg: "Job deleted", type: "success" });
      setDeleteTarget(null);
    } catch (err) {
      setJobs(previousJobs);
      setJobMetrics(previousMetrics);
      setToast({ msg: err.response?.data?.message || "Failed to delete job", type: "error" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#0F172A]">My Jobs</h1>
            <p className="mt-2 text-sm font-medium text-[#475569]">
              Manage job posts, applicant pipelines, and hiring progress.
            </p>
          </div>
          <Link
            to="/recruiter/jobs/create"
            className="inline-flex items-center justify-center rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Create Job
          </Link>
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

        {!loading && !error && (
          <div className="space-y-6">
            <RecruiterJobStats stats={stats} />

            {jobs.length > 0 && (
              <RecruiterJobsFilterBar
                search={search}
                category={category}
                status={status}
                sort={sort}
                onSearchChange={setSearch}
                onCategoryChange={setCategory}
                onStatusChange={setStatus}
                onSortChange={setSort}
              />
            )}

            {jobs.length === 0 && (
              <RecruiterJobsEmptyState
                title="No jobs posted yet"
                message="Create your first job post to start receiving applications from GIU Nexus students."
                actionLabel="Create Your First Job"
                actionTo="/recruiter/jobs/create"
              />
            )}

            {jobs.length > 0 && filteredJobs.length === 0 && (
              <RecruiterJobsEmptyState
                title="No matching jobs"
                message="Adjust your search, category, status, or sort settings to find a job post."
              />
            )}

            {filteredJobs.length > 0 && (
              <div className="grid gap-6 lg:grid-cols-2">
                {filteredJobs.map((job) => (
                  <RecruiterJobCard
                    key={job._id}
                    job={job}
                    applicantsCount={jobMetrics[job._id]?.total || 0}
                    metrics={jobMetrics[job._id] || {}}
                    onDelete={setDeleteTarget}
                    deleting={deleting && deleteTarget?._id === job._id}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <DeleteJobModal
        open={Boolean(deleteTarget)}
        job={deleteTarget}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default RecruiterJobsPage;

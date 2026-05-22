import { useCallback, useEffect, useMemo, useState } from "react";
import AdminJobsTable from "../components/admin/AdminJobsTable";
import DeleteConfirmationModal from "../components/admin/DeleteConfirmationModal";
import Toast from "../components/common/Toast";
import { deleteAdminJob, getAdminJobs } from "../services/adminService";

const JobsSkeleton = () => (
  <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className="grid animate-pulse gap-4 border-b border-[#E2E8F0] p-6 md:grid-cols-7">
        <div className="h-4 rounded bg-slate-200 md:col-span-2" />
        <div className="h-4 rounded bg-slate-200" />
        <div className="h-4 rounded bg-slate-200" />
        <div className="h-6 rounded-full bg-slate-200" />
        <div className="h-4 rounded bg-slate-200" />
        <div className="h-4 rounded bg-slate-200" />
      </div>
    ))}
  </div>
);

const AdminJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState("");
  const [toast, setToast] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminJobs();
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load jobs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const categories = useMemo(
    () => Array.from(new Set(jobs.map((job) => job.category || "Other"))).sort(),
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesSearch =
        !query ||
        job.title?.toLowerCase().includes(query) ||
        job.company?.toLowerCase().includes(query) ||
        job.createdBy?.name?.toLowerCase().includes(query);
      const matchesCategory = category === "all" || (job.category || "Other") === category;
      return matchesSearch && matchesCategory;
    });
  }, [jobs, search, category]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const previousJobs = jobs;
    setDeletingId(deleteTarget._id);
    setJobs((current) => current.filter((job) => job._id !== deleteTarget._id));

    try {
      await deleteAdminJob(deleteTarget._id);
      setToast({ msg: "Job deleted", type: "success" });
      setDeleteTarget(null);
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0F172A]">Admin Jobs</h1>
          <p className="mt-2 text-sm font-medium text-[#475569]">Review and manage all platform job posts.</p>
        </div>

        <div className="mb-6 grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm md:grid-cols-[1fr_260px]">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search jobs, companies, or recruiters"
            className="rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          />
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100">
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        {loading && <JobsSkeleton />}

        {!loading && error && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-bold text-[#0F172A]">Unable to load jobs</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">{error}</p>
            <button type="button" onClick={loadJobs} className="mt-6 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && filteredJobs.length === 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center shadow-sm">
            <h2 className="text-lg font-bold text-[#0F172A]">No jobs found</h2>
            <p className="mt-2 text-sm text-[#475569]">Adjust your search or category filter to find jobs.</p>
          </div>
        )}

        {!loading && !error && filteredJobs.length > 0 && (
          <AdminJobsTable jobs={filteredJobs} onDelete={setDeleteTarget} deletingId={deletingId} />
        )}
      </div>

      <DeleteConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete job"
        message={`Delete ${deleteTarget?.title || "this job"}? Applications for this job will also be removed.`}
        loading={Boolean(deletingId)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default AdminJobsPage;

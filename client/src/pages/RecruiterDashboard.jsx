import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import RecruiterAnalyticsCard from "../components/recruiter/RecruiterAnalyticsCard";
import RecruiterEmptyState from "../components/recruiter/RecruiterEmptyState";
import Toast from "../components/common/Toast";
import { getRecruiterDashboardStats } from "../services/recruiterService";

const ICON_CLASS = "h-6 w-6";

const BriefcaseIcon = () => (
  <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6V5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v1m-9 4h14M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
  </svg>
);

const UsersIcon = () => (
  <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 0 0-4-4h-1M9 20H4v-2a4 4 0 0 1 4-4h1m0-4a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" />
  </svg>
);

const ClockIcon = () => (
  <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v5l3 2m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

const CheckIcon = () => (
  <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
  </svg>
);

const DashboardSkeleton = () => (
  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-5">
    {Array.from({ length: 5 }).map((_, index) => (
      <div key={index} className="animate-pulse rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
        <div className="h-4 w-24 rounded bg-slate-200" />
        <div className="mt-4 h-9 w-16 rounded bg-slate-200" />
      </div>
    ))}
  </div>
);

const RecruiterDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getRecruiterDashboardStats();
      setDashboard(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load recruiter dashboard.");
      setToast({ msg: "Failed to load recruiter dashboard", type: "error" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const cards = useMemo(() => {
    const stats = dashboard?.stats || {};
    return [
      { title: "Total Jobs", value: stats.totalJobs, icon: <BriefcaseIcon />, accentColor: "bg-blue-50 text-[#2563EB]" },
      { title: "Applicants", value: stats.totalApplicants, icon: <UsersIcon />, accentColor: "bg-cyan-50 text-cyan-600" },
      { title: "Pending", value: stats.pendingApplications, icon: <ClockIcon />, accentColor: "bg-yellow-50 text-yellow-700" },
      { title: "Shortlisted", value: stats.shortlistedCandidates, icon: <UsersIcon />, accentColor: "bg-indigo-50 text-indigo-600" },
      { title: "Accepted", value: stats.acceptedCandidates, icon: <CheckIcon />, accentColor: "bg-green-50 text-green-600" },
      { title: "Rejected", value: stats.rejectedCandidates, icon: <UsersIcon />, accentColor: "bg-red-50 text-red-600" },
    ];
  }, [dashboard]);

  const recentJobs = (dashboard?.jobs || []).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#0F172A]">Recruiter Dashboard</h1>
            <p className="mt-2 text-sm font-medium text-[#475569]">
              Track your jobs, applicants, and hiring pipeline.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/recruiter/jobs/create" className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
              Create Job
            </Link>
            <Link to="/recruiter/jobs" className="rounded-xl border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] shadow-sm transition hover:bg-slate-50">
              My Jobs
            </Link>
          </div>
        </div>

        {loading && <DashboardSkeleton />}

        {!loading && error && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-bold text-[#0F172A]">Unable to load dashboard</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">{error}</p>
            <button type="button" onClick={loadDashboard} className="mt-6 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-6">
              {cards.map((card) => (
                <RecruiterAnalyticsCard key={card.title} {...card} />
              ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-[#0F172A]">Recent Jobs</h2>
                  <Link to="/recruiter/jobs" className="text-sm font-semibold text-[#2563EB] hover:text-blue-700">
                    View all
                  </Link>
                </div>

                {recentJobs.length === 0 ? (
                  <RecruiterEmptyState
                    title="No jobs posted yet"
                    message="Create your first job post to start receiving applications."
                    actionLabel="Create Job"
                    actionTo="/recruiter/jobs/create"
                  />
                ) : (
                  <div className="space-y-3">
                    {recentJobs.map((job) => (
                      <Link key={job._id} to={`/recruiter/jobs/${job._id}/applicants`} className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] p-4 transition hover:border-blue-200 hover:bg-blue-50/30">
                        <div>
                          <p className="font-semibold text-[#0F172A]">{job.title}</p>
                          <p className="mt-1 text-sm text-[#475569]">{job.company || "GIU Nexus"} · {job.location || "Location not set"}</p>
                        </div>
                        <span className="text-sm font-semibold text-[#2563EB]">Applicants</span>
                      </Link>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold text-[#0F172A]">Recruiter Actions</h2>
                <div className="mt-5 grid gap-3">
                  <Link to="/recruiter/jobs/create" className="rounded-xl border border-[#E2E8F0] p-4 text-sm font-semibold text-[#0F172A] transition hover:border-blue-200 hover:bg-blue-50/30">
                    Create a new job post
                  </Link>
                  <Link to="/recruiter/jobs" className="rounded-xl border border-[#E2E8F0] p-4 text-sm font-semibold text-[#0F172A] transition hover:border-blue-200 hover:bg-blue-50/30">
                    Manage posted jobs
                  </Link>
                  <Link to="/profile" className="rounded-xl border border-[#E2E8F0] p-4 text-sm font-semibold text-[#0F172A] transition hover:border-blue-200 hover:bg-blue-50/30">
                    Update recruiter profile
                  </Link>
                </div>
              </section>
            </div>
          </>
        )}
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default RecruiterDashboard;

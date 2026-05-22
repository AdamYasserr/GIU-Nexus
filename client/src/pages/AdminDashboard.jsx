import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AnalyticsCard from "../components/admin/AnalyticsCard";
import { getAdminDashboard } from "../services/adminService";

const ICON_CLASS = "h-6 w-6";

const UsersIcon = () => (
  <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 0 0-4-4h-1M9 20H4v-2a4 4 0 0 1 4-4h1m0-4a4 4 0 1 1 8 0 4 4 0 0 1-8 0Zm8 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM1 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z" />
  </svg>
);

const BriefcaseIcon = () => (
  <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6V5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v1m-9 4h14M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
  </svg>
);

const FileIcon = () => (
  <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v5h5M9 13h6M9 17h6" />
  </svg>
);

const ClockIcon = () => (
  <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v5l3 2m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

const GraduationIcon = () => (
  <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m3 8 9-4 9 4-9 4-9-4Zm4 4v4c0 2 3 4 5 4s5-2 5-4v-4" />
  </svg>
);

const AdminDashboardSkeleton = () => (
  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className="animate-pulse rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="w-full">
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="mt-4 h-9 w-20 rounded bg-slate-200" />
          </div>
          <div className="h-12 w-12 rounded-xl bg-slate-200" />
        </div>
      </div>
    ))}
  </div>
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminDashboard();
      setDashboard(data || null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin dashboard analytics.");
      setDashboard(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDashboard();
  }, [loadDashboard]);

  const cards = useMemo(
    () => [
      {
        title: "Total Users",
        value: dashboard?.totalUsers,
        icon: <UsersIcon />,
        accentColor: "bg-blue-50 text-[#2563EB]",
        to: "/admin/users",
      },
      {
        title: "Total Recruiters",
        value: dashboard?.totalRecruiters,
        icon: <BriefcaseIcon />,
        accentColor: "bg-emerald-50 text-emerald-600",
        to: "/admin/recruiters",
      },
      {
        title: "Total Students",
        value: dashboard?.totalStudents,
        icon: <GraduationIcon />,
        accentColor: "bg-violet-50 text-violet-600",
        to: "/admin/users?role=student",
      },
      {
        title: "Total Jobs",
        value: dashboard?.totalJobs,
        icon: <BriefcaseIcon />,
        accentColor: "bg-amber-50 text-amber-600",
        to: "/admin/jobs",
      },
      {
        title: "Total Applications",
        value: dashboard?.totalApplications,
        icon: <FileIcon />,
        accentColor: "bg-cyan-50 text-cyan-600",
        to: "/admin/jobs",
      },
      {
        title: "Pending Recruiters",
        value: dashboard?.pendingRecruiters,
        icon: <ClockIcon />,
        accentColor: "bg-rose-50 text-rose-600",
        to: "/admin/recruiters",
      },
    ],
    [dashboard]
  );

  const hasDashboardData = dashboard && cards.some((card) => card.value !== undefined && card.value !== null);

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0F172A]">Admin Dashboard</h1>
          <p className="mt-2 text-sm font-medium text-[#475569]">
            Platform analytics and system overview
          </p>
        </div>

        {loading && <AdminDashboardSkeleton />}

        {!loading && error && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <ClockIcon />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#0F172A]">Unable to load dashboard</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">{error}</p>
            <button
              type="button"
              onClick={loadDashboard}
              className="mt-6 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && !hasDashboardData && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
              <UsersIcon />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#0F172A]">No analytics available</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">
              Dashboard analytics will appear here once platform data is available.
            </p>
          </div>
        )}

        {!loading && !error && hasDashboardData && (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => (
              <AnalyticsCard
                key={card.title}
                title={card.title}
                value={card.value}
                icon={card.icon}
                accentColor={card.accentColor}
                onClick={() => navigate(card.to)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

import { useEffect, useState } from "react";
import api from "../api/api";
import AnalyticsCard from "../components/admin/AnalyticsCard";

const defaultStats = {
  totalUsers: 0,
  totalRecruiters: 0,
  totalJobs: 0,
  totalApplications: 0,
  pendingRecruiters: 0,
};

const iconClassName = "h-5 w-5";

const icons = {
  totalUsers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={iconClassName}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.5a7.5 7.5 0 00-12 0M9 11.25a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5zm9 8.25a5.25 5.25 0 00-4.84-5.233M15.75 3.79a3.75 3.75 0 010 7.42" />
    </svg>
  ),
  totalRecruiters: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={iconClassName}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 21v-9.75A2.25 2.25 0 016.75 9h10.5a2.25 2.25 0 012.25 2.25V21M9 9V6.75A3.75 3.75 0 0112.75 3h-1.5A3.75 3.75 0 007.5 6.75V9" />
    </svg>
  ),
  totalJobs: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={iconClassName}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5V6a2.25 2.25 0 012.25-2.25h3A2.25 2.25 0 0115.75 6v1.5m-12 3h16.5m-15 0V18A2.25 2.25 0 006 20.25h12A2.25 2.25 0 0020.25 18v-7.5" />
    </svg>
  ),
  totalApplications: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={iconClassName}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3.75h8.25l3 3V20.25A2.25 2.25 0 0115.75 22.5h-9A2.25 2.25 0 014.5 20.25V6A2.25 2.25 0 016.75 3.75zm8.25 0V7.5H18" />
    </svg>
  ),
  pendingRecruiters: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={iconClassName}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l3.75 2.25M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(defaultStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/admin/dashboard");
        setStats({ ...defaultStats, ...data });
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load dashboard analytics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const cards = [
    { key: "totalUsers", title: "Total Users" },
    { key: "totalRecruiters", title: "Total Recruiters" },
    { key: "totalJobs", title: "Total Jobs" },
    { key: "totalApplications", title: "Total Applications" },
    { key: "pendingRecruiters", title: "Pending Recruiters" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 font-[Inter] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">Overview of GIU Nexus platform activity and system health.</p>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-sm">
            <p className="text-base font-semibold text-red-600">{error}</p>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map((card) => (
              <div key={card.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 h-10 w-10 animate-pulse rounded-xl bg-slate-200" />
                <div className="mb-2 h-4 w-24 animate-pulse rounded bg-slate-200" />
                <div className="h-8 w-20 animate-pulse rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : Object.values(stats).every((value) => Number(value) === 0) ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-base font-medium text-slate-700">No analytics data available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map((card) => (
              <AnalyticsCard
                key={card.key}
                title={card.title}
                value={stats[card.key]}
                icon={icons[card.key]}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

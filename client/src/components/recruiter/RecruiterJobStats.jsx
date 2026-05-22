import RecruiterAnalyticsCard from "./RecruiterAnalyticsCard";

const ICON_CLASS = "h-6 w-6";

const Icons = {
  jobs: (
    <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6V5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v1m-9 4h14M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
    </svg>
  ),
  users: (
    <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 0 0-4-4h-1M9 20H4v-2a4 4 0 0 1 4-4h1m0-4a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z" />
    </svg>
  ),
  check: (
    <svg className={ICON_CLASS} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
    </svg>
  ),
};

const RecruiterJobStats = ({ stats }) => {
  const cards = [
    { title: "Total Jobs", value: stats.totalJobs, icon: Icons.jobs, accentColor: "bg-blue-50 text-[#2563EB]" },
    { title: "Active Jobs", value: stats.activeJobs, icon: Icons.jobs, accentColor: "bg-cyan-50 text-cyan-600" },
    { title: "Applicants", value: stats.totalApplicants, icon: Icons.users, accentColor: "bg-indigo-50 text-indigo-600" },
    { title: "Shortlisted", value: stats.shortlistedCandidates, icon: Icons.users, accentColor: "bg-violet-50 text-violet-600" },
    { title: "Accepted", value: stats.acceptedCandidates, icon: Icons.check, accentColor: "bg-green-50 text-green-600" },
    { title: "Rejected", value: stats.rejectedCandidates, icon: Icons.users, accentColor: "bg-red-50 text-red-600" },
  ];

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-6">
      {cards.map((card) => (
        <RecruiterAnalyticsCard key={card.title} {...card} />
      ))}
    </div>
  );
};

export default RecruiterJobStats;

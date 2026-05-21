import RecommendedJobCard from "../components/jobs/RecommendedJobCard";

const demoJobs = [
  {
    companyLetter: "R",
    title: "Senior Frontend Engineer",
    company: "Rocket Labs",
    location: "Remote, US",
    skills: ["React", "JavaScript", "Tailwind"],
    salary: "$120K - $160K",
    postedAt: "Posted 2 days ago",
    matchScore: 92,
  },
];

const FloatingPill = ({ label, className }) => (
  <div
    aria-hidden="true"
    className={`absolute rounded-full px-6 py-3 text-lg font-semibold text-slate-600/80 dark:text-slate-300/70 bg-white/50 dark:bg-slate-700/40 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-sm blur-[0.5px] ${className}`}
  >
    {label}
  </div>
);

const RecommendedJobsPage = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#eef2f7] to-[#dce6f2] dark:from-slate-950 dark:to-slate-900 p-4 sm:p-8 md:p-12">
      <FloatingPill label="Node" className="-left-8 top-24 -rotate-6 z-0" />
      <FloatingPill label="MongoDB" className="-right-10 bottom-20 rotate-6 z-0" />

      <div className="relative z-10 mx-auto max-w-5xl flex flex-col items-center gap-8">
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-center">
          Recommended for You
        </h1>

        {demoJobs.map((job) => (
          <RecommendedJobCard key={job.title} job={job} />
        ))}
      </div>
    </div>
  );
};

export default RecommendedJobsPage;

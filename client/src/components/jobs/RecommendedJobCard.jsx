import React from "react";

const SKILL_STYLES = {
  React: "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300",
  JavaScript: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
  Tailwind: "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-300",
  Node: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
  MongoDB: "bg-lime-50 text-lime-700 dark:bg-lime-900/30 dark:text-lime-300",
};

export const SkillBadge = ({ skill }) => (
  <span
    className={`px-6 py-3 rounded-full text-base font-semibold transition-transform duration-300 hover:scale-105 ${
      SKILL_STYLES[skill] || "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
    }`}
  >
    {skill}
  </span>
);

export const MatchScore = ({ score = 92 }) => (
  <div className="flex flex-col items-center justify-center h-24 w-24 sm:h-28 sm:w-28 rounded-full border-[6px] border-green-400 bg-white dark:bg-slate-900 shadow-[0_8px_24px_rgba(34,197,94,0.2)] animate-pulse">
    <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-300">Match</span>
    <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-none">{score}%</span>
  </div>
);

const RecommendedJobCard = ({
  job = {
    companyLetter: "R",
    title: "Senior Frontend Engineer",
    company: "Rocket Labs",
    location: "Remote, US",
    skills: ["React", "JavaScript", "Tailwind"],
    salary: "$120K - $160K",
    postedAt: "Posted 2 days ago",
    matchScore: 92,
  },
}) => {
  const { companyLetter, title, company, location, skills, salary, postedAt, matchScore } = job;

  return (
    <section className="relative z-10 w-full max-w-[700px] min-h-[500px] rounded-[32px] bg-[#f7f7f8] dark:bg-slate-900 p-6 sm:p-10 md:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1">
      <header className="flex items-start justify-between gap-4">
        <div className="h-[84px] w-[84px] rounded-3xl bg-violet-100 dark:bg-violet-900/40 shadow-[0_10px_30px_rgba(124,58,237,0.2)] flex items-center justify-center text-3xl font-bold text-violet-700 dark:text-violet-300">
          {companyLetter}
        </div>
        <MatchScore score={matchScore} />
      </header>

      <main className="mt-8 sm:mt-12 flex flex-col justify-center">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#0f172a] dark:text-white">{title}</h2>
        <p className="mt-3 text-lg sm:text-xl text-slate-500 dark:text-slate-300 font-medium">{company} • {location}</p>

        <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
          {skills.map((skill) => (
            <SkillBadge key={skill} skill={skill} />
          ))}
        </div>
      </main>

      <footer className="mt-10 pt-8 border-t border-slate-200/80 dark:border-slate-700 flex items-end justify-between gap-4">
        <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">{salary}</p>
        <p className="text-base sm:text-lg text-slate-500 dark:text-slate-300">{postedAt}</p>
      </footer>
    </section>
  );
};

export default RecommendedJobCard;

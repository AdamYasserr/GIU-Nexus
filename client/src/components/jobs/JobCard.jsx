import { Link } from "react-router-dom";
import { MapPin, Clock, Briefcase, BookmarkPlus } from "lucide-react";

const CATEGORY_STYLES = {
  Frontend: "bg-[#DCFCE7] text-[#166534]",
  Backend: "bg-[#DBEAFE] text-[#1D4ED8]",
  "AI/ML": "bg-[#F3E8FF] text-[#7E22CE]",
  DevOps: "bg-[#CCFBF1] text-[#0F766E]",
  "Data Engineering": "bg-[#FED7AA] text-[#C2410C]",
  Other: "bg-[#F1F5F9] text-[#475569]",
};

const TYPE_LABELS = {
  "full-time": "Full Time",
  "part-time": "Part Time",
  internship: "Internship",
};

export default function JobCard({ job }) {
  const categoryStyle =
    CATEGORY_STYLES[job.category] || CATEGORY_STYLES["Other"];

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="block bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-200 group"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-[#0F172A] font-semibold text-lg leading-snug group-hover:text-[#2563EB] transition-colors truncate">
            {job.title}
          </h3>
          <p className="text-[#475569] text-sm mt-0.5 truncate">{job.company}</p>
        </div>

        {/* Category Badge */}
        <span
          className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full ${categoryStyle}`}
        >
          {job.category || "Other"}
        </span>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#475569]">
        <span className="flex items-center gap-1.5">
          <MapPin size={14} className="text-[#94A3B8]" />
          {job.location}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock size={14} className="text-[#94A3B8]" />
          {TYPE_LABELS[job.type] || job.type}
        </span>
        {job.salary && (
          <span className="flex items-center gap-1.5">
            <Briefcase size={14} className="text-[#94A3B8]" />
            {job.salary.toLocaleString()} EGP/mo
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#E2E8F0]">
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full ${
            job.status === "open"
              ? "bg-[#DCFCE7] text-[#166534]"
              : "bg-[#F1F5F9] text-[#475569]"
          }`}
        >
          {job.status === "open" ? "Open" : "Closed"}
        </span>
        <span className="text-xs text-[#94A3B8]">
          {new Date(job.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      </div>
    </Link>
  );
}
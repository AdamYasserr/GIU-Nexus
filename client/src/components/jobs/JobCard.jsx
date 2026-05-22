import CategoryBadge from "./CategoryBadge";
import SkillChip from "./SkillChip";
import MatchScore from "./MatchScore";
import SaveJobButton from "./SaveJobButton";

const MAX_SKILLS_SHOWN = 5;

export default function JobCard({ job, onApply, onSaveToggle }) {
  const {
    _id,
    title,
    company,
    location,
    category,
    matchScore,
    description,
    requiredSkills = [],
    isSaved = false,
  } = job;

  const visibleSkills = requiredSkills.slice(0, MAX_SKILLS_SHOWN);
  const extraCount = requiredSkills.length - MAX_SKILLS_SHOWN;

  return (
    <article
      className="
        group relative flex flex-col bg-white rounded-2xl
        border border-slate-200
        shadow-[0_2px_8px_rgba(0,0,0,0.05)]
        hover:shadow-[0_8px_24px_rgba(37,99,235,0.10)]
        hover:border-blue-200
        transition-all duration-200
        overflow-hidden
      "
    >
      {/* Top accent strip — visible on hover */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

      <div className="flex flex-col gap-4 p-5 flex-1">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-slate-900 leading-snug truncate">{title}</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              {company}
              {location && (
                <>
                  <span className="mx-1.5 text-slate-300">·</span>
                  {location}
                </>
              )}
            </p>
          </div>
          <CategoryBadge category={category} />
        </div>

        {/* Match score */}
        {typeof matchScore === "number" && <MatchScore score={matchScore} />}

        {/* Description */}
        {description && (
          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">{description}</p>
        )}

        {/* Skills */}
        {visibleSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {visibleSkills.map((skill) => (
              <SkillChip key={skill} skill={skill} />
            ))}
            {extraCount > 0 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium text-slate-400">
                +{extraCount} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="flex items-center gap-2 px-5 py-3 bg-slate-50 border-t border-slate-100">
        <button
          onClick={() => onApply?.(job)}
          className="
            flex-1 px-4 py-2 rounded-lg text-sm font-semibold
            bg-blue-600 text-white
            hover:bg-blue-700 active:bg-blue-800
            transition-colors duration-150
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400
          "
        >
          Apply Now
        </button>
        <SaveJobButton jobId={_id} initialSaved={isSaved} onToggle={onSaveToggle} />
      </div>
    </article>
  );
}
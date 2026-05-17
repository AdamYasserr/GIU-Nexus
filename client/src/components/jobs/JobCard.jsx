import { Link } from 'react-router-dom';
import CategoryBadge from './CategoryBadge';
import SkillChip from './SkillChip';
import SaveJobButton from './SaveJobButton';

export default function JobCard({ job }) {
  const { _id, title, company, location, type, salary, requirements = [], category, createdAt, matchScore } = job;
  
  const getScoreColor = (score) => {
    if (score >= 90) return 'bg-green-100 text-green-800 border-green-200';
    if (score >= 80) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-orange-100 text-orange-800 border-orange-200';
  };

  const formattedDate = createdAt ? new Date(createdAt).toLocaleDateString() : 'Recently';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow relative">
      <div className="absolute top-6 right-6">
        <SaveJobButton jobId={_id} isSaved={job.isSaved || false} />
      </div>

      <div className="flex justify-between items-start mb-4 pr-8">
        <div>
          <Link to={`/jobs/${_id}`} className="text-xl font-semibold text-gray-900 hover:text-blue-600 block mb-1">
            {title}
          </Link>
          <div className="text-gray-600 font-medium">{company}</div>
        </div>
        {matchScore && (
          <div className={`px-3 py-1 rounded-full border text-sm font-bold ${getScoreColor(matchScore)}`}>
            {matchScore}% Match
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-y-2 gap-x-4 text-sm text-gray-500 mb-4">
        {location && <span className="flex items-center"><span className="mr-1">📍</span> {location}</span>}
        {type && <span className="flex items-center"><span className="mr-1">💼</span> {type}</span>}
        {salary && <span className="flex items-center"><span className="mr-1">💰</span> {salary}</span>}
        <span className="flex items-center"><span className="mr-1">📅</span> {formattedDate}</span>
      </div>

      <div className="mb-4">
        <CategoryBadge category={category} />
      </div>

      {requirements.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {requirements.slice(0, 5).map((skill, index) => (
            <SkillChip key={index} skill={skill} />
          ))}
          {requirements.length > 5 && (
            <span className="inline-flex items-center px-2 py-1 bg-gray-50 text-gray-500 text-xs font-medium rounded-full border border-gray-200">
              +{requirements.length - 5}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

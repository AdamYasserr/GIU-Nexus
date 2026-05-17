export default function SkillChip({ skill }) {
  if (!skill) return null;
  
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">
      {skill}
    </span>
  );
}

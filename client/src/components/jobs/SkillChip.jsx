export default function SkillChip({ skill }) {
  if (!skill) return null;
  
  return (
    <span
      className="
        inline-flex
        items-center
        px-3
        py-1
        rounded-full
        text-sm
        font-medium
      "
      style={{
        backgroundColor: "#DBEAFE",
        color: "#1D4ED8",
      }}
    >
      {skill}
    </span>
  );
}

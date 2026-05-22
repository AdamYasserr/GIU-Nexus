const CATEGORY_STYLES = {
  Frontend: "bg-[#DCFCE7] text-[#166534]",
  Backend: "bg-[#DBEAFE] text-[#1D4ED8]",
  "AI/ML": "bg-[#F3E8FF] text-[#7E22CE]",
  DevOps: "bg-[#CCFBF1] text-[#0F766E]",
  "Data Engineering": "bg-[#FED7AA] text-[#C2410C]",
  Other: "bg-[#F1F5F9] text-[#475569]",
};

export default function CategoryBadge({ category }) {
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES["Other"];

  return (
    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${style}`}>
      {category || "Other"}
    </span>
  );
}

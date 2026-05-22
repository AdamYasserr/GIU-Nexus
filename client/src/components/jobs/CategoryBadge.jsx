const CATEGORY_STYLES = {
  Frontend: { bg: "#DCFCE7", text: "#166534" },
  Backend: { bg: "#DBEAFE", text: "#1D4ED8" },
  "AI/ML": { bg: "#F3E8FF", text: "#7E22CE" },
  DevOps: { bg: "#CCFBF1", text: "#0F766E" },
  "Data Engineering": {
    bg: "#FED7AA",
    text: "#C2410C",
  },
};

const DEFAULT_STYLE = {
  bg: "#F1F5F9",
  text: "#475569",
};

export default function CategoryBadge({
  category,
}) {
  const style =
    CATEGORY_STYLES[category] ||
    DEFAULT_STYLE;

  return (
    <span
      style={{
        backgroundColor: style.bg,
        color: style.text,
      }}
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide"
    >
      {category}
    </span>
  );
}
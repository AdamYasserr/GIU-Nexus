function getMatchColor(score) {
  if (score >= 90) return { bar: "#22C55E", badge: "bg-green-50 text-green-700 border-green-200" };
  if (score >= 75) return { bar: "#3B82F6", badge: "bg-blue-50 text-blue-700 border-blue-200" };
  if (score >= 60) return { bar: "#F59E0B", badge: "bg-amber-50 text-amber-700 border-amber-200" };
  return { bar: "#94A3B8", badge: "bg-slate-50 text-slate-600 border-slate-200" };
}

export default function MatchScore({ score }) {
  const pct = Math.min(100, Math.max(0, score));
  const { bar, badge } = getMatchColor(pct);

  return (
    <div className="flex items-center gap-2.5">
      {/* Badge */}
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold border ${badge}`}>
        {pct}% Match
      </span>
      {/* Progress bar */}
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: bar }}
        />
      </div>
    </div>
  );
}
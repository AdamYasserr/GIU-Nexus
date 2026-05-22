export default function JobCardSkeleton() {
  return (
    <div className="flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
      <div className="flex flex-col gap-4 p-5 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 flex flex-col gap-2">
            <div className="h-4 w-3/4 bg-slate-200 rounded-md" />
            <div className="h-3 w-1/2 bg-slate-100 rounded-md" />
          </div>
          <div className="h-5 w-20 bg-slate-100 rounded-full" />
        </div>
        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <div className="h-3 w-full bg-slate-100 rounded-md" />
          <div className="h-3 w-5/6 bg-slate-100 rounded-md" />
        </div>
        {/* Skills */}
        <div className="flex gap-1.5 flex-wrap">
          {[60, 72, 56, 80].map((w) => (
            <div key={w} className="h-5 rounded-md bg-slate-100" style={{ width: w }} />
          ))}
        </div>
      </div>
      {/* Footer */}
      <div className="flex gap-2 px-5 py-3 bg-slate-50 border-t border-slate-100">
        <div className="flex-1 h-8 bg-slate-200 rounded-lg" />
        <div className="w-20 h-8 bg-slate-100 rounded-lg" />
      </div>
    </div>
  );
}
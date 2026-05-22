export default function JobCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 animate-pulse">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="h-4 bg-[#E2E8F0] rounded w-40 mb-2" />
          <div className="h-3 bg-[#E2E8F0] rounded w-24" />
        </div>
        <div className="h-6 bg-[#E2E8F0] rounded-full w-20" />
      </div>

      {/* Meta */}
      <div className="flex gap-4 mb-4">
        <div className="h-3 bg-[#E2E8F0] rounded w-20" />
        <div className="h-3 bg-[#E2E8F0] rounded w-20" />
        <div className="h-3 bg-[#E2E8F0] rounded w-16" />
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center pt-4 border-t border-[#E2E8F0]">
        <div className="h-5 bg-[#E2E8F0] rounded-full w-14" />
        <div className="h-3 bg-[#E2E8F0] rounded w-20" />
      </div>
    </div>
  );
}

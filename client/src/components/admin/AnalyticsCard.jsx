const AnalyticsCard = ({ title, value, icon, accentColor = "bg-blue-50 text-blue-600", onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full cursor-pointer rounded-2xl border border-[#E2E8F0] bg-white p-6 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:ring-offset-2"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#475569]">{title}</p>
          <p className="mt-3 text-3xl font-bold text-[#0F172A]">
            {Number.isFinite(Number(value)) ? Number(value).toLocaleString() : "0"}
          </p>
        </div>

        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${accentColor}`}>
          {icon}
        </div>
      </div>
    </button>
  );
};

export default AnalyticsCard;

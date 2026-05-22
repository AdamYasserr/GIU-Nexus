const AnalyticsCard = ({ title, value, icon, accent = "text-blue-600" }) => {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="mb-4 flex items-center justify-between">
        <div className={`rounded-xl bg-blue-50 p-2.5 ${accent}`}>
          {icon}
        </div>
      </div>
      <p className="text-sm font-medium text-slate-600">{title}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
    </div>
  );
};

export default AnalyticsCard;

import { Link } from "react-router-dom";

const RecruiterEmptyState = ({ title, message, actionLabel, actionTo }) => {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
        </svg>
      </div>
      <h2 className="mt-4 text-lg font-bold text-[#0F172A]">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">{message}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
};

export default RecruiterEmptyState;

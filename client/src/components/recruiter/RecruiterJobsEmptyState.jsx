import { Link } from "react-router-dom";

const RecruiterJobsEmptyState = ({ title, message, actionLabel, actionTo }) => {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
        <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 6V5a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v1m-9 4h14M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
        </svg>
      </div>
      <h2 className="mt-5 text-lg font-bold text-[#0F172A]">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#475569]">{message}</p>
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

export default RecruiterJobsEmptyState;

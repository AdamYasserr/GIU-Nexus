const formatDate = (date) => {
  if (!date) return "Not available";
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

const AdminJobsTable = ({ jobs, onDelete, deletingId }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-full divide-y divide-[#E2E8F0]">
          <thead className="bg-[#F8FAFC]">
            <tr>
              {["Title", "Company", "Recruiter", "Category", "Applicants", "Created", "Actions"].map((heading) => (
                <th key={heading} className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wide text-[#475569]">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {jobs.map((job) => (
              <tr key={job._id} className="transition hover:bg-[#F8FAFC]">
                <td className="px-6 py-4 text-sm font-semibold text-[#0F172A]">{job.title || "Untitled job"}</td>
                <td className="px-6 py-4 text-sm text-[#475569]">{job.company || "Not provided"}</td>
                <td className="px-6 py-4 text-sm text-[#475569]">{job.createdBy?.name || "Unknown recruiter"}</td>
                <td className="px-6 py-4">
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {job.category || "Other"}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-[#0F172A]">{job.applicantsCount || 0}</td>
                <td className="px-6 py-4 text-sm text-[#475569]">{formatDate(job.createdAt)}</td>
                <td className="px-6 py-4">
                  <button
                    type="button"
                    onClick={() => onDelete(job)}
                    disabled={deletingId === job._id}
                    className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deletingId === job._id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-[#E2E8F0] lg:hidden">
        {jobs.map((job) => (
          <div key={job._id} className="space-y-4 p-5">
            <div>
              <p className="font-semibold text-[#0F172A]">{job.title || "Untitled job"}</p>
              <p className="mt-1 text-sm text-[#475569]">{job.company || "Not provided"}</p>
            </div>
            <div className="grid gap-2 text-sm text-[#475569]">
              <p>Recruiter: <span className="font-semibold text-[#0F172A]">{job.createdBy?.name || "Unknown recruiter"}</span></p>
              <p>Category: <span className="font-semibold text-[#0F172A]">{job.category || "Other"}</span></p>
              <p>Applicants: <span className="font-semibold text-[#0F172A]">{job.applicantsCount || 0}</span></p>
              <p>Created: <span className="font-semibold text-[#0F172A]">{formatDate(job.createdAt)}</span></p>
            </div>
            <button
              type="button"
              onClick={() => onDelete(job)}
              disabled={deletingId === job._id}
              className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deletingId === job._id ? "Deleting..." : "Delete"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminJobsTable;

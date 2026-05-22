import ApplicantStatusBadge from "./ApplicantStatusBadge";

const formatDate = (date) => {
  if (!date) return "Not available";
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

const getApplicant = (application) => application.user || application.student || application.applicant || {};

const STATUS_ACTIONS = [
  { label: "Pending", status: "pending", className: "border-yellow-200 text-yellow-700 hover:bg-yellow-50" },
  { label: "Shortlist", status: "shortlisted", className: "border-blue-200 text-blue-700 hover:bg-blue-50" },
  { label: "Accept", status: "accepted", className: "border-green-200 text-green-700 hover:bg-green-50" },
  { label: "Reject", status: "rejected", className: "border-red-200 text-red-700 hover:bg-red-50" },
];

const ApplicantsTable = ({ applications, updatingId, onStatusAction }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-full divide-y divide-[#E2E8F0]">
          <thead className="bg-[#F8FAFC]">
            <tr>
              {["Applicant", "Cover Letter", "Applied", "Status", "Actions"].map((heading) => (
                <th key={heading} className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wide text-[#475569]">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {applications.map((application) => {
              const applicant = getApplicant(application);
              const currentStatus = application.status || "pending";
              const isUpdating = updatingId === application._id;

              return (
                <tr key={application._id} className="transition hover:bg-[#F8FAFC]">
                  <td className="px-6 py-4 align-top">
                    <p className="font-semibold text-[#0F172A]">{applicant.name || "Unknown applicant"}</p>
                    <p className="mt-1 text-sm text-[#475569]">{applicant.email || "No email available"}</p>
                  </td>
                  <td className="max-w-md px-6 py-4 align-top text-sm text-[#475569]">
                    {application.coverLetter || "No cover letter provided."}
                  </td>
                  <td className="px-6 py-4 align-top text-sm text-[#475569]">
                    {formatDate(application.appliedAt || application.createdAt)}
                  </td>
                  <td className="px-6 py-4 align-top">
                    <ApplicantStatusBadge status={currentStatus} />
                  </td>
                  <td className="px-6 py-4 align-top">
                    <div className="flex flex-wrap gap-2">
                      {STATUS_ACTIONS.filter((action) => action.status !== currentStatus).map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          disabled={isUpdating}
                          onClick={() => onStatusAction(application, action.status)}
                          className={`rounded-xl border bg-white px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${action.className}`}
                        >
                          {isUpdating ? "Updating..." : action.label}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-[#E2E8F0] lg:hidden">
        {applications.map((application) => {
          const applicant = getApplicant(application);
          const currentStatus = application.status || "pending";
          const isUpdating = updatingId === application._id;

          return (
            <div key={application._id} className="space-y-4 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-[#0F172A]">{applicant.name || "Unknown applicant"}</p>
                  <p className="mt-1 text-sm text-[#475569]">{applicant.email || "No email available"}</p>
                </div>
                <ApplicantStatusBadge status={currentStatus} />
              </div>
              <p className="text-sm text-[#475569]">{application.coverLetter || "No cover letter provided."}</p>
              <p className="text-xs font-medium text-[#475569]">Applied {formatDate(application.appliedAt || application.createdAt)}</p>
              <div className="flex flex-wrap gap-2">
                {STATUS_ACTIONS.filter((action) => action.status !== currentStatus).map((action) => (
                  <button
                    key={action.status}
                    type="button"
                    disabled={isUpdating}
                    onClick={() => onStatusAction(application, action.status)}
                    className={`rounded-xl border bg-white px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${action.className}`}
                  >
                    {isUpdating ? "Updating..." : action.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ApplicantsTable;

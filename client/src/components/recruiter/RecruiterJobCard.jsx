import { Link } from "react-router-dom";
const formatDate = (date) => {
  if (!date) return "Not available";
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

const statusStyles = {
  open: "border-green-200 bg-green-50 text-green-700",
  closed: "border-gray-200 bg-gray-100 text-gray-700",
};

const RecruiterJobCard = ({ job, applicantsCount = 0, metrics = {}, onDelete, deleting = false }) => {
  const status = job.status || "open";
  const requirements = job.requirements || job.requiredSkills || [];

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-[#0F172A]">{job.title || "Untitled job"}</h3>
            <p className="mt-1 text-sm text-[#475569]">{job.company || "GIU Nexus"} · {job.location || "Location not set"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                {job.category || "Other"}
              </span>
              {(requirements || []).slice(0, 3).map((skill) => (
                <span key={skill} className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#475569]">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[status] || statusStyles.open}`}>
            {status}
          </span>
        </div>

        <div className="grid gap-3 text-sm text-[#475569] sm:grid-cols-4">
          <div className="rounded-xl bg-[#F8FAFC] p-3">
            <p className="font-semibold text-[#0F172A]">{job.type || "Not set"}</p>
            <p>Job type</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] p-3">
            <p className="font-semibold text-[#0F172A]">{applicantsCount}</p>
            <p>Applicants</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] p-3">
            <p className="font-semibold text-[#0F172A]">{metrics.shortlisted || 0}</p>
            <p>Shortlisted</p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] p-3">
            <p className="font-semibold text-[#0F172A]">{formatDate(job.createdAt)}</p>
            <p>Posted</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-4">
          <Link
            to={`/recruiter/jobs/${job._id}/applicants`}
            className="rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Manage Applicants
          </Link>
          <Link
            to={`/recruiter/edit-job/${job._id}`}
            className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] transition hover:bg-slate-50"
          >
            Edit Job
          </Link>
          <button
            type="button"
            onClick={() => onDelete(job)}
            disabled={deleting}
            className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete Job"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecruiterJobCard;

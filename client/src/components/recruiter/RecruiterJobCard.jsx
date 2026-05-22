import { Link } from "react-router-dom";
import ApplicantStatusBadge from "./ApplicantStatusBadge";

const formatDate = (date) => {
  if (!date) return "Not available";
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

const RecruiterJobCard = ({ job, applicantsCount = 0, onDelete, deleting = false }) => {
  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#0F172A]">{job.title || "Untitled job"}</h3>
            <p className="mt-1 text-sm text-[#475569]">{job.company || "GIU Nexus"} · {job.location || "Location not set"}</p>
          </div>
          <ApplicantStatusBadge status={job.status || "open"} />
        </div>

        <div className="grid gap-3 text-sm text-[#475569] sm:grid-cols-3">
          <div>
            <p className="font-semibold text-[#0F172A]">{job.type || "Not set"}</p>
            <p>Job type</p>
          </div>
          <div>
            <p className="font-semibold text-[#0F172A]">{applicantsCount}</p>
            <p>Applicants</p>
          </div>
          <div>
            <p className="font-semibold text-[#0F172A]">{formatDate(job.createdAt)}</p>
            <p>Posted</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-4">
          <Link
            to={`/recruiter/jobs/${job._id}/applicants`}
            className="rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            View Applicants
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

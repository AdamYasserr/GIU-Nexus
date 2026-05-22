import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ApplicantsTable from "../components/recruiter/ApplicantsTable";
import RecruiterAnalyticsCard from "../components/recruiter/RecruiterAnalyticsCard";
import RecruiterEmptyState from "../components/recruiter/RecruiterEmptyState";
import Toast from "../components/common/Toast";
import { getJobById } from "../services/jobService";
import {
  getRecruiterJobApplicants,
  updateRecruiterApplicationStatus,
} from "../services/recruiterService";

const STATUS_FILTERS = ["all", "pending", "shortlisted", "accepted", "rejected"];

const RecruiterApplicantsPage = () => {
  const { id: jobId } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [pendingAction, setPendingAction] = useState(null);
  const [updatingId, setUpdatingId] = useState("");
  const [toast, setToast] = useState(null);

  const loadApplicants = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [applicationsData, jobData] = await Promise.all([
        getRecruiterJobApplicants(jobId),
        getJobById(jobId).catch(() => null),
      ]);
      setApplications(Array.isArray(applicationsData) ? applicationsData : []);
      setJob(jobData?.job || jobData?.data || jobData || null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load applicants.");
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadApplicants();
  }, [loadApplicants]);

  const stats = useMemo(() => ({
    pending: applications.filter((application) => (application.status || "pending") === "pending").length,
    shortlisted: applications.filter((application) => application.status === "shortlisted").length,
    accepted: applications.filter((application) => application.status === "accepted").length,
    rejected: applications.filter((application) => application.status === "rejected").length,
  }), [applications]);

  const displayedApplications = useMemo(() => {
    if (filter === "all") return applications;
    return applications.filter((application) => (application.status || "pending") === filter);
  }, [applications, filter]);

  const confirmStatusUpdate = async () => {
    if (!pendingAction) return;

    const { application, status } = pendingAction;
    const previousApplications = applications;

    setUpdatingId(application._id);
    setApplications((current) =>
      current.map((item) =>
        item._id === application._id ? { ...item, status } : item
      )
    );
    setPendingAction(null);

    try {
      const data = await updateRecruiterApplicationStatus(application._id, status);
      setApplications((current) =>
        current.map((item) =>
          item._id === application._id ? data.application || { ...item, status } : item
        )
      );
      setToast({ msg: "Application status updated", type: "success" });
    } catch (err) {
      setApplications(previousApplications);
      setToast({ msg: err.response?.data?.message || "Failed to update application status", type: "error" });
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <Link to="/recruiter/jobs" className="text-sm font-semibold text-[#2563EB] hover:text-blue-700">
            Back to jobs
          </Link>
          <h1 className="mt-4 text-3xl font-bold text-[#0F172A]">Applicants</h1>
          <p className="mt-2 text-sm font-medium text-[#475569]">
            {job?.title ? `${job.title} · ${job.company || "GIU Nexus"}` : "Review applications and update hiring statuses."}
          </p>
        </div>

        {loading && (
          <div className="grid gap-6 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white shadow-sm" />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-bold text-[#0F172A]">Unable to load applicants</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">{error}</p>
            <button type="button" onClick={loadApplicants} className="mt-6 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && applications.length === 0 && (
          <RecruiterEmptyState title="No applicants yet" message="Applications for this job will appear here when students apply." />
        )}

        {!loading && !error && applications.length > 0 && (
          <>
            <div className="mb-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <RecruiterAnalyticsCard title="Pending" value={stats.pending} accentColor="bg-yellow-50 text-yellow-700" />
              <RecruiterAnalyticsCard title="Shortlisted" value={stats.shortlisted} accentColor="bg-blue-50 text-blue-700" />
              <RecruiterAnalyticsCard title="Accepted" value={stats.accepted} accentColor="bg-green-50 text-green-700" />
              <RecruiterAnalyticsCard title="Rejected" value={stats.rejected} accentColor="bg-red-50 text-red-700" />
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold capitalize transition ${
                    filter === status
                      ? "border-[#2563EB] bg-[#2563EB] text-white"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-blue-200 hover:text-[#2563EB]"
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            {displayedApplications.length === 0 ? (
              <RecruiterEmptyState title="No applicants in this status" message="Choose another status filter to continue reviewing applicants." />
            ) : (
              <ApplicantsTable
                applications={displayedApplications}
                updatingId={updatingId}
                onStatusAction={(application, status) => setPendingAction({ application, status })}
              />
            )}
          </>
        )}
      </div>

      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-[#0F172A]">Confirm status update</h2>
            <p className="mt-2 text-sm leading-6 text-[#475569]">
              Move this application to <span className="font-semibold text-[#0F172A]">{pendingAction.status}</span>?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setPendingAction(null)} className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-slate-50">
                Cancel
              </button>
              <button type="button" onClick={confirmStatusUpdate} className="rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default RecruiterApplicantsPage;

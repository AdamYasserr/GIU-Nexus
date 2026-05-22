import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  MapPin,
  Clock,
  Briefcase,
  ArrowLeft,
  CheckCircle2,
  User,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const CATEGORY_STYLES = {
  Frontend: "bg-[#DCFCE7] text-[#166534]",
  Backend: "bg-[#DBEAFE] text-[#1D4ED8]",
  "AI/ML": "bg-[#F3E8FF] text-[#7E22CE]",
  DevOps: "bg-[#CCFBF1] text-[#0F766E]",
  "Data Engineering": "bg-[#FED7AA] text-[#C2410C]",
  Other: "bg-[#F1F5F9] text-[#475569]",
};

const TYPE_LABELS = {
  "full-time": "Full Time",
  "part-time": "Part Time",
  internship: "Internship",
};

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [coverLetter, setCoverLetter] = useState("");
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState(null);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    fetchJob();
  }, [id]);

  async function fetchJob() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/jobs/${id}`);
      setJob(res.data.job);
    } catch (err) {
      setError("Job not found or failed to load.");
    } finally {
      setLoading(false);
    }
  }

  async function handleApply() {
    setApplying(true);
    setApplyError(null);
    try {
      await api.post(`/jobs/${id}/apply`, { coverLetter });
      setApplied(true);
      setShowApplyModal(false);
    } catch (err) {
      setApplyError(
        err.response?.data?.message || "Failed to apply. Please try again."
      );
    } finally {
      setApplying(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-4">
        <p className="text-[#991B1B] bg-[#FEE2E2] px-6 py-3 rounded-xl text-sm font-medium">
          {error || "Job not found"}
        </p>
        <button
          onClick={() => navigate("/jobs")}
          className="text-sm text-[#2563EB] hover:underline"
        >
          Back to Jobs
        </button>
      </div>
    );
  }

  const categoryStyle =
    CATEGORY_STYLES[job.category] || CATEGORY_STYLES["Other"];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Back */}
        <button
          onClick={() => navigate("/jobs")}
          className="flex items-center gap-2 text-sm text-[#475569] hover:text-[#0F172A] mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Jobs
        </button>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_2px_8px_rgba(0,0,0,0.05)] overflow-hidden">
          {/* Header */}
          <div className="p-8 border-b border-[#E2E8F0]">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-[#0F172A] text-2xl font-bold leading-tight">
                  {job.title}
                </h1>
                <p className="text-[#475569] text-base mt-1">{job.company}</p>
              </div>
              <span
                className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full ${categoryStyle}`}
              >
                {job.category || "Other"}
              </span>
            </div>

            {/* Meta chips */}
            <div className="flex flex-wrap gap-3 mb-6">
              <span className="flex items-center gap-1.5 text-sm text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1.5 rounded-lg">
                <MapPin size={14} className="text-[#94A3B8]" />
                {job.location}
              </span>
              <span className="flex items-center gap-1.5 text-sm text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1.5 rounded-lg">
                <Clock size={14} className="text-[#94A3B8]" />
                {TYPE_LABELS[job.type] || job.type}
              </span>
              {job.salary && (
                <span className="flex items-center gap-1.5 text-sm text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1.5 rounded-lg">
                  <Briefcase size={14} className="text-[#94A3B8]" />
                  {job.salary.toLocaleString()} EGP/mo
                </span>
              )}
              <span
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg ${
                  job.status === "open"
                    ? "bg-[#DCFCE7] text-[#166534]"
                    : "bg-[#F1F5F9] text-[#475569]"
                }`}
              >
                {job.status === "open" ? "Open" : "Closed"}
              </span>
            </div>

            {/* Apply button */}
            {user?.role === "jobSeeker" && (
              <div>
                {applied ? (
                  <div className="flex items-center gap-2 text-[#166534] bg-[#DCFCE7] px-5 py-2.5 rounded-xl text-sm font-semibold w-fit">
                    <CheckCircle2 size={16} />
                    Application Submitted
                  </div>
                ) : (
                  <button
                    disabled={job.status !== "open"}
                    onClick={() => setShowApplyModal(true)}
                    className="px-6 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Body */}
          <div className="p-8 space-y-8">
            {/* Description */}
            <section>
              <h2 className="text-[#0F172A] font-semibold text-base mb-3">
                Job Description
              </h2>
              <p className="text-[#475569] text-sm leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </section>

            {/* Requirements */}
            {job.requirements?.length > 0 && (
              <section>
                <h2 className="text-[#0F172A] font-semibold text-base mb-3">
                  Requirements
                </h2>
                <ul className="space-y-2">
                  {job.requirements.map((req, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-[#475569]"
                    >
                      <CheckCircle2
                        size={15}
                        className="text-[#2563EB] shrink-0 mt-0.5"
                      />
                      {req}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Slots */}
            {job.totalSlots && (
              <section>
                <h2 className="text-[#0F172A] font-semibold text-base mb-2">
                  Open Positions
                </h2>
                <p className="text-[#475569] text-sm">{job.totalSlots} slot(s)</p>
              </section>
            )}

            {/* Posted by */}
            {job.createdBy && (
              <section className="pt-4 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-2 text-sm text-[#94A3B8]">
                  <User size={14} />
                  Posted by{" "}
                  <span className="text-[#475569] font-medium">
                    {job.createdBy.name}
                  </span>
                  &nbsp;·&nbsp;
                  {new Date(job.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xl w-full max-w-md p-6">
            <h2 className="text-[#0F172A] font-bold text-lg mb-1">
              Apply to {job.title}
            </h2>
            <p className="text-[#475569] text-sm mb-5">{job.company}</p>

            <label className="block text-xs font-medium text-[#475569] mb-1.5">
              Cover Letter{" "}
              <span className="text-[#94A3B8] font-normal">(optional)</span>
            </label>
            <textarea
              rows={5}
              placeholder="Tell the recruiter why you're a great fit..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent resize-none transition"
            />

            {applyError && (
              <p className="mt-3 text-xs text-[#991B1B] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                {applyError}
              </p>
            )}

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => {
                  setShowApplyModal(false);
                  setApplyError(null);
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#CBD5E1] text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={applying}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {applying ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

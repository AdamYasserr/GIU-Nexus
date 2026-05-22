import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getJobById, saveJob } from "../services/jobService";
import { applyToJob } from "../services/applicationService";
import AuthContext from "../context/AuthContext";
import CategoryBadge from "../components/jobs/CategoryBadge";
import SkillChip from "../components/jobs/SkillChip";
import SaveJobButton from "../components/jobs/SaveJobButton";

// ── Icons ──────────────────────────────────────────────────────────────────
function ArrowLeftIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
  );
}
function LocationIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
    </svg>
  );
}
function BriefcaseIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.073a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-4.073M16.5 9.75V6.75A2.25 2.25 0 0014.25 4.5h-4.5A2.25 2.25 0 007.5 6.75v3M3.75 14.15h16.5" />
    </svg>
  );
}
function CurrencyIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 11.219 12.768 11 12 11c-.768 0-1.536-.219-2.121-.659-1.172-.879-1.172-2.303 0-3.182A3.003 3.003 0 0112 6.5" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}
function ExclamationIcon() {
  return (
    <svg className="w-8 h-8 text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    </svg>
  );
}

// ── Toast ──────────────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  const styles = {
    success: "bg-green-50 border-green-200 text-green-800",
    error:   "bg-red-50 border-red-200 text-red-800",
    info:    "bg-blue-50 border-blue-200 text-blue-800",
  };

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium animate-fade-in ${styles[type] ?? styles.info}`}>
      {type === "success" && <CheckIcon />}
      {message}
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100 text-lg leading-none">&times;</button>
    </div>
  );
}

// ── Skeleton ───────────────────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col gap-4">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-200 shrink-0" />
          <div className="flex-1 flex flex-col gap-2.5">
            <div className="h-6 w-2/3 bg-slate-200 rounded-md" />
            <div className="h-4 w-1/3 bg-slate-100 rounded-md" />
            <div className="flex gap-2">
              <div className="h-4 w-24 bg-slate-100 rounded-md" />
              <div className="h-4 w-24 bg-slate-100 rounded-md" />
            </div>
          </div>
        </div>
        <div className="flex gap-3 pt-2 border-t border-slate-100">
          <div className="flex-1 h-10 bg-slate-200 rounded-xl" />
          <div className="w-24 h-10 bg-slate-100 rounded-xl" />
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col gap-3">
        <div className="h-5 w-32 bg-slate-200 rounded-md" />
        {[100, 95, 88, 75].map((w) => (
          <div key={w} className="h-3 bg-slate-100 rounded-md" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

// ── Helpers ────────────────────────────────────────────────────────────────
function MetaPill({ icon: Icon, label }) {
  if (!label) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-[#475569]">
      <Icon />
      {label}
    </span>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
      <h2 className="text-base font-semibold text-[#0F172A] mb-4">{title}</h2>
      {children}
    </div>
  );
}

function ProseBlock({ text }) {
  if (!text) return <p className="text-sm text-[#94A3B8]">Not provided.</p>;
  const lines = text.split(/\n/).map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
  if (lines.length <= 1) return <p className="text-sm text-[#475569] leading-relaxed">{text}</p>;
  return (
    <ul className="space-y-2">
      {lines.map((line, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-[#475569] leading-relaxed">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
          {line}
        </li>
      ))}
    </ul>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function JobDetailPage() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { user }     = useContext(AuthContext);

  const [job,        setJob]        = useState(null);
  const [pageStatus, setPageStatus] = useState("loading");
  const [errorMsg,   setErrorMsg]   = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Apply state
  const [applied,       setApplied]       = useState(false);
  const [applyLoading,  setApplyLoading]  = useState(false);
  const [toast,         setToast]         = useState(null);

  const isStudent = user?.role === "student";

  // ── Fetch job ────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setPageStatus("loading");
      setErrorMsg("");
      try {
        const data = await getJobById(id);
        if (!cancelled) {
          const resolved = data?.data ?? data?.job ?? data;
          setJob(resolved);
          setApplied(resolved?.hasApplied ?? false);
          setPageStatus("success");
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err.response?.data?.message || err.message || "Failed to load job.");
          setPageStatus("error");
        }
      }
    };

    load();
    return () => { cancelled = true; };
  }, [id, retryCount]);

  // ── Handlers ─────────────────────────────────────────────────────────
  const handleSaveToggle = async (jobId) => {
    await saveJob(jobId);
  };

  const handleApply = async () => {
    if (!user) { navigate("/login"); return; }
    if (applied || applyLoading) return;

    setApplyLoading(true);
    try {
      await applyToJob(id);
      setApplied(true);
      setToast({ message: "Application submitted successfully!", type: "success" });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to submit application.";
      // Treat "already applied" as a soft state update, not an error
      if (err.response?.status === 409 || msg.toLowerCase().includes("already")) {
        setApplied(true);
        setToast({ message: "You have already applied to this job.", type: "info" });
      } else {
        setToast({ message: msg, type: "error" });
      }
    } finally {
      setApplyLoading(false);
    }
  };

  // Apply button label + style
  const applyLabel = applyLoading
    ? "Submitting…"
    : applied
      ? "Applied ✓"
      : "Apply Now";

  const applyDisabled = job?.status !== "open" || applied || applyLoading;

  const applyClass = applied
    ? "flex-1 sm:flex-none sm:px-8 py-2.5 rounded-xl bg-green-600 text-white text-sm font-semibold cursor-default transition-colors"
    : `flex-1 sm:flex-none sm:px-8 py-2.5 rounded-xl text-sm font-semibold transition-colors
       ${applyDisabled
         ? "bg-slate-200 text-slate-400 cursor-not-allowed"
         : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800"}`;

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      {/* Breadcrumb */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm text-[#475569] hover:text-blue-600 transition-colors"
          >
            <ArrowLeftIcon />
            Back to Jobs
          </button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">

        {pageStatus === "loading" && <DetailSkeleton />}

        {pageStatus === "error" && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
              <ExclamationIcon />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#0F172A] mb-1">Could not load this job</h3>
              <p className="text-sm text-[#475569] max-w-sm">{errorMsg}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setRetryCount((c) => c + 1)}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
              >
                Try Again
              </button>
              <Link to="/jobs" className="px-5 py-2 rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-[#475569] hover:border-blue-300 hover:text-blue-600 transition">
                Browse Jobs
              </Link>
            </div>
          </div>
        )}

        {pageStatus === "success" && job && (
          <>
            {/* ── Hero card ─────────────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 font-bold text-xl shrink-0 select-none">
                  {job.company?.charAt(0) ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start gap-2 mb-1">
                    <h1 className="text-xl font-bold text-[#0F172A] leading-snug">{job.title}</h1>
                    <CategoryBadge category={job.category} />
                  </div>
                  <p className="text-sm font-medium text-[#475569] mb-3">{job.company}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    <MetaPill icon={LocationIcon} label={job.location} />
                    <MetaPill icon={BriefcaseIcon} label={job.type} />
                    <MetaPill icon={CurrencyIcon}  label={job.salary} />
                    <MetaPill icon={CalendarIcon}  label={formatDate(job.createdAt) ? `Posted ${formatDate(job.createdAt)}` : null} />
                    {job.totalSlots && (
                      <MetaPill icon={UserIcon} label={`${job.totalSlots} open slot${job.totalSlots !== 1 ? "s" : ""}`} />
                    )}
                  </div>
                </div>
              </div>

              {job.status && (
                <div className="mt-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold
                    ${job.status === "open"
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-slate-100 text-slate-500 border border-slate-200"}`}>
                    {job.status === "open" ? "● Actively hiring" : "Closed"}
                  </span>
                </div>
              )}

              {/* CTA row — only show apply for students */}
              <div className="flex items-center gap-3 mt-5 pt-5 border-t border-[#E2E8F0]">
                {isStudent && (
                  <button onClick={handleApply} disabled={applyDisabled} className={applyClass}>
                    {applyLoading && (
                      <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 align-middle" />
                    )}
                    {applyLabel}
                  </button>
                )}
                <SaveJobButton
                  jobId={job._id}
                  initialSaved={job.isSaved ?? false}
                  onToggle={handleSaveToggle}
                />
                {isStudent && applied && (
                  <Link
                    to="/my-applications"
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2 transition"
                  >
                    View my applications →
                  </Link>
                )}
              </div>
            </div>

            {job.description && (
              <Section title="About this role">
                <ProseBlock text={job.description} />
              </Section>
            )}

            {job.requirements?.length > 0 && (
              <Section title="Requirements">
                <ul className="space-y-2">
                  {job.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[#475569] leading-relaxed">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                      {req}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {(job.requiredSkills?.length > 0 || job.requirements?.length > 0) && (
              <Section title="Skills & Technologies">
                <div className="flex flex-wrap gap-2">
                  {(job.requiredSkills ?? job.requirements ?? []).map((skill) => (
                    <SkillChip key={skill} skill={skill} />
                  ))}
                </div>
              </Section>
            )}

            {job.createdBy && (
              <Section title="Posted by">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-500 font-semibold text-sm shrink-0">
                    {(job.createdBy.name ?? job.createdBy.email ?? "?").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    {job.createdBy.name  && <p className="text-sm font-semibold text-[#0F172A]">{job.createdBy.name}</p>}
                    {job.createdBy.email && <p className="text-xs text-[#94A3B8]">{job.createdBy.email}</p>}
                  </div>
                </div>
              </Section>
            )}

            {/* Sticky mobile CTA — students only */}
            {isStudent && (
              <div className="sticky bottom-4 sm:hidden">
                <button
                  onClick={handleApply}
                  disabled={applyDisabled}
                  className={`w-full py-3.5 rounded-2xl text-sm font-bold shadow-lg transition
                    ${applied
                      ? "bg-green-600 text-white cursor-default"
                      : applyDisabled
                        ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                        : "bg-blue-600 text-white hover:bg-blue-700"}`}
                >
                  {applyLabel}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
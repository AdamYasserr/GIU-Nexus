import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Toast from "../components/common/Toast";
import {
  getRecruiterJobById,
  updateRecruiterJob,
} from "../services/recruiterJobService";

const CATEGORIES = [
  "Software Engineering",
  "Data Science",
  "Cybersecurity",
  "UI/UX",
  "Product Management",
  "DevOps",
  "Mobile Development",
  "AI/ML",
  "Other",
];

const EMPLOYMENT_TYPES = [
  { label: "Full-time", value: "full-time" },
  { label: "Part-time", value: "part-time" },
  { label: "Internship", value: "internship" },
];

const FieldError = ({ message }) => {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-red-600">{message}</p>;
};

const EditSkeleton = () => (
  <div className="animate-pulse rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
    <div className="grid gap-6 lg:grid-cols-2">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index}>
          <div className="h-4 w-24 rounded bg-slate-200" />
          <div className="mt-2 h-12 rounded-xl bg-slate-100" />
        </div>
      ))}
      <div className="lg:col-span-2">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="mt-2 h-32 rounded-xl bg-slate-100" />
      </div>
    </div>
  </div>
);

const EditJobPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const minDeadline = useMemo(() => new Date().toISOString().split("T")[0], []);

  const [form, setForm] = useState(null);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [toast, setToast] = useState(null);

  const loadJob = useCallback(async () => {
    setLoading(true);
    setPageError("");

    try {
      const job = await getRecruiterJobById(id);
      setForm({
        title: job.title || "",
        company: job.company || "",
        description: job.description || "",
        location: job.location || "",
        category: job.category || "Other",
        employmentType: job.type || "full-time",
        salary: job.salary ?? "",
        status: job.status || "open",
        totalSlots: job.totalSlots || 1,
        applicationDeadline: job.applicationDeadline ? job.applicationDeadline.split("T")[0] : "",
      });
      setSkills(job.requirements || job.requiredSkills || []);
    } catch (err) {
      setPageError(err.response?.data?.message || "Failed to load job.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  };

  const addSkill = () => {
    const nextSkill = skillInput.trim();
    if (!nextSkill) {
      setErrors((current) => ({ ...current, requiredSkills: "Skill cannot be empty." }));
      return;
    }

    if (!skills.some((skill) => skill.toLowerCase() === nextSkill.toLowerCase())) {
      setSkills((current) => [...current, nextSkill]);
    }

    setSkillInput("");
    setErrors((current) => ({ ...current, requiredSkills: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    const deadline = form.applicationDeadline ? new Date(`${form.applicationDeadline}T23:59:59`) : null;

    if (!form.title.trim()) nextErrors.title = "Job title is required.";
    if (!form.company.trim()) nextErrors.company = "Company name is required.";
    if (!form.description.trim()) nextErrors.description = "Description is required.";
    if (form.description.trim() && form.description.trim().length < 50) {
      nextErrors.description = "Description must be at least 50 characters.";
    }
    if (!form.location.trim()) nextErrors.location = "Location is required.";
    if (!form.category) nextErrors.category = "Category is required.";
    if (!form.employmentType) nextErrors.employmentType = "Employment type is required.";
    if (!form.status) nextErrors.status = "Status is required.";
    if (!form.totalSlots || Number(form.totalSlots) < 1) nextErrors.totalSlots = "At least one slot is required.";
    if (form.salary !== "" && Number(form.salary) < 0) nextErrors.salary = "Salary cannot be negative.";
    if (deadline && deadline < new Date()) nextErrors.applicationDeadline = "Deadline must be today or later.";
    if (skills.length === 0) nextErrors.requiredSkills = "Add at least one required skill.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);

    try {
      await updateRecruiterJob(id, {
        ...form,
        title: form.title.trim(),
        company: form.company.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        salary: form.salary === "" ? undefined : Number(form.salary),
        requiredSkills: skills,
      });
      setToast({ msg: "Job updated successfully", type: "success" });
      setTimeout(() => {
        navigate("/recruiter/jobs", {
          state: { toast: { msg: "Job updated successfully", type: "success" } },
        });
      }, 700);
    } catch (err) {
      setToast({ msg: err.response?.data?.message || "Failed to update job", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-6 py-10 font-sans">
        <div className="mx-auto max-w-5xl">
          <EditSkeleton />
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-6 py-10 font-sans">
        <div className="mx-auto max-w-5xl rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-bold text-[#0F172A]">Unable to load job</h1>
          <p className="mt-2 text-sm text-[#475569]">{pageError}</p>
          <button type="button" onClick={loadJob} className="mt-6 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8">
          <Link to="/recruiter/jobs" className="text-sm font-semibold text-[#2563EB] hover:text-blue-700">
            Back to jobs
          </Link>
          <h1 className="mt-4 text-3xl font-bold text-[#0F172A]">Edit Job</h1>
          <p className="mt-2 text-sm font-medium text-[#475569]">Update job details, requirements, and publishing status.</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="title">Job Title</label>
              <input id="title" value={form.title} onChange={(event) => updateField("title", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100" />
              <FieldError message={errors.title} />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="company">Company</label>
              <input id="company" value={form.company} onChange={(event) => updateField("company", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100" />
              <FieldError message={errors.company} />
            </div>

            <div className="lg:col-span-2">
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="description">Description</label>
              <textarea id="description" rows={6} value={form.description} onChange={(event) => updateField("description", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100" />
              <FieldError message={errors.description} />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="location">Location</label>
              <input id="location" value={form.location} onChange={(event) => updateField("location", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100" />
              <FieldError message={errors.location} />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="category">Category</label>
              <select id="category" value={form.category} onChange={(event) => updateField("category", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100">
                {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
              <FieldError message={errors.category} />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="employmentType">Employment Type</label>
              <select id="employmentType" value={form.employmentType} onChange={(event) => updateField("employmentType", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100">
                {EMPLOYMENT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
              </select>
              <FieldError message={errors.employmentType} />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="status">Status</label>
              <select id="status" value={form.status} onChange={(event) => updateField("status", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100">
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </select>
              <FieldError message={errors.status} />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="salary">Salary</label>
              <input id="salary" type="number" min="0" value={form.salary} onChange={(event) => updateField("salary", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100" />
              <FieldError message={errors.salary} />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="totalSlots">Open Slots</label>
              <input id="totalSlots" type="number" min="1" value={form.totalSlots} onChange={(event) => updateField("totalSlots", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100" />
              <FieldError message={errors.totalSlots} />
            </div>

            <div>
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="applicationDeadline">Application Deadline</label>
              <input id="applicationDeadline" type="date" min={minDeadline} value={form.applicationDeadline} onChange={(event) => updateField("applicationDeadline", event.target.value)} className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100" />
              <FieldError message={errors.applicationDeadline} />
            </div>

            <div className="lg:col-span-2">
              <label className="text-sm font-semibold text-[#0F172A]" htmlFor="skill">Required Skills</label>
              <div className="mt-2 flex gap-2">
                <input
                  id="skill"
                  value={skillInput}
                  onChange={(event) => setSkillInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addSkill();
                    }
                  }}
                  className="min-w-0 flex-1 rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  placeholder="Add a skill"
                />
                <button type="button" onClick={addSkill} className="rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
                  Add
                </button>
              </div>
              <FieldError message={errors.requiredSkills} />
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                    {skill}
                    <button type="button" onClick={() => setSkills((current) => current.filter((item) => item !== skill))} className="text-blue-500 hover:text-blue-800">
                      x
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#E2E8F0] pt-6 sm:flex-row sm:justify-end">
            <Link to="/recruiter/jobs" className="inline-flex justify-center rounded-xl border border-[#E2E8F0] px-6 py-3 text-sm font-semibold text-[#0F172A] hover:bg-slate-50">
              Cancel
            </Link>
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70">
              {saving ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Saving...
                </span>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default EditJobPage;

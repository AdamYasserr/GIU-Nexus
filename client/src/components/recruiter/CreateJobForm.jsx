import { useMemo, useState } from "react";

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

const EXPERIENCE_LEVELS = [
  "Entry Level",
  "Junior",
  "Mid Level",
  "Senior",
  "Lead",
];

const initialForm = {
  title: "",
  company: "",
  description: "",
  location: "",
  category: "Software Engineering",
  employmentType: "full-time",
  salary: "",
  experienceLevel: "Entry Level",
  applicationDeadline: "",
};

const FieldError = ({ message }) => {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-red-600">{message}</p>;
};

const CreateJobForm = ({ onSubmit, submitting = false }) => {
  const [form, setForm] = useState(initialForm);
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [errors, setErrors] = useState({});

  const minDeadline = useMemo(() => new Date().toISOString().split("T")[0], []);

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

    if (skills.some((skill) => skill.toLowerCase() === nextSkill.toLowerCase())) {
      setSkillInput("");
      return;
    }

    setSkills((current) => [...current, nextSkill]);
    setSkillInput("");
    setErrors((current) => ({ ...current, requiredSkills: "" }));
  };

  const removeSkill = (skillToRemove) => {
    setSkills((current) => current.filter((skill) => skill !== skillToRemove));
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill();
    }
  };

  const validate = () => {
    const nextErrors = {};
    const deadline = form.applicationDeadline ? new Date(`${form.applicationDeadline}T23:59:59`) : null;

    if (!form.title.trim()) nextErrors.title = "Job title is required.";
    if (!form.company.trim()) nextErrors.company = "Company name is required.";
    if (!form.description.trim()) nextErrors.description = "Job description is required.";
    if (form.description.trim() && form.description.trim().length < 50) {
      nextErrors.description = "Description must be at least 50 characters.";
    }
    if (!form.location.trim()) nextErrors.location = "Location is required.";
    if (!form.category) nextErrors.category = "Category is required.";
    if (!form.employmentType) nextErrors.employmentType = "Employment type is required.";
    if (!form.experienceLevel) nextErrors.experienceLevel = "Experience level is required.";
    if (!form.applicationDeadline) nextErrors.applicationDeadline = "Application deadline is required.";
    if (deadline && deadline < new Date()) nextErrors.applicationDeadline = "Deadline must be today or later.";
    if (skills.length === 0) nextErrors.requiredSkills = "Add at least one required skill.";
    if (form.salary && Number(form.salary) < 0) nextErrors.salary = "Salary cannot be negative.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: form.title.trim(),
      company: form.company.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      category: form.category,
      employmentType: form.employmentType,
      salary: form.salary ? Number(form.salary) : undefined,
      requiredSkills: skills,
      experienceLevel: form.experienceLevel,
      applicationDeadline: form.applicationDeadline,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="title">Job Title</label>
          <input
            id="title"
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            placeholder="Frontend Engineer"
          />
          <FieldError message={errors.title} />
        </div>

        <div>
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="company">Company Name</label>
          <input
            id="company"
            value={form.company}
            onChange={(event) => updateField("company", event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            placeholder="Omar Ogaiz"
          />
          <FieldError message={errors.company} />
        </div>

        <div className="lg:col-span-2">
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="description">Job Description</label>
          <textarea
            id="description"
            value={form.description}
            onChange={(event) => updateField("description", event.target.value)}
            rows={6}
            className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            placeholder="Describe responsibilities, expectations, and team context."
          />
          <FieldError message={errors.description} />
        </div>

        <div>
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="location">Location</label>
          <input
            id="location"
            value={form.location}
            onChange={(event) => updateField("location", event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            placeholder="Cairo, Egypt"
          />
          <FieldError message={errors.location} />
        </div>

        <div>
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="category">Category</label>
          <select
            id="category"
            value={form.category}
            onChange={(event) => updateField("category", event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <FieldError message={errors.category} />
        </div>

        <div>
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="employmentType">Employment Type</label>
          <select
            id="employmentType"
            value={form.employmentType}
            onChange={(event) => updateField("employmentType", event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          >
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
          <FieldError message={errors.employmentType} />
        </div>

        <div>
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="salary">Salary</label>
          <input
            id="salary"
            type="number"
            min="0"
            value={form.salary}
            onChange={(event) => updateField("salary", event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
            placeholder="25000"
          />
          <FieldError message={errors.salary} />
        </div>

        <div>
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="experienceLevel">Experience Level</label>
          <select
            id="experienceLevel"
            value={form.experienceLevel}
            onChange={(event) => updateField("experienceLevel", event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          >
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
          <FieldError message={errors.experienceLevel} />
        </div>

        <div>
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="applicationDeadline">Application Deadline</label>
          <input
            id="applicationDeadline"
            type="date"
            min={minDeadline}
            value={form.applicationDeadline}
            onChange={(event) => updateField("applicationDeadline", event.target.value)}
            className="mt-2 w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          />
          <FieldError message={errors.applicationDeadline} />
        </div>

        <div className="lg:col-span-2">
          <label className="text-sm font-semibold text-[#0F172A]" htmlFor="requiredSkills">Required Skills</label>
          <div className="mt-2 flex gap-2">
            <input
              id="requiredSkills"
              value={skillInput}
              onChange={(event) => setSkillInput(event.target.value)}
              onKeyDown={handleSkillKeyDown}
              className="min-w-0 flex-1 rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm text-[#0F172A] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
              placeholder="React"
            />
            <button
              type="button"
              onClick={addSkill}
              className="rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          <FieldError message={errors.requiredSkills} />

          {skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span key={skill} className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-blue-500 transition hover:text-blue-800"
                    aria-label={`Remove ${skill}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#E2E8F0] pt-6 sm:flex-row sm:justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Publishing...
            </span>
          ) : (
            "Publish Job"
          )}
        </button>
      </div>
    </form>
  );
};

export default CreateJobForm;

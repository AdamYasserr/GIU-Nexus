import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CreateJobForm from "../components/recruiter/CreateJobForm";
import Toast from "../components/common/Toast";
import { createRecruiterJob } from "../services/recruiterJobService";

const CreateJobPage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const handleCreateJob = async (jobData) => {
    setSubmitting(true);

    try {
      await createRecruiterJob(jobData);
      setToast({ msg: "Job published successfully", type: "success" });
      setTimeout(() => {
        navigate("/recruiter/jobs", {
          state: { toast: { msg: "Job published successfully", type: "success" } },
        });
      }, 700);
    } catch (err) {
      setToast({
        msg: err.response?.data?.message || "Failed to publish job",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8">
          <Link to="/recruiter/jobs" className="text-sm font-semibold text-[#2563EB] transition hover:text-blue-700">
            Back to jobs
          </Link>
          <h1 className="mt-4 text-3xl font-bold text-[#0F172A]">Create Job</h1>
          <p className="mt-2 text-sm font-medium text-[#475569]">
            Add job details, required skills, and publish the role to GIU Nexus students.
          </p>
        </div>

        <CreateJobForm onSubmit={handleCreateJob} submitting={submitting} />
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default CreateJobPage;

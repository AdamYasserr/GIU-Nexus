const EditJobPage = () => {
  return (
    <div>
      <h1 className="text-page font-bold">
        Edit Job
      </h1>
    </div>
  );
};

export default EditJobPage;
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import JobForm from "../components/JobForm";
import CategoryBadge from "../components/CategoryBadge";

import {
  getJob,
  updateJob,
} from "../services/jobService";

function EditJobPage() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await getJob(id);

        // adjust if backend response shape differs
        setJob(response.data.job);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to load job"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleSubmit = async (formData) => {
    try {
      const response = await updateJob(
        id,
        formData
      );

      setJob(response.data.job);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update job"
      );
    }
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div>
      <h1>Edit Job</h1>

      <JobForm
        initialData={job}
        onSubmit={handleSubmit}
      />

      {job?.category && (
        <div style={{ marginTop: "20px" }}>
          <h3>AI Assigned Category</h3>

          <CategoryBadge
            category={job.category}
          />
        </div>
      )}
    </div>
  );
}

export default EditJobPage;
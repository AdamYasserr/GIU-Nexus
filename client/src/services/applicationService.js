import api from "../api/api";

// POST /api/applications/:jobId
export const applyToJob = async (jobId) => {
  const res = await api.post(`/applications/${jobId}`);
  return res.data;
};

// GET /api/applications/my
export const getMyApplications = async () => {
  const res = await api.get("/applications/my");
  return res.data.applications ?? res.data ?? [];
};

// GET /api/applications/job/:jobId
export const getJobApplicants = async (jobId) => {
  const res = await api.get(`/applications/job/${jobId}`);
  return res.data.applications ?? res.data ?? [];
};

// PATCH /api/applications/:id/status
export const updateApplicationStatus = async (applicationId, status) => {
  const res = await api.patch(`/applications/${applicationId}/status`, { status });
  return res.data;
};

// Check if student already applied to a job
export const checkApplication = async (jobId) => {
  try {
    const res = await api.get(`/applications/check/${jobId}`);
    return res.data.applied ?? false;
  } catch {
    return false;
  }
};
import api from "../api/api";

// ── Jobs ──────────────────────────────────────────────────
export const getJobs = async (params = {}) => {
  const res = await api.get("/jobs", { params });
  return res.data;
};

export const getJobById = async (id) => {
  const res = await api.get(`/jobs/${id}`);
  return res.data;
};

// ── Saved Jobs ────────────────────────────────────────────
export const getSavedJobs = async () => {
  const res = await api.get("/jobs/saved");
  return res.data.savedJobs ?? res.data.jobs ?? res.data ?? [];
};

export const saveJob = async (jobId) => {
  const res = await api.post(`/jobs/${jobId}/save`);
  return res.data;
};

export const unsaveJob = async (jobId) => {
  const res = await api.post(`/jobs/${jobId}/save`);
  return res.data;
};

// ── Recommendations ───────────────────────────────────────
export const getRecommendedJobs = async () => {
  const res = await api.get("/jobs/recommended");
  return res.data.jobs ?? res.data ?? [];
};
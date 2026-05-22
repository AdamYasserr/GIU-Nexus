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
  // Backend: GET /api/jobs/saved → { success, jobs: [...] }
  const res = await api.get("/jobs/saved");
  return Array.isArray(res.data.jobs) ? res.data.jobs : [];
};

export const saveJob = async (jobId) => {
  // Backend: POST /api/jobs/:id/save → toggles save/unsave
  const res = await api.post(`/jobs/${jobId}/save`);
  return res.data; // { success, saved: boolean, message }
};

export const unsaveJob = async (jobId) => {
  // Same toggle endpoint — calling it again unsaves
  const res = await api.post(`/jobs/${jobId}/save`);
  return res.data;
};

// ── Recommendations ───────────────────────────────────────
export const getRecommendedJobs = async () => {
  const res = await api.get("/jobs/recommended");
  return res.data.jobs ?? res.data ?? [];
};
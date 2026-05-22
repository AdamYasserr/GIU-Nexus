import api from "../api/api";

export const getAdminDashboard = async () => {
  const res = await api.get("/admin/dashboard");
  return res.data;
};

export const getAdminRecruiters = async () => {
  const res = await api.get("/admin/recruiters");
  return res.data;
};

export const getAdminUsers = async () => {
  const res = await api.get("/admin/users");
  return res.data;
};

export const getAdminJobs = async () => {
  const res = await api.get("/admin/jobs");
  return res.data;
};

export const updateRecruiterStatus = async (recruiterId, status) => {
  const res = await api.patch(`/admin/recruiters/${recruiterId}/status`, { status });
  return res.data;
};

export const deleteAdminUser = async (userId) => {
  const res = await api.delete(`/admin/users/${userId}`);
  return res.data;
};

export const deleteAdminJob = async (jobId) => {
  const res = await api.delete(`/admin/jobs/${jobId}`);
  return res.data;
};

import api from "../api/api";

const extractJob = (data) => data.job ?? data.data?.job ?? data.data ?? data;
const extractJobs = (data) => data.jobs ?? data.data ?? data ?? [];

export const createRecruiterJob = async (jobData) => {
  const payload = {
    ...jobData,
    type: jobData.employmentType,
    requirements: jobData.requiredSkills,
    totalSlots: Number(jobData.totalSlots || 1),
    status: "open",
  };

  const res = await api.post("/jobs", payload);
  return res.data;
};

export const getRecruiterJobs = async () => {
  const res = await api.get("/recruiter/jobs");
  return extractJobs(res.data);
};

export const getRecruiterJobById = async (jobId) => {
  const res = await api.get(`/jobs/${jobId}`);
  return extractJob(res.data);
};

export const updateRecruiterJob = async (jobId, jobData) => {
  const payload = {
    ...jobData,
    type: jobData.employmentType ?? jobData.type,
    requirements: jobData.requiredSkills ?? jobData.requirements,
    totalSlots: Number(jobData.totalSlots || 1),
  };

  delete payload.employmentType;
  delete payload.requiredSkills;

  const res = await api.put(`/jobs/${jobId}`, payload);
  return extractJob(res.data);
};

export const deleteRecruiterJob = async (jobId) => {
  const res = await api.delete(`/jobs/${jobId}`);
  return res.data;
};

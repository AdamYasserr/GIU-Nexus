import api from "../api/api";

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

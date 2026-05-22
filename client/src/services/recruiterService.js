import api from "../api/api";

const extractJobs = (data) => data.jobs ?? data.data ?? data ?? [];
const extractApplications = (data) => data.applications ?? data.data ?? data ?? [];

export const getRecruiterJobs = async () => {
  try {
    const res = await api.get("/recruiter/jobs");
    return extractJobs(res.data);
  } catch (error) {
    if (error.response?.status === 404) {
      const fallback = await api.get("/jobs/my");
      return extractJobs(fallback.data);
    }
    throw error;
  }
};

export const deleteRecruiterJob = async (jobId) => {
  const res = await api.delete(`/jobs/${jobId}`);
  return res.data;
};

export const getRecruiterJobApplicants = async (jobId) => {
  try {
    const res = await api.get(`/jobs/${jobId}/applicants`);
    return extractApplications(res.data);
  } catch (error) {
    if (error.response?.status === 404) {
      const fallback = await api.get(`/applications/job/${jobId}`);
      return extractApplications(fallback.data);
    }
    throw error;
  }
};

export const updateRecruiterApplicationStatus = async (applicationId, status) => {
  const res = await api.patch(`/applications/${applicationId}/status`, { status });
  return res.data;
};

export const getRecruiterDashboardStats = async () => {
  const jobs = await getRecruiterJobs();
  const applicantGroups = await Promise.all(
    jobs.map((job) =>
      getRecruiterJobApplicants(job._id)
        .then((applications) => ({ jobId: job._id, applications }))
        .catch(() => ({ jobId: job._id, applications: [] }))
    )
  );

  const allApplications = applicantGroups.flatMap((group) => group.applications);

  return {
    jobs,
    applicantGroups,
    stats: {
      totalJobs: jobs.length,
      totalApplicants: allApplications.length,
      pendingApplications: allApplications.filter((application) => (application.status ?? "pending") === "pending").length,
      shortlistedCandidates: allApplications.filter((application) => application.status === "shortlisted").length,
      acceptedCandidates: allApplications.filter((application) => application.status === "accepted").length,
    },
  };
};

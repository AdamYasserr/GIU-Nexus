import api from "../api/api";

export const getProfile = async () => {
  const res = await api.get("/profile");
  return res.data;
};

export const updateProfile = async (data) => {
  const res = await api.patch("/profile", data);
  return res.data;
};

export const changePassword = async (data) => {
  const res = await api.patch("/profile/change-password", data);
  return res.data;
};

export const extractSkills = async () => {
  const res = await api.post("/profile/extract-skills");
  return res.data;
};

import api from "../api/api";

export const getProfile = async () => {
  const res = await api.get("/profile");
  return res.data.user ?? res.data;
};

export const updateProfile = async (data) => {
  const res = await api.patch("/profile", data);
  return res.data.user ?? res.data;
};

export const uploadProfilePicture = async (file) => {
  const formData = new FormData();
  formData.append("profilePicture", file);
  const res = await api.post("/profile/picture", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const removeProfilePicture = async () => {
  const res = await api.delete("/profile/picture");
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
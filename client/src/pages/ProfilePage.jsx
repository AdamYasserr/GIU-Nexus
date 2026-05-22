import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import { useDarkMode } from "../context/DarkModeContext";
import {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  removeProfilePicture,
} from "../services/profileService";

import SkillChip from "../components/jobs/SkillChip";
import ExtractSkillsSection from "../components/jobs/ExtractSkillsSection";


import SkillChip from "../components/jobs/SkillChip";
import ExtractSkillsSection from "../components/jobs/ExtractSkillsSection";
/* ─── Sidebar ─────────────────────────────────────────────────────────── */
const NAV = [
  {
    label: "Overview",
    path: "/profile",
    icon: "M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z",
  },
  {
    label: "Edit Profile",
    path: "/profile/edit",
    icon: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  },
  {
    label: "Change Password",
    path: "/profile/change-password",
    icon: "M18 8h-1V6A5 5 0 007 6v2H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V10a2 2 0 00-2-2zm-6 9a2 2 0 110-4 2 2 0 010 4zm3.1-9H8.9V6a3.1 3.1 0 016.2 0v2z",
  },
  {
    label: "Applications",
    path: "/my-applications",
    icon: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM8 13h8v1.5H8V13zm0 3h8v1.5H8V16zm0-6h4v1.5H8V10z",
  },
  {
    label: "Saved Jobs",
    path: "/saved-jobs",
    icon: "M17 3H7a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2z",
  },
];


function Sidebar() {
  const { pathname } = useLocation();

  return (
    <aside className="w-56 shrink-0 border-r border-slate-100 dark:border-slate-800 flex flex-col py-6 bg-white dark:bg-slate-900 h-full">
      {NAV.map(({ label, path, icon }) => {
        const active = pathname === path;

        return (
          <Link
            key={path}
            to={path}
            style={{ textDecoration: "none" }}
            className={`flex items-center gap-3 px-5 py-2.5 text-sm font-medium transition-all border-l-[3px] ${
              active
                ? "border-blue-600 bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 shrink-0"
              fill="currentColor"
            >
              <path d={icon} />
            </svg>

            {label}
          </Link>
        );
      })}
    </aside>
  );
}

/* ─── Skeleton ────────────────────────────────────────────────────────── */
function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700 ${className}`}
    />
  );
}

function ProfileSkeleton() {
  return (
    <div className="flex h-full">
      <div className="w-64 p-6 border-r border-slate-100 dark:border-slate-800 flex flex-col items-center gap-4">
        <Skeleton className="w-28 h-28 rounded-full" />
        <Skeleton className="w-32 h-4" />
        <Skeleton className="w-24 h-3" />
      </div>

      <div className="flex-1 p-8 flex flex-col gap-6">
        <Skeleton className="w-48 h-5" />
        <Skeleton className="w-full h-20" />
      </div>
    </div>
  );
}

/* ─── Toast ───────────────────────────────────────────────────────────── */
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors =
    type === "success"
      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
      : "bg-red-50 border-red-200 text-red-700";

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${colors}`}
    >
      {msg}

      <button
        onClick={onClose}
        className="ml-1 opacity-60 hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}

/* ─── Avatar ──────────────────────────────────────────────────────────── */
function Avatar({ src, name, onUpload }) {
  const fileRef = useRef(null);

  return (
    <div
      className="relative group cursor-pointer"
      onClick={() => fileRef.current?.click()}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className="w-24 h-24 rounded-full object-cover ring-4 ring-white dark:ring-slate-900 shadow-md"
        />
      ) : (
        <div className="w-24 h-24 rounded-full ring-4 ring-white dark:ring-slate-900 shadow-md flex items-center justify-center font-bold text-white bg-blue-600 text-3xl">
          {name?.charAt(0)?.toUpperCase() || "?"}
        </div>
      )}

      {onUpload && (
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files[0];
            if (f) onUpload(f);
          }}
        />
      )}
    </div>
  );
}

/* ─── Main Page ───────────────────────────────────────────────────────── */
export default function ProfilePage() {
  const { user } = useContext(AuthContext);
  const { isDarkMode } = useDarkMode();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({
    name: user?.name || "",
    bio: "",
    location: "",
    phone: "",
  });

  const fetchProfile = async () => {
    try {
      const res = await getProfile();
      const data = res.user ?? res;

      setProfile(data);

      setForm({
        name: data.name || "",
        bio: data.bio || "",
        location: data.location || "",
        phone: data.phone || "",
      });

      const pic = data.profilePicture || null;

      setAvatarPreview(
        pic
          ? pic.startsWith("http")
            ? pic
            : `http://localhost:5050${pic}`
          : null
      );
    } catch {
      setToast({
        msg: "Failed to load profile",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };
useEffect(() => {
  const loadProfile = async () => {
    await fetchProfile();
  };

  loadProfile();
}, []);

  const handleAvatarUpload = async (file) => {
    setAvatarPreview(URL.createObjectURL(file));

    try {
      const res = await uploadProfilePicture(file);

      const picUrl = res.profilePicture.startsWith("http")
        ? res.profilePicture
        : `http://localhost:5050${res.profilePicture}`;

      setAvatarPreview(picUrl);

      setProfile((prev) => ({
        ...prev,
        profilePicture: res.profilePicture,
      }));

      setToast({
        msg: "Profile picture updated",
        type: "success",
      });
    } catch {
      setToast({
        msg: "Failed to upload picture",
        type: "error",
      });
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      await removeProfilePicture();

      setAvatarPreview(null);

      setProfile((prev) => ({
        ...prev,
        profilePicture: "",
      }));

      setToast({
        msg: "Profile picture removed",
        type: "success",
      });
    } catch {
      setToast({
        msg: "Failed to remove picture",
        type: "error",
      });
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setToast({
        msg: "Name is required",
        type: "error",
      });

      return;
    }

    try {
      setSaving(true);

      const res = await updateProfile({
        ...form,
        experience: profile.experience || [],
        education: profile.education || [],
      });

      const updated = res.user ?? res;

      setProfile((prev) => ({
        ...prev,
        ...updated,
      }));

      setEditMode(false);

      setToast({
        msg: "Profile updated successfully",
        type: "success",
      });
    } catch {
      setToast({
        msg: "Failed to save changes",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({
      name: profile.name || "",
      bio: profile.bio || "",
      location: profile.location || "",
      phone: profile.phone || "",
    });

    setEditMode(false);
  };

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden font-sans ${
        isDarkMode ? "dark bg-gray-950" : "bg-slate-50"
      }`}
    >
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        {loading ? (
          <ProfileSkeleton />
        ) : (
          <div className="max-w-6xl mx-auto p-6 flex flex-col gap-5">
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-600 h-32 shadow-md" />

            <div className="grid grid-cols-[280px_1fr] gap-5 items-start">
              {/* LEFT */}
              <div className="flex flex-col gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm flex flex-col items-center text-center gap-3">
                  <Avatar
                    src={avatarPreview}
                    name={form.name || profile?.name}
                    onUpload={editMode ? handleAvatarUpload : null}
                  />

                  {editMode && avatarPreview && (
                    <button
                      onClick={handleRemoveAvatar}
                      className="text-xs text-red-400 hover:text-red-600"
                    >
                      Remove photo
                    </button>
                  )}

                  {editMode ? (
                    <input
                      value={form.name}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          name: e.target.value,
                        }))
                      }
                      className="w-full text-center text-lg font-bold border border-slate-200 rounded-lg px-3 py-1.5"
                    />
                  ) : (
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                      {profile?.name}
                    </h2>
                  )}

                  <div className="w-full pt-1 flex flex-col gap-2 text-left">
                    {editMode ? (
                      <>
                        <input
                          value={form.location}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              location: e.target.value,
                            }))
                          }
                          placeholder="Location"
                          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5"
                        />

                        <input
                          value={form.phone}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              phone: e.target.value,
                            }))
                          }
                          placeholder="Phone"
                          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5"
                        />
                      </>
                    ) : (
                      <>
                        <p>{profile?.location}</p>
                        <p>{profile?.phone}</p>
                        <p>{profile?.email}</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT */}
              <div className="flex flex-col gap-4">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      About Me
                    </h3>

                    {!editMode ? (
                      <button
                        onClick={() => setEditMode(true)}
                        className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm"
                      >
                        Edit
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={handleCancel}
                          className="px-4 py-2 rounded-xl border"
                        >
                          Cancel
                        </button>

                        <button
                          onClick={handleSave}
                          disabled={saving}
                          className="px-4 py-2 rounded-xl bg-blue-600 text-white"
                        >
                          {saving ? "Saving..." : "Save"}
                        </button>
                      </div>
                    )}
                  </div>

                  {editMode ? (
                    <textarea
                      value={form.bio}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          bio: e.target.value,
                        }))
                      }
                      rows={5}
                      className="w-full border border-slate-200 rounded-xl px-4 py-3"
                    />
                  ) : (
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {profile?.bio || "No bio added yet."}
                    </p>
                  )}
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      Skills
                    </h3>

                    <ExtractSkillsSection
                      refreshProfile={fetchProfile}
                      outlineOnly
                    />
                  </div>

                  {profile?.skills?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map((skill) => (
                        <SkillChip key={skill} skill={skill} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400">
                      No skills extracted yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {toast && (
        <Toast
          msg={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";
import { useDarkMode } from "../context/DarkModeContext";
import { getProfile, updateProfile, uploadProfilePicture, removeProfilePicture } from "../services/profileService";
import ExtractSkillsSection from "../components/jobs/ExtractSkillsSection";
import SkillChip from "../components/jobs/SkillChip";

const NAV = [
  { label: "Overview",        path: "/profile",              icon: "M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" },
  { label: "Edit Profile",    path: "/profile/edit",         icon: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" },
  { label: "Change Password", path: "/profile/password",     icon: "M18 8h-1V6A5 5 0 007 6v2H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V10a2 2 0 00-2-2zm-6 9a2 2 0 110-4 2 2 0 010 4zm3.1-9H8.9V6a3.1 3.1 0 016.2 0v2z" },
  { label: "Applications",    path: "/profile/applications", icon: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM8 13h8v1.5H8V13zm0 3h8v1.5H8V16zm0-6h4v1.5H8V10z" },
  { label: "Saved Jobs",      path: "/profile/saved",        icon: "M17 3H7a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2z" },
];

function Sidebar() {
  const { pathname } = useLocation();
  return (
    <aside className="w-56 shrink-0 border-r border-slate-100 dark:border-slate-800 flex flex-col py-6 bg-white dark:bg-slate-900 h-full">
      {NAV.map(({ label, path, icon }) => {
        const active = pathname === path;
        return (
          <Link key={path} to={path} style={{ textDecoration: "none" }}
            className={`flex items-center gap-3 px-5 py-2.5 text-sm font-medium transition-all border-l-[3px] ${
              active
                ? "border-blue-600 bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
                : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            }`}>
            <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="currentColor">
              <path d={icon} />
            </svg>
            {label}
          </Link>
        );
      })}
    </aside>
  );
}

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  const colors = type === "success"
    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
    : "bg-red-50 border-red-200 text-red-700";
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${colors}`}>
      {type === "success"
        ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
        : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
      }
      {msg}
      <button onClick={onClose} className="ml-1 opacity-60 hover:opacity-100">×</button>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900 transition-all placeholder:text-slate-300";

export default function EditProfilePage() {
  const { user } = useContext(AuthContext);
  const { isDarkMode } = useDarkMode();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    name: user?.name || "",
    bio: "",
    location: "",
    phone: "",
    memberSince: "",
  });

  const fetchProfile = async () => {
    try {
      const data = await getProfile();
      setProfile(data);
      setForm({
        name: data.name || "",
        bio: data.bio || "",
        location: data.location || "",
        phone: data.phone || "",
        memberSince: data.memberSince || "",
      });
      setAvatarPreview(data.profilePicture || null);
    } catch {
      setToast({ msg: "Failed to load profile", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getProfile();
        const data = res.user ?? res;
        setProfile(data);
        setForm({
          name: data.name || "",
          bio: data.bio || "",
          location: data.location || "",
          phone: data.phone || "",
          memberSince: data.memberSince || "",
        });
        const pic = data.profilePicture || null;
        setAvatarPreview(pic ? (pic.startsWith('http') ? pic : `http://localhost:5050${pic}`) : null);
      } catch {
        setToast({ msg: "Failed to load profile", type: "error" });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const set = (field) => (e) => {
    setForm(p => ({ ...p, [field]: e.target.value }));
    if (errors[field]) setErrors(p => ({ ...p, [field]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      setSaving(true);
      await updateProfile(form);
      setToast({ msg: "Profile saved successfully!", type: "success" });
      setTimeout(() => navigate("/profile"), 1500);
    } catch {
      setToast({ msg: "Failed to save changes", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    try {
      const res = await uploadProfilePicture(file);
      setProfile(prev => ({ ...prev, profilePicture: res.profilePicture }));
      setToast({ msg: "Profile picture updated", type: "success" });
    } catch {
      setToast({ msg: "Failed to upload picture", type: "error" });
    }
  };

  if (loading) {
    return (
      <div className={`flex h-screen w-screen overflow-hidden ${isDarkMode ? "dark bg-gray-950" : "bg-slate-50"}`}>
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-slate-400">Loading profile…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-screen overflow-hidden ${isDarkMode ? "dark bg-gray-950" : "bg-slate-50"}`}>
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <div className="max-w-4xl mx-auto p-6 flex flex-col gap-5">

            {/* Page header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-slate-800 dark:text-white">Edit Profile</h1>
                <p className="text-sm text-slate-400 mt-0.5">Keep your profile up to date to get better job matches</p>
              </div>
              <div className="flex gap-2">
                <Link to="/profile"
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                  style={{ textDecoration: "none" }}>
                  Cancel
                </Link>
                <button type="submit" disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all disabled:opacity-60 flex items-center gap-2">
                  {saving && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  {saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-[1fr_1fr] gap-5">

              {/* Left */}
              <div className="flex flex-col gap-4">

                {/* Avatar card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-4">Profile Photo</p>
                  <div className="flex items-center gap-4">
                    <div className="relative group cursor-pointer shrink-0" onClick={() => fileRef.current?.click()}>
                      {avatarPreview
                        ? <img src={avatarPreview} alt="avatar" className="w-20 h-20 rounded-full object-cover ring-4 ring-slate-100 dark:ring-slate-800" />
                        : (
                          <div className="w-20 h-20 rounded-full ring-4 ring-slate-100 dark:ring-slate-800 flex items-center justify-center text-2xl font-bold text-white"
                            style={{ background: "linear-gradient(135deg,#3b82f6,#6366f1)" }}>
                            {form.name?.charAt(0)?.toUpperCase() || "?"}
                          </div>
                        )
                      }
                      <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                          <circle cx="12" cy="13" r="3" />
                        </svg>
                      </div>
                      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <button type="button" onClick={() => fileRef.current?.click()}
                        className="px-4 py-2 rounded-xl border border-blue-500 text-blue-600 text-sm font-medium hover:bg-blue-50 dark:hover:bg-blue-950 transition-all">
                        Upload Photo
                      </button>
                      {avatarPreview && (
                        <button type="button" onClick={async () => {
                        try {
                          await removeProfilePicture();
                          setAvatarPreview(null);
                          setToast({ msg: "Picture removed", type: "success" });
                        } catch {
                          setToast({ msg: "Failed to remove picture", type: "error" });
                        }
                      }}
                          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 text-sm hover:border-red-200 hover:text-red-400 transition-all">
                          Remove
                        </button>
                      )}
                      <p className="text-xs text-slate-300 dark:text-slate-600">JPG, PNG up to 5MB</p>
                    </div>
                  </div>
                </div>

                {/* Personal info card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm flex flex-col gap-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Personal Info</p>

                  <Field label="Full Name" required>
                    <input value={form.name} onChange={set("name")} placeholder="Your full name" className={`${inputCls} ${errors.name ? "border-red-300 focus:border-red-400" : ""}`} />
                    {errors.name && <p className="text-xs text-red-400">{errors.name}</p>}
                  </Field>

                  <Field label="Location">
                    <input value={form.location} onChange={set("location")} placeholder="e.g. Cairo, Egypt" className={inputCls} />
                  </Field>

                  <Field label="Phone">
                    <input value={form.phone} onChange={set("phone")} placeholder="e.g. +20 123 456 7890" className={inputCls} />
                  </Field>

                  <Field label="Member Since">
                    <input value={form.memberSince} onChange={set("memberSince")} placeholder="e.g. April 2024" className={inputCls} />
                  </Field>
                </div>
              </div>

              {/* Right */}
              <div className="flex flex-col gap-4">

                {/* Bio card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm flex flex-col gap-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">About Me</p>
                  <Field label="Bio">
                    <textarea value={form.bio} onChange={set("bio")}
                      placeholder="Tell employers about yourself, your experience, and what you're looking for…"
                      rows={6}
                      className={`${inputCls} resize-none`} />
                    <p className="text-xs text-slate-300 dark:text-slate-600 text-right">{form.bio.length} characters</p>
                  </Field>
                </div>

                {/* Skills card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Skills</p>
                    <ExtractSkillsSection refreshProfile={fetchProfile} outlineOnly />
                  </div>
                  {profile?.skills?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {profile.skills.map(skill => <SkillChip key={skill} skill={skill} />)}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-300 dark:text-slate-600 italic text-center py-2">
                      Add a bio and click "Extract Skills" to auto-detect your skills.
                    </p>
                  )}
                </div>

                {/* Save footer (mobile-friendly duplicate) */}
                <button type="submit" disabled={saving}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all disabled:opacity-60 flex items-center justify-center gap-2 text-sm">
                  {saving && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  {saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </main>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
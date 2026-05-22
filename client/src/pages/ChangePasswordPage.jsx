import { useContext, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDarkMode } from "../context/DarkModeContext";
import AuthContext from "../context/AuthContext";
import { changePassword } from "../services/profileService";
import Toast from "../components/common/Toast";

/* ─── Sidebar (shared) ──────────────────────────────────── */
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

/* ─── Eye Icon ──────────────────────────────────────────── */
function EyeIcon({ open }) {
  return open ? (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

/* ─── Password Field ────────────────────────────────────── */
function PasswordField({ label, name, value, onChange, error, show, onToggleShow, placeholder }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full border rounded-xl px-4 py-2.5 pr-11 text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 outline-none transition-all
            ${error
              ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-red-700"
              : "border-slate-200 dark:border-slate-700 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900"
            }`}
        />
        <button
          type="button"
          onClick={onToggleShow}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        >
          <EyeIcon open={show} />
        </button>
      </div>
      {error && <p className="text-xs text-red-500 flex items-center gap-1">
        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
        {error}
      </p>}
    </div>
  );
}

/* ─── Password Strength ─────────────────────────────────── */
function PasswordStrength({ password }) {
  if (!password) return null;
  const checks = [
    { label: "8+ characters", ok: password.length >= 8 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
    { label: "Special character", ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ["bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-emerald-400"];
  const labels = ["Weak", "Fair", "Good", "Strong"];

  return (
    <div className="mt-1">
      <div className="flex gap-1 mb-1.5">
        {[0,1,2,3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score - 1] : "bg-slate-200 dark:bg-slate-700"}`} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {checks.map(({ label, ok }) => (
            <span key={label} className={`text-xs flex items-center gap-1 ${ok ? "text-emerald-500" : "text-slate-400"}`}>
              {ok
                ? <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                : <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/></svg>
              }
              {label}
            </span>
          ))}
        </div>
        {score > 0 && <span className={`text-xs font-semibold ${colors[score-1].replace("bg-","text-")}`}>{labels[score-1]}</span>}
      </div>
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────── */
export default function ChangePasswordPage() {
  useContext(AuthContext);
  const { isDarkMode } = useDarkMode();

  const [form, setForm]     = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [show, setShow]     = useState({ current: false, new: false, confirm: false });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast]   = useState(null);

  const set = (field) => (e) => {
    setForm(p => ({ ...p, [field]: e.target.value }));
    if (errors[field]) setErrors(p => ({ ...p, [field]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = "Current password is required";
    if (!form.newPassword)     e.newPassword     = "New password is required";
    else if (form.newPassword.length < 6) e.newPassword = "Password must be at least 6 characters";
    else if (form.newPassword === form.currentPassword) e.newPassword = "New password must be different from current";
    if (!form.confirmPassword) e.confirmPassword = "Please confirm your new password";
    else if (form.newPassword !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    try {
      setLoading(true);
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setToast({ msg: "Password changed successfully!", type: "success" });
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setErrors({});
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to change password";
      if (msg.toLowerCase().includes("current")) {
        setErrors({ currentPassword: "Current password is incorrect" });
      } else {
        setToast({ msg, type: "error" });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex h-screen w-screen overflow-hidden ${isDarkMode ? "dark bg-gray-950" : "bg-slate-50"}`}>
      <Sidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto p-8">

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-xl font-bold text-slate-800 dark:text-white">Change Password</h1>
            <p className="text-sm text-slate-400 mt-1">Keep your account secure with a strong password</p>
          </div>

          {/* Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">

            {/* Card header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Password Settings</p>
                <p className="text-xs text-slate-400">Last changed: never</p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
              <PasswordField
                label="Current Password"
                name="currentPassword"
                value={form.currentPassword}
                onChange={set("currentPassword")}
                error={errors.currentPassword}
                show={show.current}
                onToggleShow={() => setShow(p => ({ ...p, current: !p.current }))}
                placeholder="Enter your current password"
              />

              <div className="border-t border-slate-100 dark:border-slate-800" />

              <PasswordField
                label="New Password"
                name="newPassword"
                value={form.newPassword}
                onChange={set("newPassword")}
                error={errors.newPassword}
                show={show.new}
                onToggleShow={() => setShow(p => ({ ...p, new: !p.new }))}
                placeholder="Enter a strong new password"
              />
              <PasswordStrength password={form.newPassword} />

              <PasswordField
                label="Confirm New Password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={set("confirmPassword")}
                error={errors.confirmPassword}
                show={show.confirm}
                onToggleShow={() => setShow(p => ({ ...p, confirm: !p.confirm }))}
                placeholder="Re-enter your new password"
              />

              {/* Tips */}
              <div className="bg-blue-50 dark:bg-blue-950 rounded-xl p-4 text-xs text-blue-700 dark:text-blue-300 flex gap-2">
                <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Use a mix of uppercase, lowercase, numbers, and special characters for a stronger password.</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                {loading ? "Updating…" : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </main>

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
import { useState, useEffect, useContext } from "react";
import { Link, useNavigate, NavLink } from "react-router-dom";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";

/* ── Sidebar nav items ─────────────────────────────────────────────────────── */
const NAV = [
  { icon: "⊞", label: "Dashboard", to: "/recruiter/dashboard" },
  { icon: "💼", label: "My Jobs",   to: "/recruiter/jobs"      },
  { icon: "👥", label: "Applicants",to: "/recruiter/applicants" },
  { icon: "＋", label: "Create Job", to: "/recruiter/jobs/create"},
  { icon: "👤", label: "Profile",   to: "/profile"             },
];

/* ── Status badge colours ──────────────────────────────────────────────────── */
const STATUS_COLORS = {
  shortlisted:          { bg: "#DCFCE7", text: "#166534" },
  "under review":       { bg: "#DBEAFE", text: "#1D4ED8" },
  "interview scheduled":{ bg: "#F3E8FF", text: "#7E22CE" },
  rejected:             { bg: "#FEE2E2", text: "#991B1B" },
  pending:              { bg: "#FEF3C7", text: "#92400E" },
};

function AppStatusBadge({ status }) {
  const key = status?.toLowerCase() ?? "pending";
  const s = STATUS_COLORS[key] || STATUS_COLORS.pending;
  return (
    <span style={{
      padding: "3px 12px", borderRadius: 999,
      background: s.bg, color: s.text,
      fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
    }}>
      {status?.charAt(0).toUpperCase() + status?.slice(1) || "Pending"}
    </span>
  );
}

/* ── Skeleton ──────────────────────────────────────────────────────────────── */
function Sk({ w = "100%", h = 16, r = 6 }) {
  return (
    <div style={{
      width: w, height: h, borderRadius: r,
      background: "linear-gradient(90deg,#E2E8F0 25%,#F1F5F9 50%,#E2E8F0 75%)",
      backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite",
    }} />
  );
}

/* ── Stat card ─────────────────────────────────────────────────────────────── */
function StatCard({ value, label, color, loading }) {
  return (
    <div style={{
      textAlign: "center", padding: "20px 12px",
      background: "#fff", borderRadius: 12,
      border: "1px solid #E2E8F0",
      boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
    }}>
      {loading
        ? <><Sk w={60} h={32} r={8} /><div style={{marginTop:6}}><Sk w={80} h={14} /></div></>
        : <>
            <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
            <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>{label}</div>
          </>
      }
    </div>
  );
}

/* ── Sidebar ───────────────────────────────────────────────────────────────── */
function Sidebar() {
  return (
    <aside style={{
      width: 200, minHeight: "100vh", background: "#fff",
      borderRight: "1px solid #E2E8F0", display: "flex",
      flexDirection: "column", padding: "24px 0", flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "0 20px 28px",
        borderBottom: "1px solid #E2E8F0", marginBottom: 16,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: "#2563EB", display: "flex",
          alignItems: "center", justifyContent: "center",
          color: "#fff", fontWeight: 800, fontSize: 14,
        }}>G</div>
        <span style={{ fontWeight: 700, fontSize: 15, color: "#0F172A" }}>GIU NEXUS</span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0 12px", display: "flex", flexDirection: "column", gap: 2 }}>
        {NAV.map(({ icon, label, to }) => (
          <NavLink
            key={to} to={to}
            style={({ isActive }) => ({
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 8, fontSize: 14,
              fontWeight: isActive ? 600 : 400,
              color: isActive ? "#2563EB" : "#475569",
              background: isActive ? "#DBEAFE" : "transparent",
              textDecoration: "none", transition: "all 0.15s",
            })}
          >
            <span>{icon}</span>{label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

/* ══ Main page ═════════════════════════════════════════════════════════════════ */
export default function RecruiterDashboard() {
  const { user }                      = useContext(AuthContext);
  const navigate                      = useNavigate();
  const [jobs, setJobs]               = useState([]);
  const [recentApps, setRecentApps]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);

  const isPending = user?.status === "pending";

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true); setError(null);
        const res = await api.get("/jobs/my-jobs");
        const data = res.data.data ?? res.data ?? [];
        if (!cancelled) {
          setJobs(data);
          // Flatten recent applicants across all jobs (latest first, max 5)
          const apps = data.flatMap(j =>
            (j.recentApplicants ?? []).map(a => ({ ...a, jobTitle: j.title }))
          ).slice(0, 5);
          setRecentApps(apps);
        }
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || "Failed to load dashboard.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  /* Derived stats */
  const activeJobs      = jobs.filter(j => j.status === "open").length;
  const totalApplicants = jobs.reduce((s,j) => s + (j.applicantCount ?? j.applicationCount ?? 0), 0);
  const shortlisted     = jobs.reduce((s,j) => s + (j.shortlistedCount ?? 0), 0);
  const hired           = jobs.reduce((s,j) => s + (j.hiredCount ?? 0), 0);

  return (
    <>
      <style>{`
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        * { box-sizing: border-box; }
        body { margin: 0; }
      `}</style>

      <div style={{
        display: "flex", minHeight: "100vh",
        fontFamily: "Inter, sans-serif", color: "#0F172A", background: "#F8FAFC",
      }}>
        <Sidebar />

        {/* ── Main content ── */}
        <main style={{ flex: 1, padding: "32px 36px", overflowY: "auto" }}>

          {/* Header */}
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>
              Welcome back, {user?.name?.split(" ")[0] ?? "Recruiter"}! 👋
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 14, color: "#475569" }}>
              Here's what's happening with your jobs.
            </p>
          </div>

          {/* Pending banner */}
          {isPending && (
            <div style={{
              background: "#FEF3C7", border: "1px solid #FDE68A",
              borderRadius: 12, padding: "14px 18px", marginBottom: 24,
              display: "flex", gap: 10, alignItems: "flex-start",
            }}>
              <span style={{ fontSize: 20 }}>⏳</span>
              <div>
                <div style={{ fontWeight: 600, color: "#92400E", fontSize: 14 }}>
                  Your account is pending admin approval
                </div>
                <div style={{ fontSize: 13, color: "#92400E", marginTop: 3 }}>
                  You won't be able to post jobs until an admin approves your account.
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{
              background: "#FEE2E2", border: "1px solid #FECACA",
              borderRadius: 12, padding: "13px 18px", marginBottom: 24,
              color: "#991B1B", fontSize: 14, fontWeight: 500,
            }}>⚠️ {error}</div>
          )}

          {/* Stat cards */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16, marginBottom: 32,
          }}>
            <StatCard value={activeJobs}      label="Active Jobs"      color="#0F172A" loading={loading} />
            <StatCard value={totalApplicants} label="Total Applicants" color="#2563EB" loading={loading} />
            <StatCard value={shortlisted}     label="Interviews"       color="#7E22CE" loading={loading} />
            <StatCard value={hired}           label="Hired"            color="#166534" loading={loading} />
          </div>

          {/* Recent Applicants */}
          <div style={{
            background: "#fff", borderRadius: 14,
            border: "1px solid #E2E8F0",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
          }}>
            <div style={{
              padding: "18px 24px", borderBottom: "1px solid #E2E8F0",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>Recent Applicants</h2>
              {!loading && jobs.length > 0 && (
                <Link
                  to={`/recruiter/applicants/${jobs[0]?._id}`}
                  style={{ fontSize: 13, color: "#2563EB", fontWeight: 500, textDecoration: "none" }}
                >
                  View all →
                </Link>
              )}
            </div>

            {loading ? (
              <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                {[1,2,3].map(i => <Sk key={i} h={18} />)}
              </div>
            ) : recentApps.length === 0 ? (
              /* No recent apps — show jobs table instead */
              <>
                {jobs.length === 0 ? (
                  <div style={{ padding: "48px 24px", textAlign: "center" }}>
                    <div style={{ fontSize: 44, marginBottom: 10 }}>📭</div>
                    <p style={{ color: "#475569", margin: 0, fontSize: 15, fontWeight: 500 }}>
                      {isPending ? "Awaiting admin approval to post jobs." : "You haven't posted any jobs yet."}
                    </p>
                    {!isPending && (
                      <Link to="/recruiter/jobs/create" style={{
                        display: "inline-block", marginTop: 14, padding: "9px 20px",
                        borderRadius: 9, background: "#2563EB", color: "#fff",
                        fontWeight: 600, fontSize: 14, textDecoration: "none",
                      }}>Post Your First Job</Link>
                    )}
                  </div>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead>
                        <tr style={{ background: "#F8FAFC" }}>
                          {["Name","Job","Status","Applied On",""].map(h => (
                            <th key={h} style={{
                              padding: "10px 20px", textAlign: "left",
                              fontSize: 12, fontWeight: 600, color: "#94A3B8",
                              textTransform: "uppercase", letterSpacing: "0.05em",
                              borderBottom: "1px solid #E2E8F0",
                            }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {jobs.slice(0, 5).map(job => (
                          <tr key={job._id}
                            style={{ borderBottom: "1px solid #E2E8F0", cursor: "pointer" }}
                            onClick={() => navigate(`/recruiter/applicants/${job._id}`)}
                            onMouseEnter={e => e.currentTarget.style.background="#F8FAFC"}
                            onMouseLeave={e => e.currentTarget.style.background="transparent"}
                          >
                            <td style={{ padding: "14px 20px", fontWeight: 600, fontSize: 14 }}>{job.title}</td>
                            <td style={{ padding: "14px 20px", fontSize: 14, color: "#475569" }}>{job.company}</td>
                            <td style={{ padding: "14px 20px" }}>
                              <AppStatusBadge status={job.status === "open" ? "Open" : "Closed"} />
                            </td>
                            <td style={{ padding: "14px 20px", fontSize: 13, color: "#475569" }}>
                              {new Date(job.createdAt).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}
                            </td>
                            <td style={{ padding: "14px 20px" }}>
                              <button
                                onClick={e => { e.stopPropagation(); navigate(`/recruiter/applicants/${job._id}`); }}
                                style={{
                                  padding: "5px 14px", borderRadius: 7,
                                  border: "1px solid #CBD5E1", background: "#fff",
                                  fontSize: 13, fontWeight: 500, cursor: "pointer",
                                  color: "#0F172A",
                                }}
                              >View</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              /* Recent applicants table */
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#F8FAFC" }}>
                      {["Name","Job","Status","Applied On",""].map(h => (
                        <th key={h} style={{
                          padding: "10px 20px", textAlign: "left",
                          fontSize: 12, fontWeight: 600, color: "#94A3B8",
                          textTransform: "uppercase", letterSpacing: "0.05em",
                          borderBottom: "1px solid #E2E8F0",
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentApps.map((app, i) => (
                      <tr key={app._id ?? i}
                        style={{ borderBottom: "1px solid #E2E8F0" }}
                        onMouseEnter={e => e.currentTarget.style.background="#F8FAFC"}
                        onMouseLeave={e => e.currentTarget.style.background="transparent"}
                      >
                        <td style={{ padding: "14px 20px" }}>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{app.applicant?.name ?? app.name ?? "—"}</div>
                        </td>
                        <td style={{ padding: "14px 20px", fontSize: 14, color: "#475569" }}>{app.jobTitle}</td>
                        <td style={{ padding: "14px 20px" }}><AppStatusBadge status={app.status} /></td>
                        <td style={{ padding: "14px 20px", fontSize: 13, color: "#475569" }}>
                          {app.createdAt
                            ? new Date(app.createdAt).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})
                            : "—"}
                        </td>
                        <td style={{ padding: "14px 20px" }}>
                          <button style={{
                            padding: "5px 14px", borderRadius: 7,
                            border: "1px solid #CBD5E1", background: "#fff",
                            fontSize: 13, fontWeight: 500, cursor: "pointer", color: "#0F172A",
                          }}>View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}

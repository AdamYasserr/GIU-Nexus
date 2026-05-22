import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../services/api";

/* ── Skill chip ────────────────────────────────────────────────────────────── */
function SkillChip({ skill }) {
  return (
    <span style={{
      display: "inline-block", padding: "2px 9px", borderRadius: 999,
      background: "#F1F5F9", color: "#475569",
      fontSize: 12, fontWeight: 500, margin: "2px 2px 2px 0",
    }}>{skill}</span>
  );
}

/* ── Status badge ──────────────────────────────────────────────────────────── */
const STATUS_MAP = {
  pending:              { bg: "#FEF3C7", text: "#92400E",  label: "Under Review" },
  shortlisted:          { bg: "#DCFCE7", text: "#166534",  label: "Shortlisted"  },
  rejected:             { bg: "#FEE2E2", text: "#991B1B",  label: "Rejected"     },
  "interview scheduled":{ bg: "#F3E8FF", text: "#7E22CE",  label: "Interview Scheduled" },
};

function StatusBadge({ status }) {
  const key = status?.toLowerCase() ?? "pending";
  const s = STATUS_MAP[key] || STATUS_MAP.pending;
  return (
    <span style={{
      padding: "4px 12px", borderRadius: 999,
      background: s.bg, color: s.text,
      fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
    }}>{s.label}</span>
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
function SkRow() {
  return (
    <tr style={{ borderBottom: "1px solid #E2E8F0" }}>
      {[140,120,140,100,130,160].map((w,i)=>(
        <td key={i} style={{ padding:"16px 20px" }}><Sk w={w} h={15} /></td>
      ))}
    </tr>
  );
}

/* ── Inline status update buttons ──────────────────────────────────────────── */
const STATUS_OPTIONS = ["pending","shortlisted","rejected"];

function StatusControl({ applicationId, currentStatus, onUpdate }) {
  const [busy, setBusy]           = useState(false);
  const [local, setLocal]         = useState(currentStatus);

  async function apply(s) {
    if (s === local) return;
    setBusy(true);
    try {
      await api.patch(`/applications/${applicationId}/status`, { status: s });
      setLocal(s); onUpdate(applicationId, s);
    } catch (err) {
      alert(err.response?.data?.message || "Update failed.");
    } finally { setBusy(false); }
  }

  const labels = { pending:"Update", shortlisted:"Shortlist", rejected:"Reject" };

  return (
    <div style={{ display:"flex", gap:6 }}>
      <button
        disabled={busy || local==="shortlisted"}
        onClick={() => apply("shortlisted")}
        style={{
          padding:"5px 13px", borderRadius:7, fontSize:12, fontWeight:600,
          cursor: busy||local==="shortlisted" ? "default":"pointer",
          border:"none",
          background: local==="shortlisted" ? "#DCFCE7":"#F1F5F9",
          color:       local==="shortlisted" ? "#166534":"#475569",
          opacity: busy ? 0.6 : 1,
        }}
      >Shortlist</button>
      <button
        disabled={busy || local==="rejected"}
        onClick={() => apply("rejected")}
        style={{
          padding:"5px 13px", borderRadius:7, fontSize:12, fontWeight:600,
          cursor: busy||local==="rejected" ? "default":"pointer",
          border:"none",
          background: local==="rejected" ? "#FEE2E2":"#F1F5F9",
          color:       local==="rejected" ? "#991B1B":"#475569",
          opacity: busy ? 0.6 : 1,
        }}
      >Reject</button>
    </div>
  );
}

/* ══ Main page ═════════════════════════════════════════════════════════════════ */
export default function ApplicantsPage() {
  const { jobId }                       = useParams();
  const navigate                        = useNavigate();
  const [job, setJob]                   = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [filterTab, setFilterTab]       = useState("all");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true); setError(null);
        const [jobRes, appsRes] = await Promise.all([
          api.get(`/jobs/${jobId}`),
          api.get(`/jobs/${jobId}/applicants`),
        ]);
        if (!cancelled) {
          setJob(jobRes.data.data ?? jobRes.data);
          setApplications(appsRes.data.data ?? appsRes.data ?? []);
        }
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || "Failed to load applicants.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [jobId]);

  const handleUpdate = useCallback((id, status) => {
    setApplications(prev => prev.map(a => a._id === id ? { ...a, status } : a));
  }, []);

  /* Tab counts */
  const counts = {
    all:         applications.length,
    pending:     applications.filter(a => a.status==="pending").length,
    shortlisted: applications.filter(a => a.status==="shortlisted").length,
    rejected:    applications.filter(a => a.status==="rejected").length,
  };

  const TABS = [
    { key:"all",         label:`All (${counts.all})`                },
    { key:"pending",     label:`Under Review (${counts.pending})`   },
    { key:"shortlisted", label:`Shortlisted (${counts.shortlisted})` },
    { key:"rejected",    label:`Rejected (${counts.rejected})`      },
  ];

  const visible = filterTab === "all"
    ? applications
    : applications.filter(a => a.status === filterTab);

  return (
    <>
      <style>{`
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        *{box-sizing:border-box} body{margin:0}
        ::placeholder{color:#94A3B8}
      `}</style>

      <div style={{
        minHeight:"100vh", background:"#F8FAFC",
        fontFamily:"Inter, sans-serif", color:"#0F172A",
      }}>
        <div style={{ maxWidth:1100, margin:"0 auto", padding:"36px 28px" }}>

          {/* Back */}
          <button
            onClick={() => navigate("/recruiter/dashboard")}
            style={{
              display:"inline-flex", alignItems:"center", gap:6,
              marginBottom:20, background:"none", border:"none",
              cursor:"pointer", color:"#2563EB", fontSize:14, fontWeight:600, padding:0,
            }}
          >← Back to Dashboard</button>

          {/* Page title */}
          <div style={{ marginBottom:24 }}>
            {loading
              ? <><Sk w={320} h={30} r={8}/><div style={{marginTop:8}}><Sk w={220} h={16}/></div></>
              : <>
                  <h1 style={{ margin:0, fontSize:26, fontWeight:700 }}>
                    Applicants for {job?.title ?? "Job"}
                  </h1>
                  {job && (
                    <p style={{ margin:"4px 0 0", fontSize:14, color:"#475569" }}>
                      {job.company}{job.location && ` · ${job.location}`}{job.type && ` · ${job.type}`}
                    </p>
                  )}
                </>
            }
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background:"#FEE2E2", border:"1px solid #FECACA",
              borderRadius:12, padding:"13px 18px", marginBottom:20,
              color:"#991B1B", fontSize:14, fontWeight:500,
            }}>⚠️ {error}</div>
          )}

          {/* Card */}
          <div style={{
            background:"#fff", borderRadius:14,
            border:"1px solid #E2E8F0",
            boxShadow:"0 2px 8px rgba(0,0,0,0.04)",
            overflow:"hidden",
          }}>
            {/* Tab bar */}
            <div style={{
              display:"flex", gap:0,
              borderBottom:"1px solid #E2E8F0",
              overflowX:"auto",
            }}>
              {TABS.map(({ key, label }) => {
                const active = filterTab === key;
                return (
                  <button
                    key={key}
                    onClick={() => setFilterTab(key)}
                    style={{
                      padding:"14px 20px", border:"none", background:"none",
                      fontSize:14, fontWeight: active ? 600 : 400,
                      color: active ? "#2563EB" : "#475569",
                      borderBottom: active ? "2px solid #2563EB" : "2px solid transparent",
                      cursor:"pointer", whiteSpace:"nowrap",
                      transition:"all 0.15s",
                    }}
                  >{label}</button>
                );
              })}
            </div>

            {/* Loading */}
            {loading && (
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <tbody>{[1,2,3,4].map(i=><SkRow key={i}/>)}</tbody>
              </table>
            )}

            {/* Empty */}
            {!loading && !error && visible.length === 0 && (
              <div style={{ padding:"56px 24px", textAlign:"center" }}>
                <div style={{ fontSize:44, marginBottom:10 }}>📭</div>
                <p style={{ color:"#475569", margin:0, fontSize:15, fontWeight:500 }}>
                  {applications.length === 0
                    ? "No one has applied to this job yet."
                    : "No applicants match this filter."}
                </p>
                {applications.length > 0 && (
                  <button
                    onClick={() => setFilterTab("all")}
                    style={{
                      marginTop:12, padding:"8px 18px", borderRadius:8,
                      border:"1.5px solid #CBD5E1", background:"#fff",
                      fontSize:14, fontWeight:500, cursor:"pointer", color:"#0F172A",
                    }}
                  >Show all</button>
                )}
              </div>
            )}

            {/* Table */}
            {!loading && !error && visible.length > 0 && (
              <div style={{ overflowX:"auto" }}>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead>
                    <tr style={{ background:"#F8FAFC" }}>
                      {["Applicant","Experience","Skills","Status","Applied On","Actions"].map(h=>(
                        <th key={h} style={{
                          padding:"11px 20px", textAlign:"left",
                          fontSize:12, fontWeight:600, color:"#94A3B8",
                          textTransform:"uppercase", letterSpacing:"0.05em",
                          borderBottom:"1px solid #E2E8F0", whiteSpace:"nowrap",
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((app) => {
                      const person = app.applicant ?? {};
                      const skills = person.skills ?? [];
                      return (
                        <tr
                          key={app._id}
                          style={{ borderBottom:"1px solid #E2E8F0", verticalAlign:"middle" }}
                          onMouseEnter={e=>e.currentTarget.style.background="#F8FAFC"}
                          onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                        >
                          {/* Applicant */}
                          <td style={{ padding:"14px 20px" }}>
                            <div style={{ fontWeight:600, fontSize:14, color:"#0F172A" }}>
                              {person.name ?? "—"}
                            </div>
                            <div style={{ fontSize:12, color:"#94A3B8", marginTop:2 }}>
                              {person.email ?? ""}
                            </div>
                          </td>

                          {/* Experience — derived from bio if available */}
                          <td style={{ padding:"14px 20px", fontSize:14, color:"#475569", whiteSpace:"nowrap" }}>
                            {person.experience ?? "—"}
                          </td>

                          {/* Skills */}
                          <td style={{ padding:"14px 20px", maxWidth:220 }}>
                            {skills.length > 0
                              ? <>
                                  {skills.slice(0,3).map((sk,i)=><SkillChip key={i} skill={sk}/>)}
                                  {skills.length > 3 &&
                                    <span style={{fontSize:12,color:"#94A3B8"}}>+{skills.length-3}</span>}
                                </>
                              : <span style={{fontSize:13,color:"#94A3B8"}}>—</span>
                            }
                          </td>

                          {/* Current status */}
                          <td style={{ padding:"14px 20px" }}>
                            <StatusBadge status={app.status} />
                          </td>

                          {/* Date */}
                          <td style={{ padding:"14px 20px", fontSize:13, color:"#475569", whiteSpace:"nowrap" }}>
                            {app.createdAt
                              ? new Date(app.createdAt).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})
                              : "—"}
                          </td>

                          {/* Action buttons */}
                          <td style={{ padding:"14px 20px" }}>
                            <StatusControl
                              applicationId={app._id}
                              currentStatus={app.status}
                              onUpdate={handleUpdate}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Tip */}
          {!loading && applications.length > 0 && (
            <p style={{ marginTop:14, fontSize:13, color:"#94A3B8", textAlign:"center" }}>
              💡 Use the Shortlist / Reject buttons to update each applicant's status instantly.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

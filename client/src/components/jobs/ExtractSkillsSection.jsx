import { useState } from "react";
import { extractSkills } from "../../services/profileservice";

export default function ExtractSkillsSection({ refreshProfile, outlineOnly = false }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleExtract = async () => {
    try {
      setLoading(true);
      setError("");
      await extractSkills();
      await refreshProfile();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to extract skills");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={handleExtract}
        disabled={loading}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-50"
        style={
          outlineOnly
            ? { background: "transparent", color: "#2563EB", border: "1.5px solid #2563EB" }
            : { background: "#2563EB", color: "#fff", border: "1.5px solid #2563EB" }
        }
      >
        {loading ? (
          <>
            <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
            Extracting…
          </>
        ) : (
          <>
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Extract Skills from Bio
          </>
        )}
      </button>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
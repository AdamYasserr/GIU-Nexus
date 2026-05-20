import { useState } from "react";
import { extractSkills } from "../services/profileService";

const ExtractSkillsSection = ({ refreshProfile }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleExtract = async () => {
    try {
      setLoading(true);
      setError("");

      await extractSkills();

      await refreshProfile();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to extract skills"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={handleExtract}
        disabled={loading}
        className="px-4 py-2 rounded-lg text-white font-medium"
        style={{
          backgroundColor: "#2563EB",
        }}
      >
        {loading
          ? "Extracting..."
          : "Extract Skills from Bio"}
      </button>

      {error && (
        <p
          className="text-sm"
          style={{ color: "#991B1B" }}
        >
          {error}
        </p>
      )}
    </div>
  );
};

export default ExtractSkillsSection;

import { useEffect, useState } from "react";
import { getProfile } from "../services/profileService";
import SkillChip from "../components/SkillChip";
import ExtractSkillsSection from "../components/ExtractSkillsSection";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5050";

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const data = await getProfile();
      setProfile(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div
      className="p-6 min-h-screen"
      style={{ backgroundColor: "#F8FAFC" }}
    >
      <div
        className="bg-white p-6 rounded-2xl shadow-sm"
      >
        <div className="flex items-center gap-4">
          <img
            src={profile?.profilePicture?.startsWith("/") ? `${API_BASE_URL}${profile.profilePicture}` : profile.profilePicture}
            alt="profile"
            className="w-24 h-24 rounded-full object-cover"
          />

          <div>
            <h1 className="text-2xl font-bold">
              {profile.name}
            </h1>

            <p className="text-gray-500">
              {profile.email}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-2">
            About Me
          </h2>

          <p>{profile.bio || "No bio yet."}</p>
        </div>

        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Skills
            </h2>

            <ExtractSkillsSection
              refreshProfile={fetchProfile}
            />
          </div>

          <div className="flex gap-2 flex-wrap mt-4">
            {profile.skills?.length > 0 ? (
              profile.skills.map((skill) => (
                <SkillChip
                  key={skill}
                  skill={skill}
                />
              ))
            ) : (
              <p>No skills extracted yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

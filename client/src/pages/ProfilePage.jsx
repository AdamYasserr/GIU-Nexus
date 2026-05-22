import {
  useEffect,
  useState,
  useCallback,
} from "react";

import { getProfile } from "../services/profileService";

import SkillChip from "../components/SkillChip";
import ExtractSkillsSection from "../components/ExtractSkillsSection";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5050";

const ProfilePage = () => {
  const [profile, setProfile] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  // ---------------------------------------------------
  // Fetch Profile
  // ---------------------------------------------------
  const fetchProfile = useCallback(
    async () => {
      try {
        const data =
          await getProfile();

        setProfile(data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ---------------------------------------------------
  // Initial Load
  // ---------------------------------------------------
  useEffect(() => {
    const loadProfile = async () => {
      await fetchProfile();
    };
    
    loadProfile();
  }, [fetchProfile]);

  // ---------------------------------------------------
  // Loading State
  // ---------------------------------------------------
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">
          Loading...
        </p>
      </div>
    );
  }

  // ---------------------------------------------------
  // Fallback
  // ---------------------------------------------------
  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500">
          Failed to load profile.
        </p>
      </div>
    );
  }

  // ---------------------------------------------------
  // Profile Picture URL
  // ---------------------------------------------------
  const profileImage =
    profile?.profilePicture?.startsWith("/")
      ? `${API_BASE_URL}${profile.profilePicture}`
      : profile?.profilePicture;

  return (
    <div
      className="p-6 min-h-screen"
      style={{
        backgroundColor: "#F8FAFC",
      }}
    >
      <div className="bg-white p-6 rounded-2xl shadow-sm">
        {/* Header */}
        <div className="flex items-center gap-4">
          <img
            src={
              profileImage ||
              "https://via.placeholder.com/150"
            }
            alt="profile"
            className="w-24 h-24 rounded-full object-cover border border-slate-200"
          />

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {profile.name}
            </h1>

            <p className="text-slate-500">
              {profile.email}
            </p>
          </div>
        </div>

        {/* About */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-2 text-slate-900">
            About Me
          </h2>

          <p className="text-slate-600 leading-relaxed">
            {profile.bio ||
              "No bio yet."}
          </p>
        </div>

        {/* Skills */}
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Skills
            </h2>

            <ExtractSkillsSection
              refreshProfile={
                fetchProfile
              }
            />
          </div>

          <div className="flex gap-2 flex-wrap mt-4">
            {profile.skills?.length >
            0 ? (
              profile.skills.map(
                (skill) => (
                  <SkillChip
                    key={skill}
                    skill={skill}
                  />
                )
              )
            ) : (
              <p className="text-slate-500">
                No skills extracted
                yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
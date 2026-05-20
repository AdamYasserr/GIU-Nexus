import { useState } from "react";
import { changePassword } from "../services/profileService";

const ChangePasswordPage = () => {
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      formData.newPassword !==
      formData.confirmPassword
    ) {
      return setError(
        "Passwords do not match"
      );
    }

    try {
      await changePassword({
        currentPassword:
          formData.currentPassword,
        newPassword:
          formData.newPassword,
      });

      setSuccess(
        "Password changed successfully"
      );

      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to change password"
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-xl mx-auto p-6"
    >
      <h1 className="text-3xl font-bold mb-6">
        Change Password
      </h1>

      <div className="flex flex-col gap-4">
        <input
          type="password"
          name="currentPassword"
          placeholder="Current Password"
          value={formData.currentPassword}
          onChange={handleChange}
          className="border p-3 rounded-lg"
        />

        <input
          type="password"
          name="newPassword"
          placeholder="New Password"
          value={formData.newPassword}
          onChange={handleChange}
          className="border p-3 rounded-lg"
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          className="border p-3 rounded-lg"
        />

        {error && (
          <p style={{ color: "#991B1B" }}>
            {error}
          </p>
        )}

        {success && (
          <p style={{ color: "#166534" }}>
            {success}
          </p>
        )}

        <button
          type="submit"
          className="text-white py-3 rounded-lg"
          style={{
            backgroundColor: "#2563EB",
          }}
        >
          Change Password
        </button>
      </div>
    </form>
  );
};

export default ChangePasswordPage;

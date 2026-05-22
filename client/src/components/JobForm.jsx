import { useState } from "react";

function JobForm({ initialData = {}, onSubmit }) {
  const [formData, setFormData] = useState({
    title: initialData.title || "",
    company: initialData.company || "",
    description: initialData.description || "",
    requirements: initialData.requirements?.join("\n") || "",
    location: initialData.location || "",
    type: initialData.type || "",
    salary: initialData.salary || "",
    totalSlots: initialData.totalSlots || ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSubmit({
      ...formData,
      requirements: formData.requirements
        .split("\n")
        .filter((item) => item.trim() !== "")
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Job Form</h2>

      <input
        type="text"
        name="title"
        placeholder="Job Title"
        value={formData.title}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="company"
        placeholder="Company"
        value={formData.company}
        onChange={handleChange}
        required
      />

      <textarea
        name="description"
        placeholder="Description"
        value={formData.description}
        onChange={handleChange}
        required
      />

      <textarea
        name="requirements"
        placeholder="Requirements (one per line)"
        value={formData.requirements}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="location"
        placeholder="Location"
        value={formData.location}
        onChange={handleChange}
        required
      />

      <select
        name="type"
        value={formData.type}
        onChange={handleChange}
        required
      >
        <option value="">Select Type</option>
        <option value="full-time">Full Time</option>
        <option value="part-time">Part Time</option>
        <option value="internship">Internship</option>
      </select>

      <input
        type="number"
        name="salary"
        placeholder="Salary"
        value={formData.salary}
        onChange={handleChange}
      />

      <input
        type="number"
        name="totalSlots"
        placeholder="Total Slots"
        value={formData.totalSlots}
        onChange={handleChange}
        required
      />

      <button type="submit">
        Save Job
      </button>
    </form>
  );
}

export default JobForm;
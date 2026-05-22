import { useState } from "react";
import ApplicationCard from "../components/ApplicationCard";
import ApplyModal from "../components/ApplyModal";

const MyApplicationsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const applications = [
    {
      _id: 1,
      status: "pending",

      coverLetter:
        "I am very interested in this opportunity and believe my frontend skills make me a strong fit.",

      job: {
        title: "Frontend Developer",
        company: "Google",
        location: "Cairo, Egypt",
        type: "Full-time",
      },
    },

    {
      _id: 2,
      status: "shortlisted",

      job: {
        title: "Backend Engineer",
        company: "Microsoft",
        location: "Remote",
        type: "Part-time",
      },
    },
  ];

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-textPrimary mb-8">
          My Applications
        </h1>

        <button
          onClick={() => setIsModalOpen(true)}
          className="mb-6 px-4 py-2 bg-primary text-white rounded-md"
        >
          Test Apply Modal
        </button>

        <div className="flex flex-col gap-6">
          {applications.map((application) => (
            <ApplicationCard
              key={application._id}
              application={application}
            />
          ))}
        </div>

        <ApplyModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          jobTitle="Frontend Developer"
        />
      </div>
    </div>
  );
};

export default MyApplicationsPage;
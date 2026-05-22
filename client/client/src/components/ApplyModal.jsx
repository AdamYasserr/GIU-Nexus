import { useState } from "react";
import Card from "./ui/Card";
import SubmitButton from "./ui/SubmitButton";

const ApplyModal = ({ isOpen, onClose, jobTitle }) => {
  const [coverLetter, setCoverLetter] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleApply = async () => {
    try {
      setIsLoading(true);

      // API call will go here later

      console.log("Applying with:", coverLetter);

      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg p-6">
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="text-2xl font-bold text-textPrimary">
              Apply for {jobTitle}
            </h2>

            <p className="text-textSecondary mt-1">
              Add an optional cover letter.
            </p>
          </div>

          <textarea
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Write your cover letter..."
            className="
              w-full
              min-h-[180px]
              border
              border-border
              rounded-md
              p-4
              focus:outline-none
              focus:ring-2
              focus:ring-primary
              resize-none
            "
          />

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-border rounded-md"
            >
              Cancel
            </button>

            <SubmitButton
              onClick={handleApply}
              isLoading={isLoading}
            >
              Apply
            </SubmitButton>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ApplyModal;
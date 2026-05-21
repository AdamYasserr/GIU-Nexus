import Card from "./ui/Card";
import ApplicationStatusBadge from "./ApplicationStatusBadge";

const ApplicationCard = ({ application }) => {
  return (
    <Card className="p-6 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-semibold text-textPrimary">
            {application.job.title}
          </h2>

          <p className="text-textSecondary">
            {application.job.company}
          </p>
        </div>

        <ApplicationStatusBadge status={application.status} />
      </div>

      <div className="flex gap-4 text-sm text-textSecondary">
        <span>{application.job.location}</span>
        <span>•</span>
        <span>{application.job.type}</span>
      </div>

      {application.coverLetter && (
        <div>
          <p className="text-sm font-medium text-textPrimary mb-1">
            Cover Letter
          </p>

          <p className="text-sm text-textSecondary line-clamp-3">
            {application.coverLetter}
          </p>
        </div>
      )}
    </Card>
  );
};

export default ApplicationCard;
const STATUS_STYLES = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  shortlisted: "bg-blue-50 text-blue-700 border-blue-200",
  accepted: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const ApplicantStatusBadge = ({ status }) => {
  const normalizedStatus = status?.toLowerCase() || "pending";
  const styles = STATUS_STYLES[normalizedStatus] || STATUS_STYLES.pending;

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${styles}`}>
      {normalizedStatus}
    </span>
  );
};

export default ApplicantStatusBadge;

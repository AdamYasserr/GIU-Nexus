const VARIANT_STYLES = {
  primary: "bg-[#2563EB] text-white hover:bg-blue-700 focus:ring-[#2563EB]",
  success: "bg-green-600 text-white hover:bg-green-700 focus:ring-green-600",
  danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-600",
  warning: "bg-gray-700 text-white hover:bg-gray-800 focus:ring-gray-700",
  secondary: "border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-slate-50 focus:ring-[#2563EB]",
};

const AdminActionButton = ({
  children,
  onClick,
  variant = "secondary",
  loading = false,
  disabled = false,
  type = "button",
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex min-h-9 items-center justify-center rounded-xl px-3 py-2 text-xs font-semibold shadow-sm transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_STYLES[variant] || VARIANT_STYLES.secondary}`}
    >
      {loading ? "Updating..." : children}
    </button>
  );
};

export default AdminActionButton;

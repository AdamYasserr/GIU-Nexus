import StatusBadge from "./StatusBadge";

const ROLE_STYLES = {
  admin: "border-blue-200 bg-blue-50 text-blue-700",
  recruiter: "border-emerald-200 bg-emerald-50 text-emerald-700",
  student: "border-violet-200 bg-violet-50 text-violet-700",
};

const formatDate = (date) => {
  if (!date) return "Not available";
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

const RoleBadge = ({ role }) => (
  <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${ROLE_STYLES[role] || ROLE_STYLES.student}`}>
    {role || "student"}
  </span>
);

const AdminUsersTable = ({ users, onDelete, deletingId }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-full divide-y divide-[#E2E8F0]">
          <thead className="bg-[#F8FAFC]">
            <tr>
              {["Name", "Email", "Role", "Status", "Joined", "Actions"].map((heading) => (
                <th key={heading} className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wide text-[#475569]">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {users.map((user) => (
              <tr key={user._id} className="transition hover:bg-[#F8FAFC]">
                <td className="px-6 py-4 text-sm font-semibold text-[#0F172A]">{user.name || "Unnamed user"}</td>
                <td className="px-6 py-4 text-sm text-[#475569]">{user.email || "Not available"}</td>
                <td className="px-6 py-4"><RoleBadge role={user.role} /></td>
                <td className="px-6 py-4"><StatusBadge status={user.status} /></td>
                <td className="px-6 py-4 text-sm text-[#475569]">{formatDate(user.createdAt)}</td>
                <td className="px-6 py-4">
                  <button
                    type="button"
                    onClick={() => onDelete(user)}
                    disabled={deletingId === user._id}
                    className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deletingId === user._id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-[#E2E8F0] lg:hidden">
        {users.map((user) => (
          <div key={user._id} className="space-y-4 p-5">
            <div>
              <p className="font-semibold text-[#0F172A]">{user.name || "Unnamed user"}</p>
              <p className="mt-1 text-sm text-[#475569]">{user.email || "Not available"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <RoleBadge role={user.role} />
              <StatusBadge status={user.status} />
            </div>
            <p className="text-sm text-[#475569]">Joined {formatDate(user.createdAt)}</p>
            <button
              type="button"
              onClick={() => onDelete(user)}
              disabled={deletingId === user._id}
              className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deletingId === user._id ? "Deleting..." : "Delete"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminUsersTable;

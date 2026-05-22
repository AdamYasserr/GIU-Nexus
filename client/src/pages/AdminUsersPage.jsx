import { useLocation } from "react-router-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminUsersTable from "../components/admin/AdminUsersTable";
import DeleteConfirmationModal from "../components/admin/DeleteConfirmationModal";
import Toast from "../components/common/Toast";
import { deleteAdminUser, getAdminUsers } from "../services/adminService";

const UsersSkeleton = () => (
  <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
    {Array.from({ length: 6 }).map((_, index) => (
      <div key={index} className="grid animate-pulse gap-4 border-b border-[#E2E8F0] p-6 md:grid-cols-6">
        <div className="h-4 rounded bg-slate-200" />
        <div className="h-4 rounded bg-slate-200 md:col-span-2" />
        <div className="h-6 rounded-full bg-slate-200" />
        <div className="h-6 rounded-full bg-slate-200" />
        <div className="h-4 rounded bg-slate-200" />
      </div>
    ))}
  </div>
);

const AdminUsersPage = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialRole = searchParams.get("role") || "all";

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState(initialRole);
  const [status, setStatus] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState("");
  const [toast, setToast] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminUsers();
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUsers();
  }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.name?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query);
      const matchesRole = role === "all" || user.role === role;
      const matchesStatus = status === "all" || user.status === status;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, role, status]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const previousUsers = users;
    setDeletingId(deleteTarget._id);
    setUsers((current) => current.filter((user) => user._id !== deleteTarget._id));

    try {
      await deleteAdminUser(deleteTarget._id);
      setToast({ msg: "User deleted", type: "success" });
      setDeleteTarget(null);
    } catch (err) {
      setUsers(previousUsers);
      setToast({ msg: err.response?.data?.message || "Failed to delete user", type: "error" });
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#0F172A]">Admin Users</h1>
          <p className="mt-2 text-sm font-medium text-[#475569]">Search, filter, and manage platform users.</p>
        </div>

        <div className="mb-6 grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm md:grid-cols-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search users"
            className="rounded-xl border border-[#E2E8F0] px-4 py-2.5 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          />
          <select value={role} onChange={(event) => setRole(event.target.value)} className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100">
            <option value="all">All roles</option>
            <option value="admin">Admin</option>
            <option value="recruiter">Recruiter</option>
            <option value="student">Student</option>
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100">
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>

        {loading && <UsersSkeleton />}

        {!loading && error && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-bold text-[#0F172A]">Unable to load users</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">{error}</p>
            <button type="button" onClick={loadUsers} className="mt-6 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              Retry
            </button>
          </div>
        )}

        {!loading && !error && filteredUsers.length === 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center shadow-sm">
            <h2 className="text-lg font-bold text-[#0F172A]">No users found</h2>
            <p className="mt-2 text-sm text-[#475569]">Adjust your search or filters to find users.</p>
          </div>
        )}

        {!loading && !error && filteredUsers.length > 0 && (
          <AdminUsersTable users={filteredUsers} onDelete={setDeleteTarget} deletingId={deletingId} />
        )}
      </div>

      <DeleteConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete user"
        message={`Delete ${deleteTarget?.name || "this user"}? This action cannot be undone.`}
        loading={Boolean(deletingId)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default AdminUsersPage;

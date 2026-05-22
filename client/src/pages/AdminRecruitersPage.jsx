import { useCallback, useEffect, useMemo, useState } from "react";
import AdminActionButton from "../components/admin/AdminActionButton";
import AdminTable from "../components/admin/AdminTable";
import StatusBadge from "../components/admin/StatusBadge";
import Toast from "../components/common/Toast";
import {
  deleteAdminUser,
  getAdminRecruiters,
  updateRecruiterStatus,
} from "../services/adminService";

const STATUS_ACTIONS = {
  pending: [
    { label: "Approve", status: "approved", variant: "success" },
    { label: "Reject", status: "rejected", variant: "danger" },
  ],
  approved: [{ label: "Suspend", status: "suspended", variant: "warning" }],
  suspended: [{ label: "Reactivate", status: "approved", variant: "success" }],
  rejected: [{ label: "Approve", status: "approved", variant: "success" }],
};

const formatDate = (date) => {
  if (!date) return "Not available";
  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

const RecruitersSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
    {Array.from({ length: 5 }).map((_, index) => (
      <div key={index} className="grid animate-pulse gap-4 border-b border-[#E2E8F0] p-6 md:grid-cols-5">
        <div className="h-4 rounded bg-slate-200" />
        <div className="h-4 rounded bg-slate-200" />
        <div className="h-4 rounded bg-slate-200" />
        <div className="h-6 w-20 rounded-full bg-slate-200" />
        <div className="h-9 rounded-xl bg-slate-200" />
      </div>
    ))}
  </div>
);

const ConfirmationModal = ({ action, onCancel, onConfirm, loading }) => {
  if (!action) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold text-[#0F172A]">Confirm status change</h2>
        <p className="mt-2 text-sm leading-6 text-[#475569]">
          Change {action.recruiter.name}'s recruiter status to{" "}
          <span className="font-semibold text-[#0F172A]">{action.nextStatus}</span>?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <AdminActionButton onClick={onCancel} disabled={loading}>
            Cancel
          </AdminActionButton>
          <AdminActionButton onClick={onConfirm} loading={loading} variant={action.variant}>
            Confirm
          </AdminActionButton>
        </div>
      </div>
    </div>
  );
};

const AdminRecruitersPage = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [updatingId, setUpdatingId] = useState("");

  const loadRecruiters = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminRecruiters();
      setRecruiters(Array.isArray(data.recruiters) ? data.recruiters : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load recruiters.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecruiters();
  }, [loadRecruiters]);

  const openStatusConfirmation = (recruiter, action) => {
    setPendingAction({
      recruiter,
      nextStatus: action.status,
      variant: action.variant,
    });
  };

  const confirmStatusUpdate = async () => {
    if (!pendingAction) return;

    const { recruiter, nextStatus } = pendingAction;
    const previousRecruiters = recruiters;

    setUpdatingId(recruiter._id);
    setRecruiters((current) =>
      current.map((item) =>
        item._id === recruiter._id ? { ...item, status: nextStatus } : item
      )
    );
    setPendingAction(null);

    try {
      const data = await updateRecruiterStatus(recruiter._id, nextStatus);
      setRecruiters((current) =>
        current.map((item) =>
          item._id === recruiter._id ? data.recruiter || { ...item, status: nextStatus } : item
        )
      );
      setToast({ msg: "Recruiter status updated", type: "success" });
    } catch (err) {
      setRecruiters(previousRecruiters);
      setToast({
        msg: err.response?.data?.message || "Failed to update recruiter status",
        type: "error",
      });
    } finally {
      setUpdatingId("");
    }
  };

  const handleDeleteRecruiter = async (recruiter) => {
    const shouldDelete = window.confirm(`Delete recruiter ${recruiter.name}? This action cannot be undone.`);
    if (!shouldDelete) return;

    const previousRecruiters = recruiters;
    setRecruiters((current) => current.filter((item) => item._id !== recruiter._id));

    try {
      await deleteAdminUser(recruiter._id);
      setToast({ msg: "Recruiter deleted", type: "success" });
    } catch (err) {
      setRecruiters(previousRecruiters);
      setToast({
        msg: err.response?.data?.message || "Failed to delete recruiter",
        type: "error",
      });
    }
  };

  const columns = useMemo(
    () => [
      {
        key: "name",
        label: "Name",
        render: (recruiter) => (
          <span className="font-semibold text-[#0F172A]">{recruiter.name || "Unnamed recruiter"}</span>
        ),
      },
      {
        key: "email",
        label: "Email",
        render: (recruiter) => recruiter.email || "Not available",
      },
      {
        key: "company",
        label: "Company",
        render: (recruiter) => recruiter.company || "Not provided",
      },
      {
        key: "status",
        label: "Status",
        render: (recruiter) => <StatusBadge status={recruiter.status} />,
      },
      {
        key: "createdAt",
        label: "Joined",
        render: (recruiter) => formatDate(recruiter.createdAt),
      },
      {
        key: "actions",
        label: "Actions",
        className: "min-w-[260px]",
        render: (recruiter) => (
          <div className="flex flex-wrap gap-2">
            {(STATUS_ACTIONS[recruiter.status] || []).map((action) => (
              <AdminActionButton
                key={action.status}
                variant={action.variant}
                loading={updatingId === recruiter._id}
                disabled={Boolean(updatingId)}
                onClick={() => openStatusConfirmation(recruiter, action)}
              >
                {action.label}
              </AdminActionButton>
            ))}
            <AdminActionButton
              variant="secondary"
              disabled={Boolean(updatingId)}
              onClick={() => handleDeleteRecruiter(recruiter)}
            >
              Delete
            </AdminActionButton>
          </div>
        ),
      },
    ],
    [updatingId]
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#0F172A]">Recruiter Management</h1>
            <p className="mt-2 text-sm font-medium text-[#475569]">
              Review recruiter accounts and manage approval statuses.
            </p>
          </div>
          <AdminActionButton onClick={loadRecruiters} disabled={loading}>
            Refresh
          </AdminActionButton>
        </div>

        {loading && <RecruitersSkeleton />}

        {!loading && error && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
            <h2 className="text-lg font-bold text-[#0F172A]">Unable to load recruiters</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#475569]">{error}</p>
            <div className="mt-6">
              <AdminActionButton onClick={loadRecruiters} variant="primary">
                Retry
              </AdminActionButton>
            </div>
          </div>
        )}

        {!loading && !error && (
          <AdminTable
            columns={columns}
            data={recruiters}
            keyExtractor={(recruiter) => recruiter._id}
            emptyMessage="No recruiters found"
          />
        )}
      </div>

      <ConfirmationModal
        action={pendingAction}
        onCancel={() => setPendingAction(null)}
        onConfirm={confirmStatusUpdate}
        loading={Boolean(updatingId)}
      />

      {toast && (
        <Toast
          msg={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default AdminRecruitersPage;

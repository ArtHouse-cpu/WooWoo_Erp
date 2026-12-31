import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, PenIcon, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import {
  handleApproveExhibitor,
  handleDeleteExhibitor,
  handleGetExhibitors,
  handleUpdateExhibitor,
  type ExhibitorRecord,
} from "@/services/apiClient";
import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { useAuthStore } from "@/store/authStore";
import ExhibitorApproveModal from "./ExhibitorApproveModal";
import ExhibitorEditModal, {
  type ExhibitorEditPayload,
} from "./ExhibitorEditModal";
import { formatDateTime } from "../affiliate/components/affiliateShared";

const STATUSES = [
  "pending",
  "selected",
  "rejected",
  "confirmed",
  "cancelled",
] as const;
const APPROVED_STATUSES = new Set(["selected", "confirmed"]);
const APPLIED_STATUSES = new Set(["pending", "rejected"]);

type ExhibitorTab = "all" | "applied" | "approved";

const isApprovedStatus = (status: string) => APPROVED_STATUSES.has(status);
const isAppliedStatus = (status: string) => APPLIED_STATUSES.has(status);

const getErrorMessage = (error: unknown, fallback: string) => {
  const err = error as { response?: { data?: { message?: string } } };
  return err?.response?.data?.message || fallback;
};

export default function ExhibitorTable() {
  const [rows, setRows] = useState<ExhibitorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<ExhibitorTab>("all");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [approving, setApproving] = useState<ExhibitorRecord | null>(null);
  const [savingApproval, setSavingApproval] = useState(false);
  const [editing, setEditing] = useState<ExhibitorRecord | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const { can } = usePermission();
  const canUpdate = can(PERMISSIONS.EXHIBITION_UPDATE);
  const canDelete = can(PERMISSIONS.EXHIBITION_DELETE);
  const receivedByDefault = useAuthStore((state) => state.user?.fullName || "");

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const res = await handleGetExhibitors(signal);
      setRows(res.exhibitors || []);
    } catch (error) {
      if ((error as { code?: string })?.code === "ERR_CANCELED") return;
      toast.error(getErrorMessage(error, "Failed to load exhibitors."));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const tabCounts = useMemo(
    () => ({
      all: rows.length,
      applied: rows.filter((row) => isAppliedStatus(row.status)).length,
      approved: rows.filter((row) => isApprovedStatus(row.status)).length,
    }),
    [rows],
  );

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (tab === "applied" && !isAppliedStatus(row.status)) return false;
      if (tab === "approved" && !isApprovedStatus(row.status)) return false;
      if (status && row.status !== status) return false;
      if (paymentStatus && row.paymentStatus !== paymentStatus) return false;
      if (!query) return true;
      return [
        row.name,
        row.phone,
        row.alternativePhone,
        row.city,
        row.category,
        row.prositeUrl,
        row.gender,
        row.paymentStatus,
        row.razorpayPaymentId,
        row.razorpayOrderId,
        row.approvalInvoiceNumber,
        row.approvalReceivedBy,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [rows, search, status, paymentStatus, tab]);

  const updateStatus = async (id: string, next: string) => {
    try {
      const res = await handleUpdateExhibitor(id, { status: next });
      setRows((prev) => prev.map((row) => (row._id === id ? res.data : row)));
      toast.success("Status updated");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update status."));
    }
  };
  //Delete Api call
  const approve = async (payload: {
    paymentMode: string;
    invoiceNumber: string;
    amount: string;
    membership: "yes" | "no" | "";
    receivedBy: string;
    proof: File | null;
  }) => {
    if (!approving) return;
    if (!payload.paymentMode) {
      toast.error("Select a payment mode.");
      return;
    }
    if (payload.membership !== "yes" && payload.membership !== "no") {
      toast.error("Select membership yes or no.");
      return;
    }
    if (!payload.invoiceNumber.trim()) {
      toast.error("Invoice number is required.");
      return;
    }
    if (!Number(payload.amount) || Number(payload.amount) <= 0) {
      toast.error("Enter a valid amount.");
      return;
    }
    if (!payload.receivedBy.trim()) {
      toast.error("Received by is required.");
      return;
    }
    if (!payload.proof && !approving.approvalProofUrl) {
      toast.error("Upload proof of payment.");
      return;
    }

    setSavingApproval(true);
    try {
      const res = await handleApproveExhibitor(approving._id, payload);
      setRows((prev) =>
        prev.map((row) => (row._id === approving._id ? res.data : row)),
      );
      setApproving(null);
      if (res.whatsappDelivered === false) {
        toast.error("Approved, but the WhatsApp confirmation was not sent.");
      } else if (res.whatsappDelivered) {
        toast.success("Approved and WhatsApp confirmation sent.");
      } else {
        toast.success("Exhibitor approved");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not approve exhibitor."));
    } finally {
      setSavingApproval(false);
    }
  };

  const remove = async (id: string, name: string) => {
    if (!window.confirm(`Delete application from ${name}?`)) return;
    try {
      await handleDeleteExhibitor(id);
      setRows((prev) => prev.filter((row) => row._id !== id));
      toast.success("Exhibitor deleted");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not delete exhibitor."));
    }
  };
  const saveEdit = async (payload: ExhibitorEditPayload) => {
    if (!editing) return;
    setSavingEdit(true);
    try {
      const res = await handleUpdateExhibitor(editing._id, payload);
      setRows((prev) =>
        prev.map((row) => (row._id === editing._id ? res.data : row)),
      );
      setEditing(null);
      toast.success("Exhibitor updated");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update exhibitor."));
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="space-y-4 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Exhibitors
            <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-sm font-semibold text-violet-700">
              {rows.length}
            </span>
          </h1>
          <p className="text-sm text-slate-500">
            Stall applications for the 4th Creative Exhibition
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div
        role="tablist"
        aria-label="Filter exhibitors by application status"
        className="inline-flex w-full max-w-xl rounded-lg border border-slate-200 bg-slate-50 p-0.5 sm:w-auto"
      >
        {(
          [
            { id: "all", label: "All" },
            { id: "applied", label: "Applied" },
            { id: "approved", label: "Approved" },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`exhibitor-tab-${item.id}`}
              aria-selected={active}
              aria-controls="exhibitor-table-panel"
              onClick={() => setTab(item.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-semibold transition sm:flex-none ${
                active
                  ? "bg-white text-violet-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {item.label}
              <span
                className={`rounded-full px-1.5 text-xs font-semibold ${
                  active ? "bg-violet-100 text-violet-700" : "bg-slate-200 text-slate-600"
                }`}
              >
                {tabCounts[item.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, WhatsApp, alternative phone, Prosite"
          className="h-10 min-w-[220px] flex-1 rounded-lg border border-slate-200 px-3 text-sm"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
        >
          <option value="">All statuses</option>
          {STATUSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
        >
          <option value="">All payments</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div
        id="exhibitor-table-panel"
        role="tabpanel"
        aria-labelledby={`exhibitor-tab-${tab}`}
        className="overflow-x-auto rounded-xl border border-slate-200 bg-white"
      >
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-3">Name</th>
              <th className="px-3 py-3">Alternative phone</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">Prosite</th>
              <th className="px-3 py-3">Payment</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3">Applied</th>
              <th className="px-3 py-3">Approve</th>
              <th className="px-3 py-3">Actions</th>
              <th className="px-3 py-3">Edit</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={10}
                  className="px-3 py-8 text-center text-slate-500"
                >
                  Loading exhibitors…
                </td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td
                  colSpan={10}
                  className="px-3 py-8 text-center text-slate-500"
                >
                  {tab === "approved"
                    ? "No approved exhibitors yet."
                    : tab === "applied"
                      ? "No applied exhibitors in this view."
                      : "No exhibitor applications yet."}
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row._id} className="border-t border-slate-100">
                  <td className="px-3 py-3">
                    <div className="font-semibold text-slate-900">
                      {row.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {row.phone || "No WhatsApp"}
                    </div>
                  </td>
                  <td className="px-3 py-3">{row.alternativePhone || "—"}</td>
                  <td className="px-3 py-3">{row.category || "—"}</td>
                  <td className="px-3 py-3">
                    {row.prositeUrl ? (
                      <a
                        href={row.prositeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-violet-700 underline-offset-2 hover:underline"
                      >
                        {row.prositeUrl.replace(/^https?:\/\//, "")}
                      </a>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-semibold text-slate-900">
                      {row.paymentStatus === "paid"
                        ? "Paid"
                        : row.paymentStatus === "refunded"
                          ? "Refunded"
                          : "Unpaid"}
                      {" · "}₹
                      {row.paymentStatus === "paid"
                        ? row.amountPaid || row.applicationFee
                        : row.applicationFee}
                    </div>
                    <div className="text-xs text-slate-500">
                      {row.razorpayPaymentId || "No Razorpay payment"}
                    </div>
                    {/* {row.paidAt ? (
                      <div className="text-xs text-slate-400">{formatDateTime(row.paidAt)}</div>
                    ) : null} */}
                  </td>
                  <td className="px-3 py-3">
                    {canUpdate ? (
                      <select
                        value={row.status}
                        onChange={(e) =>
                          void updateStatus(row._id, e.target.value)
                        }
                        className="rounded-md border border-slate-200 px-2 py-1 text-xs"
                      >
                        {STATUSES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    ) : (
                      row.status
                    )}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    {formatDateTime(row.createdAt)}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => setApproving(row)}
                      className="rounded-md p-1.5 text-green-600 hover:bg-green-50"
                      aria-label={`Open ${row.name}`}
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() => void remove(row._id, row.name)}
                        className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${row.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    ) : null}
                  </td>
                  <td className="px-3 py-3">
                    {canUpdate ? (
                      <button
                        type="button"
                        onClick={() => setEditing(row)}
                        className="rounded-md p-1.5 text-blue-600 hover:bg-blue-50"
                        aria-label={`Edit ${row.name}`}
                      >
                        <PenIcon size={16} />
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ExhibitorApproveModal
        exhibitor={approving}
        receivedByDefault={receivedByDefault}
        canApprove={canUpdate}
        saving={savingApproval}
        onClose={() => {
          if (!savingApproval) setApproving(null);
        }}
        onApprove={(payload) => void approve(payload)}
      />

      <ExhibitorEditModal
        exhibitor={editing}
        canEdit={canUpdate}
        saving={savingEdit}
        onClose={() => {
          if (!savingEdit) setEditing(null);
        }}
        onSave={(payload) => void saveEdit(payload)}
      />
    </div>
  );
}

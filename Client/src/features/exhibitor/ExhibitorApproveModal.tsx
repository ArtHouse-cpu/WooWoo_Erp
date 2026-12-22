import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { closeIfConfirmed } from "@/utils/confirmClose";
import type { ExhibitorRecord } from "@/services/apiClient";

const PAYMENT_MODES = ["UPI", "Cash", "Card", "Wallet"] as const;

type Props = {
  exhibitor: ExhibitorRecord | null;
  receivedByDefault: string;
  canApprove: boolean;
  saving: boolean;
  onClose: () => void;
  onApprove: (payload: {
    paymentMode: string;
    invoiceNumber: string;
    amount: string;
    membership: "yes" | "no" | "";
    receivedBy: string;
    proof: File | null;
  }) => void;
};

const proofHref = (url: string) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  const base = String(import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
  return `${base}${url.startsWith("/") ? url : `/${url}`}`;
};

export default function ExhibitorApproveModal({
  exhibitor,
  receivedByDefault,
  canApprove,
  saving,
  onClose,
  onApprove,
}: Props) {
  const [paymentMode, setPaymentMode] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [membership, setMembership] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!exhibitor) return;
    setPaymentMode(exhibitor.approvalPaymentMode || "");
    setInvoiceNumber(exhibitor.approvalInvoiceNumber || "");
    setAmount(exhibitor.approvalAmount ? String(exhibitor.approvalAmount) : "");
    setMembership(
      exhibitor.approvalMembership === true
        ? "yes"
        : exhibitor.approvalMembership === false
          ? "no"
          : "",
    );
    setReceivedBy(exhibitor.approvalReceivedBy || receivedByDefault);
    setProof(null);
    setPreview("");
  }, [exhibitor, receivedByDefault]);

  useEffect(() => {
    if (!proof) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(proof);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [proof]);

  if (!exhibitor) return null;

  const alreadyApproved = exhibitor.status === "selected" || exhibitor.status === "confirmed";
  const existingProof = proofHref(exhibitor.approvalProofUrl || "");
  const shownProof = preview || existingProof;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={() => void closeIfConfirmed(onClose)}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exhibitor-approve-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id="exhibitor-approve-title" className="text-base font-bold text-slate-900">
              Approve stall
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {exhibitor.name} · {exhibitor.phone || "No WhatsApp"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void closeIfConfirmed(onClose)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto px-5 py-4">
          <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <div>Category: {exhibitor.category || "—"}</div>
            <div className="truncate">Prosite: {exhibitor.prositeUrl || "—"}</div>
            <div>
              Application fee: {exhibitor.paymentStatus === "paid" ? "Paid" : "Unpaid"}
              {" · "}₹{exhibitor.applicationFee}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Payment Mode</span>
              <select
                value={paymentMode}
                onChange={(event) => setPaymentMode(event.target.value)}
                disabled={!canApprove || saving}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
              >
                <option value="">Select payment mode</option>
                {PAYMENT_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Invoice Number</span>
              <input
                value={invoiceNumber}
                onChange={(event) => setInvoiceNumber(event.target.value)}
                disabled={!canApprove || saving}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                placeholder="Invoice number"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Amount</span>
              <input
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                disabled={!canApprove || saving}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
                placeholder="Amount received"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Premium Membership</span>
              <select
                value={membership}
                onChange={(event) => setMembership(event.target.value)}
                disabled={!canApprove || saving}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
              >
                <option value="">Select</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Received by</span>
            <input
              value={receivedBy}
              onChange={(event) => setReceivedBy(event.target.value)}
              disabled={!canApprove || saving}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm"
              placeholder="Staff name"
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Proof of payment</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={!canApprove || saving}
              onChange={(event) => setProof(event.target.files?.[0] || null)}
              className="block w-full text-sm text-slate-600"
            />
          </label>

          {shownProof ? (
            <a href={shownProof} target="_blank" rel="noopener noreferrer">
              <img
                src={shownProof}
                alt="Proof of payment"
                className="max-h-48 w-full rounded-lg border border-slate-200 object-contain"
              />
            </a>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={() => void closeIfConfirmed(onClose)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
          >
            Close
          </button>
          {canApprove ? (
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                onApprove({
                  paymentMode,
                  invoiceNumber,
                  amount,
                  membership: membership === "yes" || membership === "no" ? membership : "",
                  receivedBy,
                  proof,
                })
              }
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : alreadyApproved ? "Save approval" : "Approve"}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

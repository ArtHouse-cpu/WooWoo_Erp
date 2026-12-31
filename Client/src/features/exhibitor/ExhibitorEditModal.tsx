import { useState } from "react";
import { X } from "lucide-react";
import { closeIfConfirmed } from "@/utils/confirmClose";
import type { ExhibitorRecord } from "@/services/apiClient";

const CATEGORIES = ["Art", "Craft", "Fashion", "Accessories", "Food", "Games","Lifestyle","Others"] as const;
const GENDERS = ["Male", "Female", "Other"] as const;
const STATUSES = [
  "pending",
  "selected",
  "rejected",
  "confirmed",
  "cancelled",
] as const;
const PROSITE_PATTERN =
  /^(?:https?:\/\/)?(?:www\.)?1atives\.com\/(?:pro|biz)\/[a-z0-9][a-z0-9_-]*\/?$/i;

export type ExhibitorEditPayload = {
  name: string;
  phone: string;
  alternativePhone: string;
  dateOfBirth: string;
  gender: string;
  city: string;
  category: string;
  prositeUrl?: string;
  portfolioUrl?: string;
  status: string;
  notes: string;
};

type Props = {
  exhibitor: ExhibitorRecord | null;
  canEdit: boolean;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: ExhibitorEditPayload) => void;
};

const fieldClass =
  "h-10 w-full rounded-lg border border-slate-200 px-3 text-sm text-slate-800 outline-none focus:border-slate-400 disabled:bg-slate-50";

function ExhibitorEditForm({
  exhibitor,
  canEdit,
  saving,
  onClose,
  onSave,
}: {
  exhibitor: ExhibitorRecord;
  canEdit: boolean;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: ExhibitorEditPayload) => void;
}) {
  const [name, setName] = useState(exhibitor.name || "");
  const [phone, setPhone] = useState(exhibitor.phone || "");
  const [alternativePhone, setAlternativePhone] = useState(exhibitor.alternativePhone || "");
  const [dateOfBirth, setDateOfBirth] = useState(exhibitor.dateOfBirth || "");
  const [gender, setGender] = useState(exhibitor.gender || "");
  const [city, setCity] = useState(exhibitor.city || "");
  const [category, setCategory] = useState(exhibitor.category || "");
  const [portfolio, setPortfolio] = useState(exhibitor.prositeUrl || "");
  const [status, setStatus] = useState(exhibitor.status || "pending");
  const [notes, setNotes] = useState(exhibitor.notes || "");
  const [error, setError] = useState("");

  const submit = () => {
    if (!name.trim()) {
      setError("Exhibitor name is required.");
      return;
    }
    if (!phone.trim()) {
      setError("WhatsApp number is required.");
      return;
    }
    if (!category) {
      setError("Select a category.");
      return;
    }
    const url = portfolio.trim();
    onSave({
      name: name.trim(),
      phone: phone.trim(),
      alternativePhone: alternativePhone.trim(),
      dateOfBirth: dateOfBirth.trim(),
      gender,
      city: city.trim(),
      category,
      status,
      notes: notes.trim(),
      ...(PROSITE_PATTERN.test(url) ? { prositeUrl: url } : { portfolioUrl: url }),
    });
  };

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
        aria-labelledby="exhibitor-edit-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 id="exhibitor-edit-title" className="text-base font-bold text-slate-900">
              Edit exhibitor
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Update the stall application details.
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
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={!canEdit || saving}
              className={fieldClass}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">WhatsApp</span>
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                disabled={!canEdit || saving}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Alternative phone</span>
              <input
                value={alternativePhone}
                onChange={(event) => setAlternativePhone(event.target.value)}
                disabled={!canEdit || saving}
                className={fieldClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Date of birth</span>
              <input
                value={dateOfBirth}
                onChange={(event) => setDateOfBirth(event.target.value)}
                disabled={!canEdit || saving}
                className={fieldClass}
                placeholder="DD/MM/YYYY"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Gender</span>
              <select
                value={gender}
                onChange={(event) => setGender(event.target.value)}
                disabled={!canEdit || saving}
                className={fieldClass}
              >
                <option value="">Select</option>
                {GENDERS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">City</span>
              <input
                value={city}
                onChange={(event) => setCity(event.target.value)}
                disabled={!canEdit || saving}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-slate-700">Category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                disabled={!canEdit || saving}
                className={fieldClass}
              >
                <option value="">Select category</option>
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Prosite / portfolio URL</span>
            <input
              value={portfolio}
              onChange={(event) => setPortfolio(event.target.value)}
              disabled={!canEdit || saving}
              className={fieldClass}
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              disabled={!canEdit || saving}
              className={fieldClass}
            >
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Notes</span>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              disabled={!canEdit || saving}
              rows={3}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-slate-400 disabled:bg-slate-50"
            />
          </label>

          {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : null}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={() => void closeIfConfirmed(onClose)}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
          >
            Cancel
          </button>
          {canEdit ? (
            <button
              type="button"
              disabled={saving}
              onClick={submit}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save changes"}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function ExhibitorEditModal({
  exhibitor,
  canEdit,
  saving,
  onClose,
  onSave,
}: Props) {
  if (!exhibitor) return null;
  return (
    <ExhibitorEditForm
      key={exhibitor._id}
      exhibitor={exhibitor}
      canEdit={canEdit}
      saving={saving}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

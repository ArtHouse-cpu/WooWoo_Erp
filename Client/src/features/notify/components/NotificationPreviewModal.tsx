import { X, Bell, ExternalLink, Calendar, Users, Eye, MousePointer2 } from "lucide-react";
import type { NotificationItem } from "./CreateNotificationModal";

type Props = {
  item: NotificationItem | null;
  open: boolean;
  onClose: () => void;
};

export default function NotificationPreviewModal({ item, open, onClose }: Props) {
  if (!open || !item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#673DE6]">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Notification Preview</h2>
              <p className="text-xs text-slate-500">Customer in-app notification view</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Mock In-App Phone Card Preview */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              In-App Appearance
            </span>
            <div className="flex items-start gap-3.5 rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-sm">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white font-bold text-lg shadow-sm">
                {item.iconTheme === "membership"
                  ? "👑"
                  : item.iconTheme === "sale"
                  ? "🏷️"
                  : item.iconTheme === "discount"
                  ? "%"
                  : item.iconTheme === "gift"
                  ? "🎁"
                  : "⭐"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{item.title}</h4>
                  <span className="text-[10px] text-slate-400 shrink-0">Just now</span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{item.description}</p>
                {item.link ? (
                  <div className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-[#673DE6]">
                    <span>View offer</span>
                    <ExternalLink className="h-3 w-3" />
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Details breakdown */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span className="text-slate-400 block mb-1">Status</span>
              <span className="font-bold text-slate-800">{item.status}</span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span className="text-slate-400 block mb-1">Target Audience</span>
              <span className="font-bold text-slate-800 truncate block">{item.audience}</span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span className="text-slate-400 block mb-1">Sent Date</span>
              <span className="font-bold text-slate-800">
                {item.sentDate ? `${item.sentDate} ${item.sentTime || ""}` : "—"}
              </span>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <span className="text-slate-400 block mb-1">Performance (CTR)</span>
              <span className="font-bold text-[#673DE6]">{item.ctr || "—"}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end px-6 py-3.5 border-t border-slate-100 bg-slate-50/50">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#673DE6] px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#582fd0] transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

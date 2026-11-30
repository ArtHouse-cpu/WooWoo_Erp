import { useState } from "react";
import {
  X,
  Bell,
  Sparkles,
  Calendar,
  Send,
  Users,
  Image as ImageIcon,
  Check,
} from "lucide-react";

export type NotificationItem = {
  id: string;
  title: string;
  description: string;
  status: "Sent" | "Scheduled" | "Draft" | "Failed";
  audience: string;
  sentDate?: string;
  sentTime?: string;
  views?: string;
  clicks?: string;
  ctr?: string;
  iconTheme: "membership" | "sale" | "discount" | "gift" | "feedback" | "custom";
  link?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onCreate: (item: Omit<NotificationItem, "id">) => void;
};

const THEMES: {
  key: NotificationItem["iconTheme"];
  label: string;
  gradient: string;
  icon: string;
}[] = [
  {
    key: "membership",
    label: "Crown / VIP",
    gradient: "from-[#4F46E5] to-[#7C3AED]",
    icon: "👑",
  },
  {
    key: "sale",
    label: "Sale Badge",
    gradient: "from-[#F43F5E] to-[#E11D48]",
    icon: "🏷️",
  },
  {
    key: "discount",
    label: "Percentage",
    gradient: "from-[#1D4ED8] to-[#2563EB]",
    icon: "%",
  },
  {
    key: "gift",
    label: "Gift Offer",
    gradient: "from-[#38BDF8] to-[#0284C7]",
    icon: "🎁",
  },
  {
    key: "feedback",
    label: "Review / Star",
    gradient: "from-[#F59E0B] to-[#F97316]",
    icon: "⭐",
  },
];

export default function CreateNotificationModal({
  open,
  onClose,
  onCreate,
}: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState("All Customers (~6.4K)");
  const [deliveryType, setDeliveryType] = useState<"now" | "schedule" | "draft">("now");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [iconTheme, setIconTheme] = useState<NotificationItem["iconTheme"]>("membership");
  const [link, setLink] = useState("/home");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    let status: NotificationItem["status"] = "Draft";
    let sentDate: string | undefined = undefined;
    let sentTime: string | undefined = undefined;

    if (deliveryType === "now") {
      status = "Sent";
      const now = new Date();
      sentDate = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      sentTime = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    } else if (deliveryType === "schedule") {
      status = "Scheduled";
      if (scheduleDate) {
        const d = new Date(scheduleDate);
        sentDate = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      }
      sentTime = scheduleTime || "10:00 AM";
    }

    onCreate({
      title: title.trim(),
      description: description.trim(),
      status,
      audience,
      sentDate,
      sentTime,
      views: status === "Sent" ? "0" : undefined,
      clicks: status === "Sent" ? "0" : undefined,
      ctr: status === "Sent" ? "0.0%" : undefined,
      iconTheme,
      link: link.trim() || undefined,
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#673DE6]">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Create Notification</h2>
              <p className="text-xs text-slate-500">Send or schedule an in-app push message</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[calc(88dvh-80px)] overflow-y-auto">
          {/* Notification Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Notification Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. New Membership Benefits"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#673DE6] focus:ring-2 focus:ring-[#673DE6]/10 placeholder:text-slate-400"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Message / Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              placeholder="Short message that appears on the notification card..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#673DE6] focus:ring-2 focus:ring-[#673DE6]/10 placeholder:text-slate-400 resize-none"
            />
          </div>

          {/* Icon Theme Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Badge Icon & Theme
            </label>
            <div className="grid grid-cols-5 gap-2">
              {THEMES.map((th) => (
                <button
                  key={th.key}
                  type="button"
                  onClick={() => setIconTheme(th.key)}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2 transition cursor-pointer ${
                    iconTheme === th.key
                      ? "border-[#673DE6] bg-[#FAF8FF] shadow-xs"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${th.gradient} text-white font-bold text-sm shadow-xs`}
                  >
                    {th.icon}
                  </div>
                  <span className="text-[10.5px] font-medium text-slate-600 truncate max-w-full">
                    {th.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Target Audience */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Target Audience
            </label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#673DE6] focus:ring-2 focus:ring-[#673DE6]/10 bg-white"
            >
              <option value="All Customers (~6.4K)">All Customers (~6.4K)</option>
              <option value="Membership Customers">Membership Customers</option>
              <option value="Selected (2.5K)">Selected Customers</option>
              <option value="CSP & HAP Partners">CSP & HAP Partners</option>
            </select>
          </div>

          {/* Destination Link */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Action / Deep Link
            </label>
            <input
              type="text"
              placeholder="/membership or /food or /spaces"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#673DE6] focus:ring-2 focus:ring-[#673DE6]/10 placeholder:text-slate-400"
            />
          </div>

          {/* Delivery Option */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Delivery Schedule
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDeliveryType("now")}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-3 text-xs font-bold transition cursor-pointer ${
                  deliveryType === "now"
                    ? "border-[#673DE6] bg-[#EDE9FE] text-[#673DE6]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send Now</span>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryType("schedule")}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-3 text-xs font-bold transition cursor-pointer ${
                  deliveryType === "schedule"
                    ? "border-[#673DE6] bg-[#EDE9FE] text-[#673DE6]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                <span>Schedule</span>
              </button>
              <button
                type="button"
                onClick={() => setDeliveryType("draft")}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 px-3 text-xs font-bold transition cursor-pointer ${
                  deliveryType === "draft"
                    ? "border-[#673DE6] bg-[#EDE9FE] text-[#673DE6]"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>Save Draft</span>
              </button>
            </div>
          </div>

          {/* Schedule Date & Time fields if scheduled */}
          {deliveryType === "schedule" ? (
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#673DE6]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">Time</label>
                <input
                  type="time"
                  required
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#673DE6]"
                />
              </div>
            </div>
          ) : null}

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#673DE6] hover:bg-[#582fd0] px-5 py-2 text-sm font-bold text-white shadow-sm transition active:scale-95 cursor-pointer"
            >
              {deliveryType === "now"
                ? "Send Notification"
                : deliveryType === "schedule"
                ? "Schedule Notification"
                : "Save as Draft"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

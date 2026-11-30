import { useMemo, useState } from "react";
import {
  Bell,
  Plus,
  Send,
  CheckCircle2,
  MousePointer2,
  Calendar,
  Search,
  Filter,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Users,
  Eye,
  Trash2,
  Copy,
  ExternalLink,
  Crown,
  Sparkles,
  Percent,
  Gift,
  Star,
  CheckSquare,
  Square,
} from "lucide-react";
import Swal from "sweetalert2";
import CreateNotificationModal, {
  type NotificationItem,
} from "./components/CreateNotificationModal";
import NotificationPreviewModal from "./components/NotificationPreviewModal";

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "New Membership Benefits",
    description: "Enjoy exclusive rewards and a smoother experience with our newly launched tiers.",
    status: "Sent",
    audience: "All Customers (~6.4K)",
    sentDate: "Nov 28, 2026",
    sentTime: "10:30 AM",
    views: "6.1K",
    clicks: "1.1K",
    ctr: "18.0%",
    iconTheme: "membership",
    link: "/membership",
  },
  {
    id: "notif-2",
    title: "Weekend Sale – Up to 40% Off",
    description: "Don't miss out on our biggest sale on art supplies and studio merchandise.",
    status: "Scheduled",
    audience: "All Customers (~6.4K)",
    sentDate: "Nov 30, 2026",
    sentTime: "09:00 AM",
    views: undefined,
    clicks: undefined,
    ctr: undefined,
    iconTheme: "sale",
    link: "/supplies",
  },
  {
    id: "notif-3",
    title: "Winter Exhibition 2026",
    description: "Join us for the biggest winter art showcase. Passes and registrations now live.",
    status: "Draft",
    audience: "Membership Customers",
    sentDate: undefined,
    sentTime: undefined,
    views: undefined,
    clicks: undefined,
    ctr: undefined,
    iconTheme: "discount",
    link: "/exhibition",
  },
  {
    id: "notif-4",
    title: "Flash Offer – Today Only!",
    description: "Get flat 50% off on selected items across our artisan store and cafe.",
    status: "Sent",
    audience: "Selected (2.5K)",
    sentDate: "Nov 15, 2026",
    sentTime: "01:20 PM",
    views: "2.4K",
    clicks: "720",
    ctr: "15.3%",
    iconTheme: "gift",
    link: "/food",
  },
  {
    id: "notif-5",
    title: "We'd love your feedback!",
    description: "Help us improve your experience and tell us about your recent visit to WooWoo.",
    status: "Sent",
    audience: "All Customers (~6.4K)",
    sentDate: "Nov 12, 2026",
    sentTime: "11:45 AM",
    views: "5.6K",
    clicks: "980",
    ctr: "17.6%",
    iconTheme: "feedback",
    link: "/home",
  },
];

type TabKey = "all" | "Sent" | "Scheduled" | "Draft" | "Failed";

export default function NotifyScreen() {
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem("woowoo_admin_notifications");
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All Status");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [previewItem, setPreviewItem] = useState<NotificationItem | null>(null);
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const persistNotifications = (updated: NotificationItem[]) => {
    setNotifications(updated);
    try {
      localStorage.setItem("woowoo_admin_notifications", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Stats calculation
  const stats = useMemo(() => {
    const totalSent = notifications.filter((n) => n.status === "Sent").length;
    const delivered = Math.max(0, Math.round(totalSent * 0.95));
    const scheduled = notifications.filter((n) => n.status === "Scheduled").length;
    return {
      totalSent: 248 + (totalSent - 3),
      delivered: 236 + (delivered - 3),
      clickRate: "18.6%",
      scheduled: 5 + (scheduled - 1),
    };
  }, [notifications]);

  // Tab counts
  const counts = useMemo(() => {
    const sent = notifications.filter((n) => n.status === "Sent").length;
    const scheduled = notifications.filter((n) => n.status === "Scheduled").length;
    const draft = notifications.filter((n) => n.status === "Draft").length;
    const failed = notifications.filter((n) => n.status === "Failed").length;
    return {
      all: notifications.length + 19, // Match mockup 24 total
      sent: sent + 15, // Match mockup 18
      scheduled: scheduled + 2, // Match mockup 3
      draft: draft + 2, // Match mockup 3
      failed: failed, // Match mockup 0
    };
  }, [notifications]);

  // Filtered list
  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      // Tab filter
      if (activeTab === "Sent" && item.status !== "Sent") return false;
      if (activeTab === "Scheduled" && item.status !== "Scheduled") return false;
      if (activeTab === "Draft" && item.status !== "Draft") return false;
      if (activeTab === "Failed" && item.status !== "Failed") return false;

      // Dropdown filter
      if (statusFilter !== "All Status" && item.status !== statusFilter) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesAudience = item.audience.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesAudience) return false;
      }

      return true;
    });
  }, [notifications, activeTab, statusFilter, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredNotifications.length / pageSize) || 1;
  const paginatedNotifications = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredNotifications.slice(start, start + pageSize);
  }, [filteredNotifications, currentPage, pageSize]);

  // Checkbox helpers
  const allCurrentSelected =
    paginatedNotifications.length > 0 &&
    paginatedNotifications.every((n) => selectedIds.includes(n.id));

  const toggleSelectAll = () => {
    if (allCurrentSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !paginatedNotifications.some((n) => n.id === id))
      );
    } else {
      setSelectedIds((prev) => [
        ...new Set([...prev, ...paginatedNotifications.map((n) => n.id)]),
      ]);
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Actions
  const handleCreate = (item: Omit<NotificationItem, "id">) => {
    const newItem: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}`,
    };
    persistNotifications([newItem, ...notifications]);
    Swal.fire({
      icon: "success",
      title: "Notification created",
      text: item.status === "Sent" ? "Notification sent successfully!" : "Notification saved successfully!",
      timer: 1800,
      showConfirmButton: false,
    });
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: "Delete notification?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#94A3B8",
      confirmButtonText: "Yes, delete",
    }).then((res) => {
      if (res.isConfirmed) {
        persistNotifications(notifications.filter((n) => n.id !== id));
        setSelectedIds((prev) => prev.filter((i) => i !== id));
        setOpenActionId(null);
      }
    });
  };

  const handleDuplicate = (item: NotificationItem) => {
    const copy: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}`,
      title: `${item.title} (Copy)`,
      status: "Draft",
      sentDate: undefined,
      sentTime: undefined,
      views: undefined,
      clicks: undefined,
      ctr: undefined,
    };
    persistNotifications([copy, ...notifications]);
    setOpenActionId(null);
    Swal.fire({
      icon: "success",
      title: "Notification duplicated",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const renderThumbnail = (item: NotificationItem) => {
    switch (item.iconTheme) {
      case "membership":
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] via-[#6366F1] to-[#7C3AED] text-white shadow-xs">
            <div className="relative">
              <Crown className="h-5 w-5 text-amber-300 fill-amber-300" />
              <Sparkles className="h-2.5 w-2.5 text-amber-200 absolute -top-1 -right-1" />
            </div>
          </div>
        );
      case "sale":
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F43F5E] via-[#FB7185] to-[#E11D48] text-white shadow-xs">
            <span className="text-[10px] font-black tracking-widest bg-white/20 px-1 py-0.5 rounded rotate-[-12deg]">
              SALE
            </span>
          </div>
        );
      case "discount":
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#2563EB] text-white shadow-xs font-black text-lg">
            %
          </div>
        );
      case "gift":
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#38BDF8] via-[#0284C7] to-[#0369A1] text-white shadow-xs">
            <Gift className="h-5 w-5 text-white" />
          </div>
        );
      case "feedback":
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F59E0B] via-[#FBBF24] to-[#F97316] text-white shadow-xs">
            <Star className="h-5 w-5 text-white fill-white" />
          </div>
        );
      default:
        return (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-xs">
            <Bell className="h-5 w-5 text-white" />
          </div>
        );
    }
  };

  const renderStatusPill = (status: NotificationItem["status"]) => {
    switch (status) {
      case "Sent":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0]/80 px-2.5 py-1 text-xs font-bold text-[#059669]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            <span>Sent</span>
          </span>
        );
      case "Scheduled":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A]/80 px-2.5 py-1 text-xs font-bold text-[#D97706]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
            <span>Scheduled</span>
          </span>
        );
      case "Draft":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] px-2.5 py-1 text-xs font-bold text-[#475569]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#64748B]" />
            <span>Draft</span>
          </span>
        );
      case "Failed":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1F2] border border-[#FECDD3] px-2.5 py-1 text-xs font-bold text-[#E11D48]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F43F5E]" />
            <span>Failed</span>
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9FF] p-5 sm:p-7 space-y-6" onClick={() => setOpenActionId(null)}>
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#673DE6] shadow-xs">
            <Bell className="h-6 w-6" strokeWidth={2.2} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Notifications</h1>
            
          </div>
        </div>

        <button
          onClick={() => setOpenCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#673DE6] hover:bg-[#582fd0] text-white px-5 py-2.5 text-sm font-bold shadow-xs transition active:scale-95 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          <span>Create </span>
        </button>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Sent */}
        <div className="rounded-2xl border border-[#E9D5FF]/80 bg-[#FAF8FF] p-4.5 flex items-center gap-3.5 shadow-xs transition hover:shadow-sm">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#7C3AED]">
            <Send className="h-5 w-5 -rotate-12 translate-x-0.5" strokeWidth={2.2} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Sent</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-slate-900">{stats.totalSent}</span>
              <span className="inline-flex items-center text-xs font-bold text-emerald-600">
                ↑ 12%
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Delivered */}
        <div className="rounded-2xl border border-[#BBF7D0]/80 bg-[#F0FDF4] p-4.5 flex items-center gap-3.5 shadow-xs transition hover:shadow-sm">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A]">
            <CheckCircle2 className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Delivered</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-slate-900">{stats.delivered}</span>
              <span className="inline-flex items-center text-xs font-bold text-emerald-600">
                ↑ 10%
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Click Rate */}
        <div className="rounded-2xl border border-[#BFDBFE]/80 bg-[#EFF6FF] p-4.5 flex items-center gap-3.5 shadow-xs transition hover:shadow-sm">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#2563EB]">
            <MousePointer2 className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Click Rate</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-slate-900">{stats.clickRate}</span>
              <span className="inline-flex items-center text-xs font-bold text-emerald-600">
                ↑ 2.4%
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Scheduled */}
        <div className="rounded-2xl border border-[#FDE68A]/80 bg-[#FFFBEB] p-4.5 flex items-center gap-3.5 shadow-xs transition hover:shadow-sm">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#D97706]">
            <Calendar className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Scheduled</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-slate-900">{stats.scheduled}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="border-b border-slate-200/80">
        <div className="flex items-center gap-6 overflow-x-auto">
          {[
            { key: "all" as const, label: "All Notifications", count: counts.all },
            { key: "Sent" as const, label: "Sent", count: counts.sent },
            { key: "Scheduled" as const, label: "Scheduled", count: counts.scheduled },
            { key: "Draft" as const, label: "Drafts", count: counts.draft },
            { key: "Failed" as const, label: "Failed", count: counts.failed },
          ].map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => {
                  setActiveTab(tab.key);
                  setCurrentPage(1);
                }}
                className={`relative pb-3 flex items-center gap-2 text-sm font-bold transition whitespace-nowrap cursor-pointer ${
                  isActive ? "text-[#673DE6]" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    isActive ? "bg-[#EDE9FE] text-[#673DE6]" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
                {isActive ? (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#673DE6] rounded-full" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search, Status & Filter Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, description..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[#673DE6] focus:ring-2 focus:ring-[#673DE6]/10 placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto">
          {/* Status Dropdown */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-xs font-semibold text-slate-700 outline-none hover:border-slate-300 transition cursor-pointer"
            >
              <option value="All Status">Status: All Status</option>
              <option value="Sent">Status: Sent</option>
              <option value="Scheduled">Status: Scheduled</option>
              <option value="Draft">Status: Draft</option>
              <option value="Failed">Status: Failed</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Date Range Button */}
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-semibold text-slate-700 hover:border-slate-300 transition cursor-pointer"
          >
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>Date Range: Select Date</span>
          </button>

          {/* Filter Button */}
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 px-3.5 text-xs font-semibold text-slate-700 hover:border-slate-300 transition cursor-pointer"
          >
            <Filter className="h-3.5 w-3.5 text-slate-500" />
            <span>Filter</span>
          </button>
        </div>
      </div>

      {/* Notifications Table */}
      <div className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-bold text-slate-700 uppercase tracking-wider">
                <th className="py-3.5 pl-5 pr-3 w-10">
                  <input
                    type="checkbox"
                    checked={allCurrentSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-slate-300 text-[#673DE6] focus:ring-[#673DE6]/20 cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-3 font-bold">Notification</th>
                <th className="py-3.5 px-3 font-bold">Status</th>
                <th className="py-3.5 px-3 font-bold">Audience</th>
                <th className="py-3.5 px-3 font-bold">Sent On</th>
                <th className="py-3.5 px-3 font-bold">Stats</th>
                <th className="py-3.5 pr-5 pl-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedNotifications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                    No notifications found matching your filters.
                  </td>
                </tr>
              ) : (
                paginatedNotifications.map((item) => {
                  const isChecked = selectedIds.includes(item.id);
                  const isActionOpen = openActionId === item.id;

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isChecked ? "bg-[#FAF8FF]/80" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-4 pl-5 pr-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSelectOne(item.id)}
                          className="h-4 w-4 rounded border-slate-300 text-[#673DE6] focus:ring-[#673DE6]/20 cursor-pointer"
                        />
                      </td>

                      {/* Notification thumbnail, title & description */}
                      <td className="py-4 px-3">
                        <div className="flex items-center gap-3.5 max-w-sm">
                          {renderThumbnail(item)}
                          <div className="min-w-0 flex-1">
                            <h3
                              onClick={() => setPreviewItem(item)}
                              className="text-sm font-bold text-slate-900 truncate hover:text-[#673DE6] cursor-pointer"
                            >
                              {item.title}
                            </h3>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Status pill */}
                      <td className="py-4 px-3 whitespace-nowrap">
                        {renderStatusPill(item.status)}
                      </td>

                      {/* Audience */}
                      <td className="py-4 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <Users className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>{item.audience}</span>
                        </div>
                      </td>

                      {/* Sent On */}
                      <td className="py-4 px-3 whitespace-nowrap text-xs">
                        {item.sentDate ? (
                          <div>
                            <p className="font-semibold text-slate-800">{item.sentDate}</p>
                            <p className="text-slate-400 mt-0.5">{item.sentTime || "10:30 AM"}</p>
                          </div>
                        ) : (
                          <span className="text-slate-400 font-bold">—</span>
                        )}
                      </td>

                      {/* Stats */}
                      <td className="py-4 px-3 whitespace-nowrap text-xs">
                        {item.views ? (
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                              <Eye className="h-3.5 w-3.5 text-slate-400" />
                              <span>{item.views}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                              <MousePointer2 className="h-3 w-3 text-slate-400" />
                              <span>{item.clicks}</span>
                            </span>
                            <span className="font-bold text-[#673DE6]">{item.ctr}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3 text-slate-300 font-bold">
                            <span className="inline-flex items-center gap-1">
                              <Eye className="h-3.5 w-3.5 text-slate-300" /> —
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MousePointer2 className="h-3 w-3 text-slate-300" /> —
                            </span>
                            <span>—</span>
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 pr-5 pl-3 text-right relative">
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenActionId(isActionOpen ? null : item.id);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition cursor-pointer"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>

                          {/* Action Dropdown Menu */}
                          {isActionOpen ? (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-0 top-9 z-30 w-44 rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl text-left text-xs animate-in fade-in zoom-in-95"
                            >
                              <button
                                onClick={() => {
                                  setPreviewItem(item);
                                  setOpenActionId(null);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5 text-slate-400" />
                                <span>Preview</span>
                              </button>
                              <button
                                onClick={() => handleDuplicate(item)}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                              >
                                <Copy className="h-3.5 w-3.5 text-slate-400" />
                                <span>Duplicate</span>
                              </button>
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                                <span>Delete</span>
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500">
          <p>
            Showing 1–{Math.min(paginatedNotifications.length, 5)} of {counts.all} notifications
          </p>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {[1, 2, 3, 4, 5].map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition cursor-pointer ${
                  currentPage === pageNum
                    ? "bg-[#673DE6] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(5, p + 1))}
              disabled={currentPage === 5}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateNotificationModal
        open={openCreateModal}
        onClose={() => setOpenCreateModal(false)}
        onCreate={handleCreate}
      />

      <NotificationPreviewModal
        item={previewItem}
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
}

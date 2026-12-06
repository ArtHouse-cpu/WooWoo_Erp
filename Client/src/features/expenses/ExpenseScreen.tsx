import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  SquarePen,
  Trash2,
  IndianRupee,
  MoreHorizontal,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Users,
  ShoppingBag,
  Coffee,
  CalendarDays,
  Ticket,
  Settings,
  MessageSquare,
  Sparkles,
  Check,
  X,
  CreditCard,
  Receipt,
  Tag,
} from "lucide-react";
import Swal from "sweetalert2";
import CheckoutModal from "@/features/sales/components/invoice/Modal/CheckoutModal";
import StaffVerifyModal from "@/features/sales/components/invoice/Modal/StaffVerifyModal";
import ExpenseReceivePaymentModal, {
  type ExpensePaymentTarget,
} from "./Modal/ExpenseReceivePaymentModal";
import ExpenseModal, {
  type ExpenseDraft,
  type ExpenseModalMode,
  type ExpenseModalValues,
} from "./Modal/ExpenseModal";
import {
  handleCreateExpence,
  handleDeleteExpence,
  handleGetAllExpences,
  handleUpdateExpence,
  type VerifiedStaff,
} from "@/services/apiClient";
import { useAppSelector } from "@/store/hooks";
import {
  DATE_PRESET_OPTIONS,
  rangeForPreset,
  type DatePreset,
} from "@/utils/datePresets";
import { usePersistedDateFilter } from "@/utils/rememberDateFilter";
import Can from "@/components/rbac/Can";
import { PERMISSIONS } from "@/constants/permissions";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ExpenseCategory =
  // Store
  | "Stock Purchase"
  | "Packaging"
  | "Staff Salary"
  | "Staff Incentives"
  | "Staff Welfare"
  | "Delivery Charges"
  | "Courier Charges"
  | "Transportation"
  | "Loading Charges"
  | "Unloading Charges"
  | "Advertising"
  | "Promotions"
  | "Photography"
  | "POS Charges"
  | "Payment Charges"
  | "Platform Commission"
  | "Marketplace Fees"
  | "Customer Refunds"
  | "Discounts"
  | "Sales Returns"
  | "Stock Damage"
  | "Stock Shortage"
  | "Stock Writeoff"
  | "Cash Shortage"
  | "Electricity"
  | "Internet"
  | "Telephone"
  | "Cleaning"
  | "Pest Control"
  | "Security"
  | "Repairs"
  | "Maintenance"
  | "Furniture"
  | "Store Display"
  | "Printing"
  | "Barcode Labels"
  | "Warranty Claims"
  | "Insurance"
  | "Miscellaneous"

  // Cafe
  | "Grocery Purchase"
  | "Vegetable Purchase"
  | "Fruit Purchase"
  | "Dairy Purchase"
  | "Bakery Purchase"
  | "Meat Purchase"
  | "Egg Purchase"
  | "Beverage Purchase"
  | "Coffee Purchase"
  | "Tea Purchase"
  | "Snack Purchase"
  | "Condiment Purchase"
  | "Frozen Food Purchase"
  | "Water Purchase"
  | "Disposables"
  | "Gas Charges"
  | "Water Charges"
  | "Laundry"
  | "Waste Disposal"
  | "Food Wastage"
  | "Equipment Repairs"
  | "Delivery Commission"
  | "Complimentary Orders"
  | "Menu Printing"
  | "Food Testing"
  | "Hygiene Testing"
  | "License Fees"
  | "Music License"

  // Space
  | "Rent"
  | "Housekeeping"
  | "CCTV Maintenance"
  | "AC Maintenance"
  | "Plumbing Repairs"
  | "Electrical Repairs"
  | "Furniture Repairs"
  | "Painting"
  | "Deep Cleaning"
  | "Booking Software"
  | "Software Fees"
  | "Booking Commission"
  | "Member Amenities"
  | "Guest Refreshments"
  | "Office Supplies"
  | "Signage"
  | "Equipment Rental"
  | "Parking Charges"
  | "Fire Safety"

  // Events
  | "Event Materials"
  | "Craft Supplies"
  | "Artist Fees"
  | "Trainer Fees"
  | "Freelancer Fees"
  | "Host Fees"
  | "Performer Fees"
  | "Venue Rental"
  | "Venue Setup"
  | "Decoration"
  | "Sound Rental"
  | "Lighting Rental"
  | "Furniture Rental"
  | "Stage Rental"
  | "Generator Rental"
  | "Event Catering"
  | "Refreshments"
  | "Guest Hospitality"
  | "Event Kits"
  | "Participant Gifts"
  | "Certificates"
  | "Videography"
  | "Editing Charges"
  | "Travel Expenses"
  | "Accommodation"
  | "Event Security"
  | "Volunteer Expenses"
  | "Ticketing Fees"
  | "Cancellation Charges"
  | "Vendor Payments"
  | "Permit Fees"
  | "First Aid"
  | "Safety Equipment"

  // Admin
  | "Management Salary"
  | "Recruitment"
  | "Training"
  | "Professional Fees"
  | "Accounting Fees"
  | "Audit Fees"
  | "Legal Fees"
  | "Consulting Fees"
  | "Secretarial Fees"
  | "Compliance Fees"
  | "Filing Fees"
  | "Registration Fees"
  | "Renewal Fees"
  | "Bank Charges"
  | "Interest Expense"
  | "Loan Processing Fees"
  | "Stationery"
  | "Postage"
  | "Subscriptions"
  | "Cloud Services"
  | "Data Charges"
  | "Local Conveyance"
  | "Meals"
  | "Meeting Expenses"
  | "Staff Uniforms"
  | "Medical Expenses"
  | "Background Checks"
  | "Office Repairs"
  | "Depreciation"
  | "Amortization"
  | "Bad Debts"
  | "Penalties"
  | "Late Fees"
  | "Taxes"
  | "Property Tax"

  // General
  | "Common Rent"
  | "Common Electricity"
  | "Common Utilities"
  | "Common Internet"
  | "Common Telephone"
  | "Common Cleaning"
  | "Common Security"
  | "Common Repairs"
  | "Common Maintenance"
  | "Shared Staff"
  | "Shared Transportation"
  | "Digital Marketing"
  | "Brand Marketing"
  | "Branding"
  | "Graphic Design"
  | "Content Creation"
  | "Social Media"
  | "Public Relations"
  | "Influencer Fees"
  | "Promotional Materials"
  | "Website Hosting"
  | "Domain Charges"
  | "Email Hosting"
  | "Website Maintenance"
  | "App Maintenance"
  | "IT Support"
  | "Technical Support"
  | "Data Backup"
  | "Cybersecurity"
  | "Business Meals"
  | "Networking Fees"
  | "Membership Fees"
  | "Community Welfare"
  | "Donations"
  | "Asset Disposal Loss"
  | "Foreign Exchange Loss"
  | "Customer Goodwill"
  | "Compensation"
  | "Emergency Repairs"
  | "Legal Settlements"
  | "Fraud Loss"
  | "Environmental Fees"
  | "Waste Management"
  | "Unrecoverable GST"
  | "Rounding Difference"
  | "Unallocated Expenses"

  // Existing general categories
  | "Utilities"
  | "Salary"
  | "Marketing"
  | "Supplies"
  | "Other";

type Segments = "Store" | "Cafe" | "Services" | "Space" | "General" | "Events"|"Admin";

type ExpenseStatus = "Paid" | "Pending" | "Cancelled";
type PaymentMode = "Cash" | "UPI" | "Card" | "Bank Transfer" | "Wallet" | "Due";

type ExpenseRow = {
  id: number;
  _id: string;
  expenseCode: string;
  title: string;
  category: ExpenseCategory;
  subcategory: string;
  segment: Segments;
  amount: number;
  paidAmount: number;
  dueAmount: number;
  paidTo: string;
  vendorId: string;
  paidBy: {
    m_staff_id: string;
    m_staff_name: string;
    m_staff_email: string;
  };
  mode: PaymentMode;
  status: ExpenseStatus;
  date: string;
  createdAt: string;
  addedBy: string;
  addedById: string;
  createdBy: string;
  createdById: string;
  notes: string;
  receiptUrl: string;
  payments: ExpensePaymentTarget["payments"];
};

const CATEGORIES: ExpenseCategory[] = [
  "Stock Purchase",
  "Packaging",
  "Staff Salary",
  "Staff Incentives",
  "Staff Welfare",
  "Delivery Charges",
  "Courier Charges",
  "Transportation",
  "Loading Charges",
  "Unloading Charges",
  "Advertising",
  "Promotions",
  "Photography",
  "POS Charges",
  "Payment Charges",
  "Platform Commission",
  "Marketplace Fees",
  "Customer Refunds",
  "Discounts",
  "Sales Returns",
  "Stock Damage",
  "Stock Shortage",
  "Stock Writeoff",
  "Cash Shortage",
  "Electricity",
  "Internet",
  "Telephone",
  "Cleaning",
  "Pest Control",
  "Security",
  "Repairs",
  "Maintenance",
  "Furniture",
  "Store Display",
  "Printing",
  "Barcode Labels",
  "Warranty Claims",
  "Insurance",
  "Miscellaneous",
  "Grocery Purchase",
  "Vegetable Purchase",
  "Fruit Purchase",
  "Dairy Purchase",
  "Bakery Purchase",
  "Meat Purchase",
  "Egg Purchase",
  "Beverage Purchase",
  "Coffee Purchase",
  "Tea Purchase",
  "Snack Purchase",
  "Condiment Purchase",
  "Frozen Food Purchase",
  "Water Purchase",
  "Disposables",
  "Gas Charges",
  "Water Charges",
  "Laundry",
  "Waste Disposal",
  "Food Wastage",
  "Equipment Repairs",
  "Delivery Commission",
  "Complimentary Orders",
  "Menu Printing",
  "Food Testing",
  "Hygiene Testing",
  "License Fees",
  "Music License",
  "Rent",
  "Housekeeping",
  "CCTV Maintenance",
  "AC Maintenance",
  "Plumbing Repairs",
  "Electrical Repairs",
  "Furniture Repairs",
  "Painting",
  "Deep Cleaning",
  "Booking Software",
  "Software Fees",
  "Booking Commission",
  "Member Amenities",
  "Guest Refreshments",
  "Office Supplies",
  "Signage",
  "Equipment Rental",
  "Parking Charges",
  "Fire Safety",
  "Event Materials",
  "Craft Supplies",
  "Artist Fees",
  "Trainer Fees",
  "Freelancer Fees",
  "Host Fees",
  "Performer Fees",
  "Venue Rental",
  "Venue Setup",
  "Decoration",
  "Sound Rental",
  "Lighting Rental",
  "Furniture Rental",
  "Stage Rental",
  "Generator Rental",
  "Event Catering",
  "Refreshments",
  "Guest Hospitality",
  "Event Kits",
  "Participant Gifts",
  "Certificates",
  "Videography",
  "Editing Charges",
  "Travel Expenses",
  "Accommodation",
  "Event Security",
  "Volunteer Expenses",
  "Ticketing Fees",
  "Cancellation Charges",
  "Vendor Payments",
  "Permit Fees",
  "First Aid",
  "Safety Equipment",
  "Management Salary",
  "Recruitment",
  "Training",
  "Professional Fees",
  "Accounting Fees",
  "Audit Fees",
  "Legal Fees",
  "Consulting Fees",
  "Secretarial Fees",
  "Compliance Fees",
  "Filing Fees",
  "Registration Fees",
  "Renewal Fees",
  "Bank Charges",
  "Interest Expense",
  "Loan Processing Fees",
  "Stationery",
  "Postage",
  "Subscriptions",
  "Cloud Services",
  "Data Charges",
  "Local Conveyance",
  "Meals",
  "Meeting Expenses",
  "Staff Uniforms",
  "Medical Expenses",
  "Background Checks",
  "Office Repairs",
  "Depreciation",
  "Amortization",
  "Bad Debts",
  "Penalties",
  "Late Fees",
  "Taxes",
  "Property Tax",
  "Common Rent",
  "Common Electricity",
  "Common Utilities",
  "Common Internet",
  "Common Telephone",
  "Common Cleaning",
  "Common Security",
  "Common Repairs",
  "Common Maintenance",
  "Shared Staff",
  "Shared Transportation",
  "Digital Marketing",
  "Brand Marketing",
  "Branding",
  "Graphic Design",
  "Content Creation",
  "Social Media",
  "Public Relations",
  "Influencer Fees",
  "Promotional Materials",
  "Website Hosting",
  "Domain Charges",
  "Email Hosting",
  "Website Maintenance",
  "App Maintenance",
  "IT Support",
  "Technical Support",
  "Data Backup",
  "Cybersecurity",
  "Business Meals",
  "Networking Fees",
  "Membership Fees",
  "Community Welfare",
  "Donations",
  "Asset Disposal Loss",
  "Foreign Exchange Loss",
  "Customer Goodwill",
  "Compensation",
  "Emergency Repairs",
  "Legal Settlements",
  "Fraud Loss",
  "Environmental Fees",
  "Waste Management",
  "Unrecoverable GST",
  "Rounding Difference",
  "Unallocated Expenses",
  "Utilities",
  "Salary",
  "Marketing",
  "Supplies",
  "Other",
];

const SEGMENTS: Segments[] = [
  "Store",
  "Cafe",
  "Services",
  "Space",
  "General",
  "Events",
  "Admin",
];

const MODES: PaymentMode[] = [
  "Cash",
  "UPI",
  "Card",
  "Bank Transfer",
  "Wallet",
  "Due",
];

const STATUSES: ExpenseStatus[] = ["Paid", "Pending", "Cancelled"];

function asCategory(value: unknown): ExpenseCategory {
  const v = String(value ?? "").trim();
  return (CATEGORIES as string[]).includes(v)
    ? (v as ExpenseCategory)
    : "general";
}

function asSegment(value: unknown): Segments {
  const v = String(value ?? "").trim();
  return (SEGMENTS as string[]).includes(v)
    ? (v as Segments)
    : "General";
}

function asMode(value: unknown, status?: ExpenseStatus): PaymentMode {
  if (status === "Pending") return "Due";
  const v = String(value ?? "").trim();
  if (v === "CREDIT" || v.toLowerCase() === "due") return "Cash";
  return (MODES as string[]).includes(v) ? (v as PaymentMode) : "Cash";
}

function asStatus(value: unknown): ExpenseStatus {
  const v = String(value ?? "").trim();
  return (STATUSES as string[]).includes(v) ? (v as ExpenseStatus) : "Paid";
}

function toYmd(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function toDateYmd(value: unknown): string {
  const d = new Date(String(value ?? ""));
  if (Number.isNaN(d.getTime())) return "";
  return toYmd(d);
}

function staffName(value: unknown): string {
  if (value && typeof value === "object") {
    const o = value as { m_staff_name?: string; name?: string };
    return String(o.m_staff_name || o.name || "").trim();
  }
  return String(value ?? "").trim();
}

function staffId(value: unknown): string {
  if (value && typeof value === "object") {
    const o = value as { m_staff_id?: string; staffId?: string };
    return String(o.m_staff_id || o.staffId || "").trim();
  }
  return "";
}

function mapCheckoutModeToExpenseMode(
  mode: string,
  breakdown: { cash: number; upi: number; card: number; wallet: number },
): PaymentMode {
  const m = String(mode || "")
    .toUpperCase()
    .replace(/_/g, " ")
    .trim();
  if (m === "UPI") return "UPI";
  if (m === "CARD") return "Card";
  if (m === "WALLET") return "Wallet";
  if (m === "BANK TRANSFER") return "Bank Transfer";
  if (m === "CREDIT" || m === "DUE") return "Due";
  if (m === "MULTI") {
    const ranked: Array<[PaymentMode, number]> = [
      ["Cash", Number(breakdown.cash) || 0],
      ["UPI", Number(breakdown.upi) || 0],
      ["Card", Number(breakdown.card) || 0],
      ["Wallet", Number(breakdown.wallet) || 0],
    ];
    ranked.sort((a, b) => b[1] - a[1]);
    return ranked[0][1] > 0 ? ranked[0][0] : "Cash";
  }
  return "Cash";
}

function mapExpenceToRow(item: any, index: number): ExpenseRow {
  const createdName = staffName(item?.createdBy);
  const addedName = staffName(item?.addedBy);
  const status = asStatus(item?.status);
  const amount = Number(item?.amount) || 0;
  const paidAmount =
    status === "Paid"
      ? item?.paidAmount != null
        ? Number(item.paidAmount) || 0
        : amount
      : item?.paidAmount != null
        ? Number(item.paidAmount) || 0
        : Number(item?.totalReceivedAmount) || 0;
  const dueAmount =
    status === "Pending"
      ? item?.dueAmount != null
        ? Number(item.dueAmount) || 0
        : item?.remainingAmount != null
          ? Number(item.remainingAmount) || 0
          : Math.max(0, amount - paidAmount)
      : 0;

  return {
    id: index + 1,
    _id: String(item?._id ?? ""),
    expenseCode: String(item?.expenseCode || ""),
    title: String(item?.title || "").trim() || "Untitled expense",
    category: asCategory(item?.category),
    subcategory: ["Utensils", "Appliances", "Others"].includes(String(item?.subcategory || ""))
      ? String(item.subcategory)
      : "",
    segment: asSegment(item?.segment ?? item?.segement),
    amount,
    paidAmount,
    dueAmount,
    paidTo: String(item?.paidTo || "").trim() || "Unknown",
    vendorId: String(item?.vendorId?._id || item?.vendorId || "").trim(),
    paidBy: {
      m_staff_id: staffId(item?.paidBy) || staffId(item?.addedBy),
      m_staff_name: staffName(item?.paidBy) || staffName(item?.addedBy) || "",
      m_staff_email: String(
        (item?.paidBy as { m_staff_email?: string } | undefined)?.m_staff_email ||
          (item?.addedBy as { m_staff_email?: string } | undefined)?.m_staff_email ||
          "",
      ).trim(),
    },
    mode: asMode(item?.mode, status),
    status,
    date: toDateYmd(item?.date || item?.createdAt),
    createdAt: String(item?.createdAt || item?.date || ""),
    createdBy: createdName || "—",
    createdById: staffId(item?.createdBy),
    addedBy: addedName || createdName || "System",
    addedById: staffId(item?.addedBy) || staffId(item?.createdBy),
    notes: String(item?.notes || item?.description || "").trim(),
    receiptUrl: String(item?.receiptUrl || "").trim(),
    payments: Array.isArray(item?.payments) ? item.payments : [],
  };
}

function rowToPaymentTarget(row: ExpenseRow): ExpensePaymentTarget {
  return {
    _id: row._id,
    expenseCode: row.expenseCode,
    title: row.title,
    paidTo: row.paidTo,
    amount: row.amount,
    dueAmount: row.dueAmount,
    paidAmount: row.paidAmount,
    payments: row.payments,
  };
}

function rowToModalValues(row: ExpenseRow): ExpenseModalValues {
  return {
    title: row.title,
    description: row.notes,
    category: row.category,
    subcategory: row.subcategory,
    segment: row.segment as any,
    amount: row.amount,
    paidTo: row.paidTo === "Unknown" ? "" : row.paidTo,
    vendorId: row.vendorId,
    paidBy: row.paidBy,
    date: row.date,
    mode: row.mode,
    status: row.status,
    expenseCode: row.expenseCode,
    createdByName: row.createdBy,
    createdById: row.createdById,
    addedByName: row.addedBy,
    addedById: row.addedById,
    receiptUrl: row.receiptUrl,
  };
}

// ─── UI Styling helpers ───────────────────────────────────────────────────────

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  Store: { bg: "bg-blue-50", text: "text-blue-700" },
  Cafe: { bg: "bg-orange-50", text: "text-orange-700" },
  Space: { bg: "bg-amber-50", text: "text-amber-800" },
  Events: { bg: "bg-rose-50", text: "text-rose-700" },
  Sercices: { bg: "bg-purple-50", text: "text-purple-700" },
  General: { bg: "bg-purple-50", text: "text-purple-700" },
  general: { bg: "bg-purple-50", text: "text-purple-700" },
  Rent: { bg: "bg-indigo-50", text: "text-indigo-700" },
  Utilities: { bg: "bg-sky-50", text: "text-sky-700" },
  Supplies: { bg: "bg-emerald-50", text: "text-emerald-700" },
  Maintenance: { bg: "bg-amber-50", text: "text-amber-700" },
};

const MODE_COLORS: Record<string, { bg: string; text: string }> = {
  Cash: { bg: "bg-emerald-50", text: "text-emerald-700" },
  UPI: { bg: "bg-purple-50", text: "text-purple-700" },
  Card: { bg: "bg-blue-50", text: "text-blue-700" },
  "Bank Transfer": { bg: "bg-teal-50", text: "text-teal-700" },
  Wallet: { bg: "bg-amber-50", text: "text-amber-700" },
  Due: { bg: "bg-rose-50", text: "text-rose-700" },
};

function formatDisplayDate(dateStr: string) {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export default function ExpenseScreen() {
  const user = useAppSelector((state) => state.user);
  const [searchParams, setSearchParams] = useSearchParams();

  // Data states
  const [rows, setRows] = useState<ExpenseRow[]>([]);
  const [loading, setLoading] = useState(false);

  // Tab: "all" or specific segment / category
  const [selectedTab, setSelectedTab] = useState<string>("all");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Paid" | "Pending">("All");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const {
    datePreset,
    setDatePreset,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
  } = usePersistedDateFilter("expense", "month", DATE_PRESET_OPTIONS.map((opt) => opt.value), rangeForPreset);
  const [showDateDropdown, setShowDateDropdown] = useState(false);

  const mobileDateDropdownRef = useRef<HTMLDivElement | null>(null);
  const desktopDateDropdownRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchRef = useRef<HTMLDivElement | null>(null);
  const desktopStatusDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const inside = (
      event: MouseEvent,
      refs: Array<RefObject<HTMLDivElement | null>>,
    ) => refs.some((ref) => ref.current?.contains(event.target as Node));
    const handleClickOutside = (event: MouseEvent) => {
      if (!inside(event, [mobileDateDropdownRef, desktopDateDropdownRef])) {
        setShowDateDropdown(false);
      }
      if (!inside(event, [mobileSearchRef, desktopStatusDropdownRef])) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sorting
  const [sortBy, setSortBy] = useState<string>("date-desc");
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  // Pagination (8 items per page)
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileVisible, setMobileVisible] = useState(8);
  const pageSize = 8;
  const mobileSentinelRef = useRef<HTMLDivElement | null>(null);

  // Action Menu dropdown
  const [actionMenuRowId, setActionMenuRowId] = useState<string | null>(null);

  // Modals
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ExpenseModalMode>("create");
  const [activeExpense, setActiveExpense] = useState<ExpenseRow | null>(null);
  const [createSeed, setCreateSeed] = useState<ExpenseModalValues | null>(null);
  const [savingExpense, setSavingExpense] = useState(false);
  const [openPin, setOpenPin] = useState(false);
  const [openCheckout, setOpenCheckout] = useState(false);
  const [expenseDraft, setExpenseDraft] = useState<ExpenseDraft | null>(null);
  const [verifiedStaff, setVerifiedStaff] = useState<VerifiedStaff | null>(null);
  const [verifiedAt, setVerifiedAt] = useState<string | null>(null);
  const [expenseFormKey, setExpenseFormKey] = useState(0);
  const [receivePaymentOpen, setReceivePaymentOpen] = useState(false);
  const [receivePaymentTarget, setReceivePaymentTarget] = useState<ExpensePaymentTarget | null>(null);
  // const [selectedActionRow, setSelectedActionRow] = useState<ExpenseRow | null>(null);

  // Mobile View Details Modal
  const [viewingMobileExpense, setViewingMobileExpense] = useState<ExpenseRow | null>(null);

  const actionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (actionMenuRef.current && !actionMenuRef.current.contains(e.target as Node)) {
        setActionMenuRowId(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const fetchExpenses = async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      const response = await handleGetAllExpences("", signal, 2000, fromDate, toDate);
      const list = Array.isArray(response?.expences) ? response.expences : [];
      setRows(list.map(mapExpenceToRow));
    } catch (error: any) {
      if (signal?.aborted || error?.code === "ERR_CANCELED" || error?.name === "CanceledError") return;
      console.log("Error fetching expenses:", error);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void fetchExpenses(controller.signal);
    return () => controller.abort();
  }, [fromDate, toDate]);

  // Open create modal if ?create=1 in URL
  useEffect(() => {
    if (searchParams.get("create") !== "1") return;
    const vendorId = searchParams.get("vendorId") || "";
    const vendorName = searchParams.get("vendorName") || "";
    setCreateSeed({
      title: "",
      description: "",
      category: "",
      amount: 0,
      paidTo: vendorName,
      vendorId,
      date: new Date().toISOString().slice(0, 10),
    });
    setModalMode("create");
    setActiveExpense(null);
    setExpenseFormKey((key) => key + 1);
    setIsExpenseModalOpen(true);
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  const openCreateModal = () => {
    setCreateSeed(null);
    setModalMode("create");
    setActiveExpense(null);
    setIsExpenseModalOpen(true);
  };

  const openViewModal = useCallback((row: ExpenseRow) => {
    setModalMode("view");
    setActiveExpense(row);
    setIsExpenseModalOpen(true);
    setActionMenuRowId(null);
  }, []);

  const openEditModal = useCallback((row: ExpenseRow) => {
    setModalMode("edit");
    setActiveExpense(row);
    setIsExpenseModalOpen(true);
    setActionMenuRowId(null);
  }, []);

  const openReceivePaymentModal = useCallback((row: ExpenseRow) => {
    if (row.status !== "Pending" || row.dueAmount <= 0) return;
    setReceivePaymentTarget(rowToPaymentTarget(row));
    setReceivePaymentOpen(true);
    setActionMenuRowId(null);
  }, []);

  const handleDeleteExpense = useCallback(async (row: ExpenseRow) => {
    setActionMenuRowId(null);
    const result = await Swal.fire({
      title: "Delete Expense?",
      text: `Delete ${row.expenseCode} — ${row.title}? This cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, Delete",
    });
    if (!result.isConfirmed) return;
    try {
      await handleDeleteExpence(row._id);
      await Swal.fire("Deleted", "Expense deleted successfully.", "success");
      void fetchExpenses();
    } catch (error: any) {
      await Swal.fire(
        "Delete failed",
        error?.response?.data?.message || "Could not delete this expense.",
        "error",
      );
    }
  }, []);

  const handleSaveEdit = async (draft: ExpenseDraft) => {
    if (!activeExpense?._id) return;
    setSavingExpense(true);
    try {
      await handleUpdateExpence(
        activeExpense._id,
        {
          title: draft.title,
          category: draft.category || "Other",
          subcategory: draft.subcategory || "",
          segment: draft.segment || "general",
          amount: draft.amount,
          paidTo: draft.paidTo,
          vendorId: draft.vendorId || null,
          paidBy: draft.paidBy,
          date: draft.date,
          notes: draft.description,
          mode:
            (draft.status || activeExpense.status) === "Pending"
              ? "Due"
              : draft.mode || activeExpense.mode,
          status: draft.status || activeExpense.status,
          receiptUrl: draft.receipt ? undefined : draft.receiptUrl || "",
        },
        draft.receipt || null,
      );
      setIsExpenseModalOpen(false);
      setActiveExpense(null);
      await Swal.fire({
        icon: "success",
        title: "Expense updated",
        text: "The expense was saved successfully.",
      });
      void fetchExpenses();
    } catch (error: any) {
      await Swal.fire(
        "Update failed",
        error?.response?.data?.message || "Could not update this expense.",
        "error",
      );
    } finally {
      setSavingExpense(false);
    }
  };

  // Expense id follows creation order: the oldest expense is EXP-1.
  const indexedRows = useMemo(() => {
    const ranked = [...rows].sort((a, b) => {
      const at = new Date(a.createdAt || a.date || 0).getTime() || 0;
      const bt = new Date(b.createdAt || b.date || 0).getTime() || 0;
      if (at !== bt) return at - bt;
      return a._id.localeCompare(b._id);
    });
    const indexById = new Map(ranked.map((row, index) => [row._id, index + 1]));
    return rows.map((row) => {
      const index = indexById.get(row._id) || row.id;
      return {...row, id: index, expenseCode: `EXP-${index}`};
    });
  }, [rows]);

  // ─── Filtered Data ─────────────────────────────────────────────────────────

  const filteredData = useMemo(() => {
    const term = search.trim().toLowerCase();
    return indexedRows.filter((row) => {
      // Tab filter (by segment or category)
      if (selectedTab !== "all") {
        const segMatch = row.segment?.toLowerCase() === selectedTab.toLowerCase();
        const catMatch = row.category?.toLowerCase() === selectedTab.toLowerCase();
        if (!segMatch && !catMatch) return false;
      }

      // Status filter
      if (statusFilter !== "All" && row.status !== statusFilter) {
        return false;
      }

      // Search term
      if (term) {
        const codeOk = row.expenseCode.toLowerCase().includes(term);
        const titleOk = row.title.toLowerCase().includes(term);
        const vendorOk = row.paidTo.toLowerCase().includes(term);
        const catOk = row.category.toLowerCase().includes(term);
        const noteOk = row.notes.toLowerCase().includes(term);
        if (!codeOk && !titleOk && !vendorOk && !catOk && !noteOk) {
          return false;
        }
      }

      return true;
    });
  }, [indexedRows, selectedTab, statusFilter, search]);

  // ─── Sorting ───────────────────────────────────────────────────────────────

  const sortedData = useMemo(() => {
    const list = [...filteredData];
    if (sortBy === "date-desc") {
      list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } else if (sortBy === "date-asc") {
      list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sortBy === "amount-desc") {
      list.sort((a, b) => b.amount - a.amount);
    } else if (sortBy === "amount-asc") {
      list.sort((a, b) => a.amount - b.amount);
    } else if (sortBy === "title-asc") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [filteredData, sortBy]);

  // ─── Pagination ────────────────────────────────────────────────────────────

  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const mobileRows = useMemo(
    () => sortedData.slice(0, mobileVisible),
    [sortedData, mobileVisible],
  );

  useEffect(() => {
    setMobileVisible(pageSize);
  }, [search, statusFilter, selectedTab, fromDate, toDate, sortBy]);

  useEffect(() => {
    const node = mobileSentinelRef.current;
    if (!node || mobileVisible >= sortedData.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMobileVisible((count) => Math.min(count + pageSize, sortedData.length));
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mobileVisible, sortedData.length]);

  const startRecord = sortedData.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, sortedData.length);

  // ─── Metrics Calculations ──────────────────────────────────────────────────

  const totalExpenseAmount = useMemo(() => {
    return filteredData.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  }, [filteredData]);

  const paidExpenseAmount = useMemo(() => {
    return filteredData
      .filter((r) => r.status === "Paid")
      .reduce((acc, r) => acc + (Number(r.paidAmount || r.amount) || 0), 0);
  }, [filteredData]);

  const pendingExpenseAmount = useMemo(() => {
    return filteredData
      .filter((r) => r.status === "Pending")
      .reduce((acc, r) => acc + (Number(r.dueAmount || r.amount) || 0), 0);
  }, [filteredData]);

  const paidCount = filteredData.filter((r) => r.status === "Paid").length;
  const pendingCount = filteredData.filter((r) => r.status === "Pending").length;

  const paidPercentage =
    totalExpenseAmount > 0
      ? Math.round((paidExpenseAmount / totalExpenseAmount) * 100)
      : 0;
  const pendingPercentage = totalExpenseAmount > 0 ? 100 - paidPercentage : 0;

  // Breakdown follows the active search, date, status, and segment filters.
  const breakdownData = useMemo(() => {
    const segmentMap: Record<string, number> = {};
    filteredData.forEach((r) => {
      const key = r.segment || r.category || "General";
      segmentMap[key] = (segmentMap[key] || 0) + (Number(r.amount) || 0);
    });

    const colors = ["#3b82f6", "#10b981", "#f59e0b", "#f97316", "#8b5cf6", "#94a3b8"];
    return Object.entries(segmentMap).map(([name, amount], i) => ({
      name,
      amount,
      color: colors[i % colors.length],
      pct: totalExpenseAmount > 0 ? Math.round((amount / totalExpenseAmount) * 100) : 0,
    }));
  }, [filteredData, totalExpenseAmount]);

  const totalVendorsCount = useMemo(() => {
    const set = new Set(
      filteredData
        .map((r) => r.paidTo || r.vendorId)
        .filter((v) => v && v !== "Unknown"),
    );
    return set.size;
  }, [filteredData]);

  // Tab definitions with dynamic counters
  const TABS = useMemo(
    () => [
      { id: "all", label: "All", icon: Sparkles, count: rows.length || 0},
      {
        id: "Store",
        label: "Store",
        icon: ShoppingBag,
        count: rows.filter((r) => r.segment === "Store").length ||0,
      },
      {
        id: "Cafe",
        label: "Cafe",
        icon: Coffee,
        count: rows.filter((r) => r.segment === "Cafe").length || 0,
      },
      {
        id: "Space",
        label: "Space",
        icon: CalendarDays,
        count: rows.filter((r) => r.segment === "Space").length || 0,
      },
      {
        id: "Services",
        label: "Services",
        icon: Settings,
        count: rows.filter((r) => r.segment === "Services" ).length || 0,
      },
      {
        id: "Events",
        label: "Events",
        icon: Ticket,
        count: rows.filter((r) => r.segment === "Events" ).length || 0,
      },
      {
        id: "general",
        label: "General",
        icon: MessageSquare,
        count: rows.filter((r) => r.segment === "General" ).length || 0,
      },
      {
        id: "admin",
        label: "Admin",
        icon: MessageSquare,
        count: rows.filter((r) => r.segment === "Admin" ).length || 0,
      },
    ],
    [rows],
  );

  // Export to Excel
  // const handleExport = () => {
  //   const dataToExport = sortedData.map((r, i) => ({
  //     "#": i + 1,
  //     "Expense Code": r.expenseCode,
  //     Title: r.title,
  //     Category: r.category,
  //     Segment: r.segment,
  //     "Amount (₹)": r.amount,
  //     Vendor: r.paidTo,
  //     Mode: r.mode,
  //     Status: r.status,
  //     Date: r.date,
  //     Notes: r.notes,
  //   }));

  //   const ws = XLSX.utils.json_to_sheet(dataToExport);
  //   const wb = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(wb, ws, "Expenses");
  //   XLSX.writeFile(wb, `Expenses_${new Date().toISOString().slice(0, 10)}.xlsx`);
  // };

  const checkoutItems = useMemo(
    () =>
      expenseDraft
        ? [
            {
              name: expenseDraft.title,
              qty: 1,
              price: expenseDraft.amount,
              category: expenseDraft.category,
            },
          ]
        : [],
    [expenseDraft],
  );

  const dateFilterLabel =
    datePreset === "custom" && fromDate && toDate
      ? `${formatDisplayDate(fromDate)} – ${formatDisplayDate(toDate)}`
      : DATE_PRESET_OPTIONS.find((p) => p.value === datePreset)?.label || "This Month";

  const applyDatePreset = (preset: DatePreset) => {
    setDatePreset(preset);
    if (preset !== "custom") {
      const range = rangeForPreset(preset);
      setFromDate(range.from);
      setToDate(range.to);
    }
    setCurrentPage(1);
    setShowDateDropdown(false);
  };

  const customDateFields = datePreset === "custom" ? (
    <div className="flex items-center gap-1.5">
      <input
        type="date"
        value={fromDate}
        max={toDate || undefined}
        onChange={(event) => {
          setFromDate(event.target.value);
          setCurrentPage(1);
        }}
        aria-label="From date"
        className="h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
      />
      <span className="text-xs text-slate-400">to</span>
      <input
        type="date"
        value={toDate}
        min={fromDate || undefined}
        onChange={(event) => {
          setToDate(event.target.value);
          setCurrentPage(1);
        }}
        aria-label="To date"
        className="h-9 rounded-xl border border-slate-200 bg-white px-2 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
      />
    </div>
  ) : null;

  const modalInitialExpense = useMemo(
    () =>
      modalMode === "create"
        ? createSeed
        : activeExpense
          ? rowToModalValues(activeExpense)
          : null,
    [modalMode, activeExpense, createSeed],
  );

  return (
    <div className="min-w-0 space-y-5 p-2 sm:p-4 md:p-6 bg-[#fcfdfe] min-h-screen text-slate-800">
      {/* ── 1. Top Header ────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
          Expenses
        </h1>

        <div className="flex items-center gap-2">
          {/* Mobile Date Filter Button adjacent to +Add button (Mobile only) */}
          <div className="relative block md:hidden" ref={mobileDateDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setShowDateDropdown((prev) => !prev);
                setShowStatusDropdown(false);
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 transition cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              <span className="max-w-[9rem] truncate">
                {dateFilterLabel}
              </span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {showDateDropdown && (
              <div className="absolute right-0 top-full z-50 mt-1.5 w-44 rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl">
                {DATE_PRESET_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => applyDatePreset(opt.value)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium text-left transition-colors ${
                      datePreset === opt.value
                        ? "bg-blue-50 text-blue-600 font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                    {datePreset === opt.value && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Can permission={PERMISSIONS.EXPENSE_CREATE}>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 sm:px-4 sm:py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-all cursor-pointer active:scale-98 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Add</span>
            </button>
          </Can>
        </div>
      </div>

      {datePreset === "custom" ? (
        <div className="md:hidden">{customDateFields}</div>
      ) : null}

      {/* ── 3. Category / Segment Tabs Bar (Desktop only) ─────────── */}
      <div className="hidden md:flex hide-scrollbar items-center gap-2 overflow-x-auto border-b border-slate-200 pb-2.5 pt-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = selectedTab.toLowerCase() === tab.id.toLowerCase();
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSelectedTab(tab.id);
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                isActive
                  ? "bg-blue-50 text-blue-600 border border-blue-200 shadow-2xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-medium ${
                  isActive ? "bg-blue-200/60 text-blue-800" : "bg-slate-100 text-slate-500"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Mobile UI Flow: Horizontally Scrolling Cards -> Search Bar with Payment Modes -> Categories -> Cards ── */}
      <div className="block md:hidden space-y-3">
        {/* 1. Horizontally Scrolling Analytics Cards: Pie Chart Card ⟷ Expense Status Card */}
        <div className="flex overflow-x-auto gap-3 snap-x snap-mandatory hide-scrollbar pb-1 pt-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* Card 1: Pie / Donut Chart with proper mention of all categories */}
          <div className="w-[88vw] shrink-0 snap-center rounded-2xl border border-slate-100 bg-white p-4 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs sm:text-sm">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <span>Expense Breakdown</span>
                </div>
                <span className="text-[11px] font-bold text-slate-900 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-full">
                  Total ₹{totalExpenseAmount.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-3">
                {/* SVG Donut Chart */}
                <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="38"
                      stroke="#f1f5f9"
                      strokeWidth="13"
                      fill="transparent"
                    />
                    {(() => {
                      let cumulativePercent = 0;
                      const circumference = 2 * Math.PI * 38;
                      return breakdownData.map((slice) => {
                        const strokeDasharray = `${(slice.pct / 100) * circumference} ${circumference}`;
                        const strokeDashoffset = -((cumulativePercent / 100) * circumference);
                        cumulativePercent += slice.pct;
                        return (
                          <circle
                            key={slice.name}
                            cx="50"
                            cy="50"
                            r="38"
                            stroke={slice.color}
                            strokeWidth="13"
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={strokeDashoffset}
                            fill="transparent"
                            className="transition-all duration-500"
                          />
                        );
                      });
                    })()}
                  </svg>
                  {/* Center Text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-1">
                    <span className="text-[11px] font-bold text-slate-900 leading-tight">
                      ₹{totalExpenseAmount >= 1000000 ? `${(totalExpenseAmount / 1000).toFixed(0)}k` : totalExpenseAmount.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[8px] text-slate-400 font-medium">Total</span>
                  </div>
                </div>

                {/* Proper breakdown mention: color dot, category name, amount & percentage */}
                <div className="flex-1 min-w-0 space-y-1.5 max-h-32 overflow-y-auto pr-0.5">
                  {breakdownData.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-3 text-center">No expenses for this filter.</p>
                  ) : (
                    breakdownData.map((slice) => (
                      <div
                        key={slice.name}
                        className="flex items-center justify-between text-[11px] py-0.5 px-1 rounded-md bg-slate-50/70"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: slice.color }}
                          />
                          <span className="font-semibold text-slate-700 truncate">{slice.name}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold text-slate-900">
                            ₹{slice.amount.toLocaleString("en-IN")}
                          </span>
                          <span className="text-slate-400 font-medium w-7 text-right">
                            {slice.pct}%
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
              <span>● Expense Breakdown</span>
              <span className="flex items-center gap-0.5 font-medium text-blue-600">
                Swipe for status →
              </span>
            </div>
          </div>

          {/* Card 2: Horizontally scrollable Expense Status Card */}
          <div className="w-[88vw] shrink-0 snap-center rounded-2xl border border-slate-100 bg-white p-4 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs sm:text-sm">
                  <CreditCard className="h-4 w-4 text-emerald-600" />
                  <span>Expense Status</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="flex items-center gap-1 text-emerald-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Paid
                  </span>
                  <span className="flex items-center gap-1 text-rose-600">
                    <span className="h-2 w-2 rounded-full bg-rose-400" />
                    Pending
                  </span>
                </div>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Amount</span>
                  <span className="text-xl font-bold text-slate-900 tracking-tight">
                    ₹{totalExpenseAmount.toLocaleString("en-IN")}
                  </span>
                </div>
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  {totalExpenseAmount > 0 ? "100%" : "0%"}
                </span>
              </div>

              {/* Status Progress Bar */}
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 flex p-0.5">
                <div
                  style={{ width: `${paidPercentage}%` }}
                  className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                />
                {pendingPercentage > 0 && (
                  <div
                    style={{ width: `${pendingPercentage}%` }}
                    className="h-full bg-rose-400 transition-all duration-300 rounded-full -ml-1"
                  />
                )}
              </div>

              {/* Paid vs Pending Breakdown Tiles */}
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-emerald-50/70 p-2 border border-emerald-100/70">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>Paid ({paidPercentage}%)</span>
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-900">
                    ₹{paidExpenseAmount.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-emerald-600/80 mt-0.5">
                    {paidCount} expense(s)
                  </div>
                </div>

                <div className="rounded-xl bg-rose-50/70 p-2 border border-rose-100/70">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-rose-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                    <span>Pending ({pendingPercentage}%)</span>
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-rose-900">
                    ₹{pendingExpenseAmount.toLocaleString("en-IN")}
                  </div>
                  <div className="text-[10px] text-rose-600/80 mt-0.5">
                    {pendingCount} expense(s)
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center gap-0.5 font-medium text-slate-500">
                ← Swipe for pie chart
              </span>
              <span>● Status Details</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-3.5 py-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Users className="h-4 w-4" />
            </div>
            <span className="text-xs font-medium text-slate-600">Total Vendors</span>
          </div>
          <span className="text-xl font-bold text-slate-900">{totalVendorsCount}</span>
        </div>

        {/* 2. Search Bar with Payment Modes below the charts */}
        <div ref={mobileSearchRef} className="relative flex items-center rounded-full border border-slate-200/90 bg-white shadow-xs px-2.5 py-1">
          {/* Search Input */}
          <div className="flex flex-1 items-center gap-2 min-w-0 pl-1 pr-2">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search expenses..."
              className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-slate-400 hover:text-slate-600 shrink-0 p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Divider */}
          <div className="h-4 w-px bg-slate-200 shrink-0" />

          {/* Payment Modes Filter Trigger */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowStatusDropdown((prev) => !prev);
                setShowDateDropdown(false);
              }}
              className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer whitespace-nowrap"
            >
              <CreditCard className="h-3.5 w-3.5 text-slate-500" />
              <span className="max-w-[90px] truncate">
                {statusFilter === "All" ? "All Payments" : statusFilter}
              </span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {showStatusDropdown && (
              <div className="absolute right-0 top-full z-50 mt-2 w-40 rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl">
                {["All", "Paid", "Pending"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st as any);
                      setShowStatusDropdown(false);
                      setCurrentPage(1);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium text-left transition-colors ${
                      statusFilter === st
                        ? "bg-blue-50 text-blue-600 font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {st === "All" ? "All Payments" : st}
                    {statusFilter === st && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 3. Categories / Segment Tabs (all, store, cafe, etc.) below the search bar */}
        <div className="hide-scrollbar flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = selectedTab.toLowerCase() === tab.id.toLowerCase();
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSelectedTab(tab.id);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? "bg-white text-blue-600" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 4. Toolbar: Search, Date Filter, Status Filter, Export (Desktop only) ──── */}
      <div className="hidden md:flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search expenses..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-9 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Right Action Tools */}
        <div className="flex flex-wrap items-center justify-end gap-2 self-end sm:self-auto">
          {customDateFields}
          {/* Date Range Selector */}
          <div className="relative" ref={desktopDateDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setShowDateDropdown(!showDateDropdown);
                setShowStatusDropdown(false);
                setShowSortDropdown(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              <span className="max-w-[14rem] truncate">
                {dateFilterLabel}
              </span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {showDateDropdown && (
              <div className="absolute right-0 z-40 mt-1.5 w-44 rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl">
                {DATE_PRESET_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => applyDatePreset(opt.value)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium text-left transition-colors ${
                      datePreset === opt.value
                        ? "bg-blue-50 text-blue-600 font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                    {datePreset === opt.value && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Payment Status Dropdown */}
          <div className="relative" ref={desktopStatusDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setShowStatusDropdown(!showStatusDropdown);
                setShowDateDropdown(false);
                setShowSortDropdown(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <CreditCard className="h-3.5 w-3.5 text-slate-500" />
              <span>{statusFilter === "All" ? "All Payments" : statusFilter}</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {showStatusDropdown && (
              <div className="absolute right-0 z-40 mt-1.5 w-40 rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl">
                {["All", "Paid", "Pending"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st as any);
                      setShowStatusDropdown(false);
                      setCurrentPage(1);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium text-left transition-colors ${
                      statusFilter === st
                        ? "bg-blue-50 text-blue-600 font-semibold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {st === "All" ? "All Payments" : st}
                    {statusFilter === st && <Check className="h-3.5 w-3.5 text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export Button */}
          {/* <button
            type="button"
            onClick={handleExport}
            title="Export as Excel"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 shadow-xs hover:bg-slate-50 transition-colors cursor-pointer active:scale-98"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span>Export</span>
          </button> */}
        </div>
      </div>


      {/* ── 2. Top Analytics Cards Grid (Donut & Status Cards) (Desktop only) ───── */}
      <div className="hidden md:grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Card 1: Expense Breakdown Donut & Legend Table */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-slate-900 font-bold text-sm">
            <span>Expense Breakdown</span>
            <Info className="h-3.5 w-3.5 text-slate-400" />
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            {/* SVG Donut Chart */}
            <div className="sm:col-span-5 flex items-center justify-center relative">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                  {/* Background Circle */}
                  <circle
                    cx="80"
                    cy="80"
                    r="58"
                    stroke="#f1f5f9"
                    strokeWidth="20"
                    fill="transparent"
                  />
                  {/* Segments */}
                  {(() => {
                    let cumulativePercent = 0;
                    const circumference = 2 * Math.PI * 58; // ≈ 364.42
                    return breakdownData.map((slice) => {
                      const strokeDasharray = `${(slice.pct / 100) * circumference} ${circumference}`;
                      const strokeDashoffset = -((cumulativePercent / 100) * circumference);
                      cumulativePercent += slice.pct;
                      return (
                        <circle
                          key={slice.name}
                          cx="80"
                          cy="80"
                          r="58"
                          stroke={slice.color}
                          strokeWidth="20"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          fill="transparent"
                          className="transition-all duration-500"
                        />
                      );
                    });
                  })()}
                </svg>

                {/* Donut Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="text-base font-bold text-slate-900 leading-tight">
                    ₹{totalExpenseAmount.toLocaleString("en-IN")}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Total Expenses
                  </span>
                </div>
              </div>
            </div>

            {/* Legend List */}
            <div className="sm:col-span-7 space-y-2">
              {breakdownData.length === 0 ? (
                <p className="text-xs text-slate-400">No expenses for this filter.</p>
              ) : null}
              {breakdownData.map((slice) => (
                <div
                  key={slice.name}
                  className="flex items-center justify-between text-xs py-1 px-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="font-medium text-slate-700">{slice.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-slate-900">
                      ₹{slice.amount.toLocaleString("en-IN")}
                    </span>
                    <span className="text-slate-400 font-medium w-8 text-right">
                      {slice.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Expense Status Progress & Vendors */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-slate-900 font-bold text-sm">Expense Status</span>
            <span className="text-xs font-semibold text-slate-700">
              Total ₹{totalExpenseAmount.toLocaleString("en-IN")}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="h-4 w-full overflow-hidden rounded-full bg-slate-100 flex">
              <div
                style={{ width: `${paidPercentage}%` }}
                className="bg-emerald-500 h-full transition-all duration-300"
                title={`Paid: ${paidPercentage}%`}
              />
              <div
                style={{ width: `${pendingPercentage}%` }}
                className="bg-rose-300 h-full transition-all duration-300"
                title={`Pending: ${pendingPercentage}%`}
              />
            </div>
          </div>

          {/* Paid vs Pending Metrics */}
          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>Paid</span>
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
                ₹{paidExpenseAmount.toLocaleString("en-IN")}{" "}
                <span className="text-xs sm:text-sm font-normal text-slate-500">
                  ({paidPercentage}%)
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {paidCount} expense(s)
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                <span>Pending</span>
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
                ₹{pendingExpenseAmount.toLocaleString("en-IN")}{" "}
                <span className="text-xs sm:text-sm font-normal text-slate-500">
                  ({pendingPercentage}%)
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {pendingCount} expense(s)
              </div>
            </div>
          </div>

          {/* Total Vendors Counter */}
          <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Users className="h-4.5 w-4.5" />
              </div>
              <span className="text-xs font-medium text-slate-600">Total Vendors</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-slate-900">{totalVendorsCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── 5. Main Custom Table ────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="space-y-2.5 p-3 md:hidden">
          {loading ? (
            <div className="space-y-2.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-slate-50"
                />
              ))}
            </div>
          ) : mobileRows.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <h4 className="text-sm font-semibold text-slate-800">No expenses found</h4>
              <p className="mt-1 text-xs text-slate-500">
                {search
                  ? "Try clearing your search query."
                  : "Click Add Expense to record a new expense."}
              </p>
            </div>
          ) : (
            mobileRows.map((row) => {
              const catColor =
                CATEGORY_COLORS[row.category] ||
                CATEGORY_COLORS[row.segment] || {
                  bg: "bg-slate-100",
                  text: "text-slate-700",
                };
              const isPaid = row.status === "Paid";
              const isPending = row.status === "Pending";
              const isMenuOpen = actionMenuRowId === row._id;
              return (
                <div
                  key={row._id}
                  onClick={() => setViewingMobileExpense(row)}
                  className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs cursor-pointer active:scale-[0.99] transition hover:border-slate-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-bold text-slate-900">
                        {row.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {row.expenseCode ? (
                          <span className="text-xs font-medium text-slate-500">
                            {row.expenseCode}
                          </span>
                        ) : null}
                        <span
                          className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${catColor.bg} ${catColor.text}`}
                        >
                          {row.category || row.segment}
                        </span>
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                          {row.mode}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          isPaid
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-600"
                            : isPending
                              ? "border border-amber-200 bg-amber-50 text-amber-600"
                              : "border border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isPaid
                              ? "bg-emerald-500"
                              : isPending
                                ? "bg-amber-500"
                                : "bg-slate-400"
                          }`}
                        />
                        {row.status}
                      </span>
                      <div className="mt-1.5 text-base font-bold text-slate-900">
                        ₹
                        {row.amount.toLocaleString("en-IN", {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      {row.dueAmount > 0 ? (
                        <div className="text-[10px] font-semibold text-amber-600">
                          Due ₹{row.dueAmount.toLocaleString("en-IN")}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <div className="my-2.5 border-t border-slate-100" />
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex min-w-0 items-center gap-1 truncate text-slate-400">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {formatDisplayDate(row.date)}
                        {row.paidTo ? ` • ${row.paidTo}` : ""}
                      </span>
                    </div>
                    <div className="relative shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() =>
                          setActionMenuRowId(isMenuOpen ? null : row._id)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                        aria-label="Expense actions"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {isMenuOpen ? (
                        <div
                          ref={actionMenuRef}
                          className="absolute right-0 top-10 z-50 w-44 rounded-xl border border-slate-100 bg-white py-1.5 text-left shadow-xl"
                        >
                          {row.status === "Pending" && row.dueAmount > 0 ? (
                            <Can permission={PERMISSIONS.EXPENSE_UPDATE}>
                              <button
                                type="button"
                                onClick={() => {
                                  setActionMenuRowId(null);
                                  openReceivePaymentModal(row);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-amber-700 hover:bg-amber-50 cursor-pointer"
                              >
                                <IndianRupee className="h-3.5 w-3.5" />
                                <span>Record Payment</span>
                              </button>
                            </Can>
                          ) : null}
                          <Can permission={PERMISSIONS.EXPENSE_READ}>
                            <button
                              type="button"
                              onClick={() => {
                                setActionMenuRowId(null);
                                setViewingMobileExpense(row);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5 text-slate-400" />
                              <span>View Details</span>
                            </button>
                          </Can>
                          <Can permission={PERMISSIONS.EXPENSE_UPDATE}>
                            <button
                              type="button"
                              onClick={() => {
                                setActionMenuRowId(null);
                                openEditModal(row);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <SquarePen className="h-3.5 w-3.5 text-slate-400" />
                              <span>Edit Expense</span>
                            </button>
                          </Can>
                          <Can permission={PERMISSIONS.EXPENSE_DELETE}>
                            <button
                              type="button"
                              onClick={() => {
                                setActionMenuRowId(null);
                                handleDeleteExpense(row);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                              <span>Delete Expense</span>
                            </button>
                          </Can>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          {!loading && mobileRows.length > 0 && mobileRows.length < sortedData.length ? (
            <div ref={mobileSentinelRef} className="py-3 text-center text-xs font-medium text-slate-400">
              Loading more expenses…
            </div>
          ) : null}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-white text-xs font-semibold text-slate-600">
                <th className="w-24 py-3.5 px-4 text-left text-slate-400">Exp ID</th>
                <th className="py-3.5 px-4 font-semibold text-slate-700">
                  Title / Description
                </th>
                <th className="py-3.5 px-4 font-semibold text-slate-700">Category</th>
                <th className="py-3.5 px-4 font-semibold text-slate-700">Amount</th>
                <th className="py-3.5 px-4 font-semibold text-slate-700">Vendor</th>
                <th className="py-3.5 px-4 font-semibold text-slate-700 text-center">Mode</th>
                <th className="py-3.5 px-4 font-semibold text-slate-700 text-center">Status</th>
                <th className="py-3.5 px-4 font-semibold text-slate-700">Date</th>
                <th className="w-16 py-3.5 px-4 font-semibold text-slate-700 text-center">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-14 text-center text-slate-400">
                    <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent mb-2" />
                    <p className="text-xs font-medium">Loading expenses…</p>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-14 text-center text-slate-400">
                    <p className="text-sm font-semibold text-slate-600">No expenses found</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {search ? "Try clearing your search query." : "Click Add Expense to record a new expense."}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, idx) => {
                  const globalIdx = (currentPage - 1) * pageSize + idx;
                  const catColor = CATEGORY_COLORS[row.category] ||
                    CATEGORY_COLORS[row.segment] || { bg: "bg-slate-100", text: "text-slate-700" };
                  const modeColor = MODE_COLORS[row.mode] || { bg: "bg-slate-100", text: "text-slate-700" };
                  const isMenuOpen = actionMenuRowId === row._id;

                  return (
                    <tr
                      key={row._id || globalIdx}
                      className="group transition-colors hover:bg-slate-50/70"
                    >
                      {/* # */}
                      <td className="py-3.5 px-4 text-left text-xs font-semibold text-slate-500">
                        {row.expenseCode}
                      </td>

                      {/* Title / Description */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 text-sm">
                          {row.title}
                        </div>
                        {row.notes && (
                          <div className="text-xs text-slate-400 mt-0.5">
                            {row.notes}
                          </div>
                        )}
                      </td>

                      {/* Category Pill */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${catColor.bg} ${catColor.text}`}
                        >
                          {row.category || row.segment}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4 font-bold text-slate-900 text-sm">
                        ₹ {row.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>

                      {/* Vendor */}
                      <td className="py-3.5 px-4 font-medium text-slate-700 text-sm">
                        {row.paidTo}
                      </td>

                      {/* Mode */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${modeColor.bg} ${modeColor.text}`}
                        >
                          {row.mode}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                            row.status === "Paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : row.status === "Pending"
                                ? "bg-rose-50 text-rose-600"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-600">
                        {formatDisplayDate(row.date)}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-center relative">
                        <button
                          type="button"
                          onClick={() => setActionMenuRowId(isMenuOpen ? null : row._id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>

                        {/* Actions Floating Popover */}
                        {isMenuOpen && (
                          <div
                            ref={actionMenuRef}
                            className="absolute right-4 top-10 z-50 w-44 rounded-xl border border-slate-100 bg-white py-1.5 shadow-xl text-left"
                          >
                            {row.status === "Pending" && row.dueAmount > 0 && (
                              <Can permission={PERMISSIONS.EXPENSE_UPDATE}>
                                <button
                                  type="button"
                                  onClick={() => openReceivePaymentModal(row)}
                                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-amber-700 hover:bg-amber-50 cursor-pointer"
                                >
                                  <IndianRupee className="h-3.5 w-3.5" />
                                  <span>Record Payment</span>
                                </button>
                              </Can>
                            )}

                            <Can permission={PERMISSIONS.EXPENSE_READ}>
                              <button
                                type="button"
                                onClick={() => openViewModal(row)}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5 text-slate-400" />
                                <span>View Details</span>
                              </button>
                            </Can>

                            <Can permission={PERMISSIONS.EXPENSE_UPDATE}>
                              <button
                                type="button"
                                onClick={() => openEditModal(row)}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                <SquarePen className="h-3.5 w-3.5 text-slate-400" />
                                <span>Edit Expense</span>
                              </button>
                            </Can>

                            <Can permission={PERMISSIONS.EXPENSE_DELETE}>
                              <button
                                type="button"
                                onClick={() => handleDeleteExpense(row)}
                                className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                                <span>Delete Expense</span>
                              </button>
                            </Can>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── 6. Pagination Bar ──────────────────────────────────────── */}
        <div className="hidden flex-col gap-3 px-4 py-3.5 border-t border-slate-100 text-xs text-slate-500 md:flex md:flex-row md:items-center md:justify-between">
          <div>
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {startRecord}–{endRecord}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">{sortedData.length}</span>{" "}
            expenses
          </div>

          <div className="flex items-center gap-1 self-center sm:self-auto">
            {/* Prev */}
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            {/* Page Numbers */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                className={`flex h-7 min-w-[28px] items-center justify-center rounded-lg px-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  currentPage === pageNum
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {pageNum}
              </button>
            ))}

            {/* Next */}
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Expense View Details Modal ────────────────────────────── */}
      {viewingMobileExpense && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs animate-in fade-in"
          onClick={() => setViewingMobileExpense(null)}
        >
          <div
            className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white shadow-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 bg-white shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Receipt size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Expense Details
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {viewingMobileExpense.expenseCode}
                    </span>
                    <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.2 text-[10px] font-semibold text-slate-600">
                      {viewingMobileExpense.segment || "General"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingMobileExpense(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Receipt Image Preview Banner if available */}
              {viewingMobileExpense.receiptUrl && (
                <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 group">
                  <img
                    src={viewingMobileExpense.receiptUrl}
                    alt="Receipt"
                    className="max-h-48 w-full object-contain bg-slate-900/5"
                  />
                  <a
                    href={viewingMobileExpense.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-lg bg-black/60 backdrop-blur-md px-2.5 py-1 text-xs font-medium text-white shadow-xs hover:bg-black/80 transition"
                  >
                    <Eye size={13} />
                    <span>View Receipt</span>
                  </a>
                </div>
              )}

              {/* Amount & Status Hero Card */}
              <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-slate-50 to-blue-50/30 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Total Amount
                    </span>
                    <div className="mt-0.5 text-2xl font-black text-slate-900">
                      ₹
                      {viewingMobileExpense.amount.toLocaleString("en-IN", {
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                    {viewingMobileExpense.title && (
                      <h4 className="mt-1 font-semibold text-slate-800 text-sm">
                        {viewingMobileExpense.title}
                      </h4>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                        viewingMobileExpense.status === "Paid"
                          ? "bg-emerald-100 text-emerald-800"
                          : viewingMobileExpense.status === "Pending"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          viewingMobileExpense.status === "Paid"
                            ? "bg-emerald-500"
                            : viewingMobileExpense.status === "Pending"
                              ? "bg-amber-500"
                              : "bg-slate-400"
                        }`}
                      />
                      {viewingMobileExpense.status}
                    </span>
                    {viewingMobileExpense.dueAmount > 0 && (
                      <span className="inline-flex rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                        Due: ₹{viewingMobileExpense.dueAmount.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>

                {/* Sub-pills: Segment, Category, Mode, Date */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-200/60 pt-3 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-700 border border-slate-200/70 shadow-2xs">
                    <Tag size={12} className="text-slate-400" />
                    {viewingMobileExpense.category || "General"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-700 border border-slate-200/70 shadow-2xs">
                    <CreditCard size={12} className="text-slate-400" />
                    {viewingMobileExpense.mode || "Payment Mode"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-700 border border-slate-200/70 shadow-2xs">
                    <Calendar size={12} className="text-slate-400" />
                    {formatDisplayDate(viewingMobileExpense.date)}
                  </span>
                </div>
              </div>

              {/* Breakdown Details List */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Paid To (Vendor)</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {viewingMobileExpense.paidTo || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Paid By (Staff)</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {viewingMobileExpense.paidBy?.m_staff_name || "—"}
                    {viewingMobileExpense.paidBy?.m_staff_id
                      ? ` (${viewingMobileExpense.paidBy.m_staff_id})`
                      : ""}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Segment</span>
                  <span className="font-semibold text-slate-800">
                    {viewingMobileExpense.segment || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Category</span>
                  <span className="font-semibold text-slate-800">
                    {viewingMobileExpense.category || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Payment Mode</span>
                  <span className="font-semibold text-slate-800">
                    {viewingMobileExpense.mode || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">Date</span>
                  <span className="font-semibold text-slate-800">
                    {formatDisplayDate(viewingMobileExpense.date)}
                  </span>
                </div>
                {(viewingMobileExpense.addedBy || viewingMobileExpense.createdBy) && (
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-500">Added By</span>
                    <span className="font-semibold text-slate-800">
                      {viewingMobileExpense.addedBy || viewingMobileExpense.createdBy}
                    </span>
                  </div>
                )}
                {(viewingMobileExpense.notes || viewingMobileExpense.description) && (
                  <div className="pt-1">
                    <span className="text-slate-500 block mb-1">Notes / Description</span>
                    <p className="rounded-xl bg-slate-50 p-2.5 text-slate-700 leading-relaxed">
                      {viewingMobileExpense.notes || viewingMobileExpense.description}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer with Actions: Delete, Close, Receive Payment (if due), Edit */}
            <div className="flex items-center justify-between border-t border-slate-100 px-4 sm:px-5 py-3 bg-slate-50/70 shrink-0 gap-2">
              {/* Delete Button */}
              <Can permission={PERMISSIONS.EXPENSE_DELETE}>
                <button
                  type="button"
                  onClick={() => {
                    const row = viewingMobileExpense;
                    setViewingMobileExpense(null);
                    handleDeleteExpense(row);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </Can>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewingMobileExpense(null)}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  Close
                </button>

                {/* If Pending & dueAmount > 0: Receive Payment */}
                {viewingMobileExpense.status === "Pending" && viewingMobileExpense.dueAmount > 0 && (
                  <Can permission={PERMISSIONS.EXPENSE_UPDATE}>
                    <button
                      type="button"
                      onClick={() => {
                        const row = viewingMobileExpense;
                        setViewingMobileExpense(null);
                        openReceivePaymentModal(row);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-500 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-600 transition cursor-pointer shadow-xs"
                    >
                      <IndianRupee size={14} />
                      <span>Record Payment</span>
                    </button>
                  </Can>
                )}

                {/* Edit Button */}
                <Can permission={PERMISSIONS.EXPENSE_UPDATE}>
                  <button
                    type="button"
                    onClick={() => {
                      const row = viewingMobileExpense;
                      setViewingMobileExpense(null);
                      openEditModal(row);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition cursor-pointer shadow-xs"
                  >
                    <SquarePen size={14} />
                    <span>Edit Expense</span>
                  </button>
                </Can>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 7. Existing Modals & Workflows (100% Preserved) ─────────── */}
      <ExpenseModal
        key={
          modalMode === "create"
            ? `create-${expenseFormKey}`
            : `${modalMode}-${activeExpense?._id || "none"}`
        }
        isOpen={isExpenseModalOpen}
        mode={modalMode}
        initialExpense={modalInitialExpense}
        saving={savingExpense}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setOpenPin(false);
          if (modalMode !== "create") setActiveExpense(null);
        }}
        onContinue={(draft) => {
          setExpenseDraft(draft);
          setOpenPin(true);
        }}
        onSave={handleSaveEdit}
      />

      <StaffVerifyModal
        open={openPin}
        onClose={() => setOpenPin(false)}
        onVerified={({ staff, verifiedAt: at }) => {
          setVerifiedStaff(staff);
          setVerifiedAt(at);
          setOpenPin(false);
          setIsExpenseModalOpen(false);
          setOpenCheckout(true);
        }}
      />

      <CheckoutModal
        open={openCheckout}
        onClose={() => {
          setOpenCheckout(false);
          setModalMode("create");
          setIsExpenseModalOpen(true);
        }}
        grandTotal={expenseDraft?.amount ?? 0}
        items={checkoutItems}
        initialCustomerName={expenseDraft?.paidTo ?? ""}
        initialNotes={expenseDraft?.description ?? ""}
        initialVerifiedStaff={verifiedStaff}
        initialVerifiedAt={verifiedAt}
        checkoutContext="expense"
        onConfirmPayment={async (payment) => {
          if (!expenseDraft) return;
          const status: ExpenseStatus =
            payment.dueAmount > 0 ? "Pending" : "Paid";
          const mode: PaymentMode =
            status === "Pending"
              ? "Due"
              : mapCheckoutModeToExpenseMode(
                  payment.mode,
                  payment.paymentBreakdown,
                );
          const paidAmount =
            payment.dueAmount > 0
              ? payment.paymentBreakdown.paidAmount
              : payment.finalAmount;
          const dueAmount = payment.dueAmount;
          const isMulti =
            String(payment.mode || "")
              .toUpperCase()
              .replace(/_/g, " ") === "MULTI";
          await handleCreateExpence(
            {
              title: expenseDraft.title,
              category: expenseDraft.category || "Other",
              subcategory: expenseDraft.subcategory || "",
              segment: expenseDraft.segment || "general",
              amount: expenseDraft.amount,
              paidAmount,
              dueAmount,
              paymentBreakdown: {
                cash: payment.paymentBreakdown.cash,
                upi: payment.paymentBreakdown.upi,
                card: payment.paymentBreakdown.card,
                wallet: payment.paymentBreakdown.wallet,
              },
              initialPayment:
                paidAmount > 0
                  ? {
                      mode: isMulti ? "Multi" : mode,
                      isMultiMode: isMulti,
                      paymentBreakdown: {
                        cash: payment.paymentBreakdown.cash,
                        upi: payment.paymentBreakdown.upi,
                        card: payment.paymentBreakdown.card,
                        wallet: payment.paymentBreakdown.wallet,
                      },
                      receivedBy: {
                        m_staff_id:
                          payment.invoiceBy?.employeeId ||
                          payment.invoiceBy?.staffId ||
                          null,
                        m_staff_name: payment.invoiceBy?.staffName || null,
                        m_staff_email: payment.invoiceBy?.email || null,
                      },
                      paidAt: payment.verifiedAt || new Date().toISOString(),
                    }
                  : undefined,
              paidTo: expenseDraft.paidTo,
              vendorId: expenseDraft.vendorId || null,
              paidBy: expenseDraft.paidBy,
              mode,
              status,
              date: expenseDraft.date,
              notes: expenseDraft.description || payment.notes,
              createdBy: {
                m_staff_id:
                  payment.invoiceBy?.employeeId ||
                  payment.invoiceBy?.staffId ||
                  null,
                m_staff_name: payment.invoiceBy?.staffName || null,
                m_staff_email: payment.invoiceBy?.email || null,
              },
              addedBy: {
                m_staff_id: user.m_staff_id || null,
                m_staff_name: user.m_staff_name || null,
                m_staff_email: user.m_staff_email || null,
              },
            },
            expenseDraft.receipt || null,
          );
          setOpenCheckout(false);
          setIsExpenseModalOpen(false);
          setExpenseDraft(null);
          setVerifiedStaff(null);
          setVerifiedAt(null);
          setExpenseFormKey((k) => k + 1);
          setModalMode("create");
          setActiveExpense(null);
          await Swal.fire({
            icon: "success",
            title: "Expense added",
            text: "The expense was saved successfully.",
          });
          void fetchExpenses();
        }}
      />

      <ExpenseReceivePaymentModal
        open={receivePaymentOpen}
        onClose={() => {
          setReceivePaymentOpen(false);
          setReceivePaymentTarget(null);
        }}
        expense={receivePaymentTarget}
        onSuccess={() => void fetchExpenses()}
      />
    </div>
  );
}

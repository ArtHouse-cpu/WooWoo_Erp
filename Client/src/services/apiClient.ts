import { axiosInstance } from "./axiosInstance";
import axios from "axios";
export const toWhatsAppNumber = (digits10: string) => `+91${digits10}`;

export const handleLogin = async (payload: {
  identifier: string;
  password: string;
}) => {
  try {
    const response = await axiosInstance.post("/auth/login", {
      identifier: payload.identifier.trim(),
      password: payload.password,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching to login:", error);
    throw error;
  }
};

export const handleSignup = async (payload: {
  email: string;
  mobileDigits10: string;
  password: string;
  fullName?: string;
}) => {
  try {
    const body: Record<string, string> = {
      email: payload.email.trim().toLowerCase(),
      phone: payload.mobileDigits10,
      password: payload.password,
    };
    const name = payload.fullName?.trim();
    if (name) body.fullName = name;

    const response = await axiosInstance.post("/auth/register", body);
    return response.data;
  } catch (error) {
    console.log("Error signing up:", error);
    throw error;
  }
};

export const handleRequestOtp = async (digits10: string) => {
  const whatsappNumber = toWhatsAppNumber(digits10);
  try {
    const response = await axiosInstance.post("/auth/request-otp", {
      whatsappNumber,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching to request otp.");
    throw error;
  }
};

export const handleLogout = async () => {
  try {
    const response = await axiosInstance.post("/auth/logout");
    return response.data;
  } catch (error) {
    console.log("Error fetching to logout:", error);
    throw error;
  }
};

export const handleVerifyOtp = async (digits10: string, otp: string) => {
  const whatsappNumber = toWhatsAppNumber(digits10);
  try {
    const response = await axiosInstance.post("/auth/verify-otp", {
      whatsappNumber,
      otp,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching to verify otp.");
    throw error;
  }
};

export const handleUpdateUser = async (_mobile: string, payload: any) => {
  try {
    // Step 11: authenticated self-profile update (mobile path kept for callers)
    const response = await axiosInstance.patch(`/auth/me`, payload);
    return response.data;
  } catch (error) {
    console.log("Error updating user:", error);
    throw error;
  }
};

export const handleRequestEmailOtp = async (email: string) => {
  try {
    const response = await axiosInstance.post("/auth/request-email-otp", {
      email,
    });
    return response.data;
  } catch (error) {
    console.log("Error requesting email otp:", error);
    throw error;
  }
};

export const handleResetPassword = async (payload: {
  identifier: string;
  otp: string;
  newPassword: string;
}) => {
  try {
    const response = await axiosInstance.patch(
      "/auth/forgot-password",
      payload,
    );
    return response.data;
  } catch (error) {
    console.log("Error resetting password:", error);
    throw error;
  }
};

export type CreateInvoiceItemPayload = {
  productName: string;
  qty: number;
  unitPrice: number;
  discount: number;
  category?: string;
  cashback?: number;
  isCsp?: boolean;
  productDiscountAmount?: number;
  /** Already applied on this line. Edit must not add it again. */
  membershipDiscountAmount?: number;
};

export type CreateInvoicePayload = {
  search: string;
  signal?: AbortSignal;
  limit?: number;
  fromDate: string;
  toDate: string;
  customerName: string;
  customerPhone: string;
  /** Exact CRM customer linked to this invoice (preferred over name search). */
  customerId?: string | null;
  /** When set, the server updates this invoice instead of inserting another. */
  invoiceId?: string | null;
  invoiceDate: string;
  dueDate: string;
  salesPersonName: string;
  /** Staff who verified via PIN at checkout (not the logged-in user). */
  invoiceBy?: {
    staffId?: string | null;
    staffName?: string;
    employeeId?: string;
    email?: string;
  } | null;
  verifiedAt?: string | null;
  notes: string;
  items: CreateInvoiceItemPayload[];
  subTotal: number;
  discountTotal: number;
  grandTotal: number;
  status?: "draft" | "final";
  mode?: string;
  paymentStatus?: "full" | "partial";
  paymentBreakdown?: {
    cash: number;
    upi: number;
    card: number;
    wallet?: number;
    paidAmount: number;
    dueAmount: number;
    changeAmount: number;
  };
  extraCharges?: Array<{ label: string; amount: number }>;
  pendingAmount?: number;
  coupon?: {
    code: string;
    discountAmount?: number;
  } | null;
  referral?: {
    code: string;
    discountAmount?: number;
    inviterName?: string;
    label?: string;
  } | null;
  /** Bill-level discount. Flat is rupees; percentage is the entered percent. */
  manualDiscount?: {
    type: "flat" | "percentage";
    value: number;
    discountAmount: number;
  } | null;
  /** Membership cashback to show on WhatsApp activityupdate (and client wallet credit) */
  cashbackTotal?: number;
  /** Membership discount amount for WhatsApp activityupdate */
  membershipDiscount?: number;
  /** Customer membership tier for WhatsApp (premium | pro | …) */
  membershipType?: string;
  /** e.g. Food Bill | Space Booking | Invoice */
  activityType?: string;
  /** Space booking offer printed on the invoice PDF. */
  spaceOffer?: {
    offerName: string;
    ruleLabel: string;
    minimumHours: number;
    freeHours: number;
    chargeableHours: number;
    discount: number;
  } | null;
  createdBy?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  };
  newPayment?: {
    date: string;
    amount: number;
    mode: string;
    receivedBy: string;
  };
};

export type CouponApplicableOn =
  | "all"
  | "store"
  | "space"
  | "service"
  | "food"
  | "membership";

export type CouponPayload = {
  code: string;
  title: string;
  description?: string;
  discountType: "percentage" | "flat";
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  startsAt?: string | null;
  expiresAt: string;
  usageLimit?: number | null;
  perCustomerLimit?: number | null;
  applicableOn?: CouponApplicableOn[];
  isActive?: boolean;
  createdBy?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  };
};

export const handleCreateInvoice = async (payload: CreateInvoicePayload) => {
  try {
    const response = await axiosInstance.post("/invoice", payload);
    return response.data;
  } catch (error) {
    console.log("Error creating invoice:", error);
    throw error;
  }
};

export type VerifiedStaff = {
  _id: string;
  staffId: string;
  name: string;
  staffName: string;
  employeeId: string;
  m_staff_id?: string;
  email?: string;
};

export const handleVerifyStaffPin = async (pin: string) => {
  const response = await axiosInstance.post("/access/staff/verify-pin", {
    pin,
  });
  return response.data as {
    success: boolean;
    message?: string;
    staff?: VerifiedStaff;
    verifiedAt?: string;
  };
};

export const handleSetStaffPin = async (
  staffId: string,
  payload: { pin?: string } = {},
) => {
  const response = await axiosInstance.post(
    `/access/staff/${staffId}/pin`,
    payload,
  );
  return response.data as {
    success: boolean;
    message?: string;
    pin?: string;
    staff?: AccessStaffRow;
  };
};

export const handleUpdateStaffPin = async (
  staffId: string,
  payload: { enabled?: boolean; reset?: boolean; pin?: string },
) => {
  const response = await axiosInstance.patch(
    `/access/staff/${staffId}/pin`,
    payload,
  );
  return response.data as {
    success: boolean;
    message?: string;
    pin?: string;
    staff?: AccessStaffRow;
  };
};

export const handleClearStaffPin = async (staffId: string) => {
  const response = await axiosInstance.delete(`/access/staff/${staffId}/pin`);
  return response.data as {
    success: boolean;
    message?: string;
    staff?: AccessStaffRow;
  };
};

/** Reveal Staff PIN for Access managers (View PIN). */
export const handleViewStaffPin = async (staffId: string) => {
  const response = await axiosInstance.get(`/access/staff/${staffId}/pin`);
  return response.data as {
    success: boolean;
    message?: string;
    pin?: string;
    needsReset?: boolean;
    staff?: { _id: string; fullName: string; m_staff_id?: string };
  };
};

export const handleGetInvoices = async (
  search = "",
  signal?: AbortSignal,
  limit = 2000,
  fromDate = "",
  toDate = "",
  billScope: "" | "sales" | "booking" = "",
) => {
  try {
    const response = await axiosInstance.get("/invoice", {
      params: {
        search: search.trim(),
        limit,
        ...(fromDate ? { fromDate } : {}),
        ...(toDate ? { toDate } : {}),
        ...(billScope ? { billScope } : {}),
      },
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching invoices:", error);
    throw error;
  }
};

export const handleGetInvoice = async (id: string, signal?: AbortSignal) => {
  const response = await axiosInstance.get(`/invoice/${id}`, { signal });
  return response.data as { success: boolean; invoice?: any; message?: string };
};

export const handleGetAllExpences = async (
  search = "",
  signal?: AbortSignal,
  limit = 6000,
  fromDate = "",
  toDate = "",
) => {
  const response = await axiosInstance.get("/api/expences", {
    params: {
      search: search.trim(),
      limit,
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    },
    signal,
  });
  return response.data as {
    success: boolean;
    message?: string;
    expences?: any[];
    total?: number;
    limit?: number;
  };
};

export type ExpencePaymentBreakdown = {
  cash?: number;
  upi?: number;
  card?: number;
  wallet?: number;
};

export type ExpenceStaffRef = {
  m_staff_id?: string | null;
  m_staff_name?: string | null;
  m_staff_email?: string | null;
};

export type ExpencePaymentRecord = {
  _id?: string;
  amount: number;
  mode: string;
  paymentBreakdown?: ExpencePaymentBreakdown;
  receivedBy?: ExpenceStaffRef;
  notes?: string;
  paidAt?: string;
};

export type RecordExpencePaymentPayload = {
  amount: number;
  mode: string;
  isMultiMode?: boolean;
  paymentBreakdown?: ExpencePaymentBreakdown;
  receivedBy?: ExpenceStaffRef;
  notes?: string;
  paidAt?: string;
};

export type CreateExpencePayload = {
  expenseCode?: string;
  title: string;
  category: string;
  subcategory?: string;
  segment?: string;
  amount: number;
  paidAmount?: number;
  dueAmount?: number;
  paymentBreakdown?: ExpencePaymentBreakdown;
  initialPayment?: {
    mode?: string;
    isMultiMode?: boolean;
    paymentBreakdown?: ExpencePaymentBreakdown;
    receivedBy?: ExpenceStaffRef;
    notes?: string;
    paidAt?: string;
  };
  paidTo: string;
  vendorId?: string | null;
  paidBy?: ExpenceStaffRef;
  mode: string;
  status?: string;
  date: string;
  notes?: string;
  receiptUrl?: string | null;
  createdBy?: ExpenceStaffRef;
  addedBy?: ExpenceStaffRef;
};

export function expencePayloadToFormData(
  payload: Partial<CreateExpencePayload>,
  receiptFile?: File | null,
) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) continue;
    if (key === "createdBy" || key === "addedBy" || key === "paidBy") {
      fd.append(key, JSON.stringify(value));
      continue;
    }
    if (key === "initialPayment" || key === "paymentBreakdown") {
      fd.append(key, JSON.stringify(value));
      continue;
    }
    fd.append(key, String(value));
  }
  if (receiptFile) fd.append("receipt", receiptFile);
  return fd;
}

const expenceMultipartHeaders = {
  headers: { "Content-Type": "multipart/form-data" as const },
};

export const handleCreateExpence = async (
  payload: CreateExpencePayload,
  receiptFile?: File | null,
) => {
  const body = receiptFile
    ? expencePayloadToFormData(payload, receiptFile)
    : payload;
  const response = await axiosInstance.post(
    "/api/expences",
    body,
    receiptFile ? expenceMultipartHeaders : undefined,
  );
  return response.data as {
    success: boolean;
    message?: string;
    expence?: any;
  };
};

export const handleGetExpenceById = async (
  id: string,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get(`/api/expences/${id}`, { signal });
  return response.data as {
    success: boolean;
    message?: string;
    expence?: any;
  };
};

export const handleUpdateExpence = async (
  id: string,
  payload: Partial<CreateExpencePayload>,
  receiptFile?: File | null,
) => {
  const body = receiptFile
    ? expencePayloadToFormData(payload, receiptFile)
    : payload;
  const response = await axiosInstance.patch(
    `/api/expences/${id}`,
    body,
    receiptFile ? expenceMultipartHeaders : undefined,
  );
  return response.data as {
    success: boolean;
    message?: string;
    expence?: any;
  };
};

export const handleDeleteExpence = async (id: string) => {
  const response = await axiosInstance.delete(`/api/expences/${id}`);
  return response.data as {
    success: boolean;
    message?: string;
  };
};

export const handleRecordExpencePayment = async (
  id: string,
  payload: RecordExpencePaymentPayload,
) => {
  const response = await axiosInstance.post(
    `/api/expences/${id}/payments`,
    payload,
  );
  return response.data as {
    success: boolean;
    message?: string;
    expence?: any;
    payment?: ExpencePaymentRecord;
  };
};

export const handleUpdateInvoice = async (
  id: string,
  payload: Partial<CreateInvoicePayload>,
) => {
  try {
    const response = await axiosInstance.patch(`/invoice/${id}`, payload);
    return response.data;
  } catch (error) {
    console.log("Error updating invoice:", error);
    throw error;
  }
};

export const handleCancelInvoice = async (id: string) => {
  try {
    const response = await axiosInstance.patch(`/invoice/${id}/cancel`);
    return response.data;
  } catch (error) {
    console.log("Error cancelling invoice:", error);
    throw error;
  }
};

export const handleDeleteInvoice = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/invoice/${id}`);
    return response.data;
  } catch (error) {
    console.log("Error deleting invoice:", error);
    throw error;
  }
};

export type CreateQuotationPayload = {
  customerName: string;
  customerPhone: string;
  quotationDate: string;
  dueDate: string;
  salesPersonName: string;
  notes: string;
  items: {
    productName: string;
    qty: number;
    unitPrice: number;
    discount: number;
    cashback?: number;
    category?: string;
    isCsp?: boolean;
    productDiscountType?: string;
    productDiscountValue?: number;
    productDiscountAmount?: number;
    membershipDiscountAmount?: number;
  }[];
  subTotal: number;
  discountTotal: number;
  grandTotal: number;
  membershipType?: string;
  membershipPlanId?: string | null;
  membershipDiscount?: number;
  cashbackTotal?: number;
  extraCharges?: Array<{ label: string; amount: number }>;
  status?: "draft" | "sent" | "accepted" | "rejected";
  coupon?: {
    code: string;
    discountAmount?: number;
  } | null;
  createdBy?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  };
};

export const handleCreateQuotation = async (
  payload: CreateQuotationPayload,
) => {
  try {
    const response = await axiosInstance.post("/quotation", payload);
    return response.data;
  } catch (error) {
    console.log("Error creating quotation:", error);
    throw error;
  }
};

export const handleGetQuotations = async (
  search = "",
  signal?: AbortSignal,
  fromDate = "",
  toDate = "",
  limit = 2000,
) => {
  try {
    const response = await axiosInstance.get("/quotation", {
      params: {
        search: search.trim(),
        limit,
        ...(fromDate ? { fromDate } : {}),
        ...(toDate ? { toDate } : {}),
      },
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching quotations:", error);
    throw error;
  }
};

export const handleUpdateQuotation = async (
  id: string,
  payload: Partial<CreateQuotationPayload>,
) => {
  try {
    const response = await axiosInstance.patch(`/quotation/${id}`, payload);
    return response.data;
  } catch (error) {
    console.log("Error updating quotation:", error);
    throw error;
  }
};

export const handleUpdateQuotationStatus = async (
  id: string,
  status: string,
) => {
  try {
    const response = await axiosInstance.patch(`/quotation/${id}/status`, {
      status,
    });
    return response.data;
  } catch (error) {
    console.log("Error updating quotation status:", error);
    throw error;
  }
};

export const handleDeleteQuotation = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/quotation/${id}`);
    return response.data;
  } catch (error) {
    console.log("Error deleting quotation:", error);
    throw error;
  }
};

export type SpaceOfferRule = {
  minimumHours: number;
  freeHours: number;
  priority?: number;
  status?: "active" | "inactive";
};

export type SpaceOffer = {
  _id?: string;
  offerName: string;
  description?: string;
  offerType?: "space_booking";
  priority?: number;
  rules: SpaceOfferRule[];
  status: "active" | "inactive";
  createdAt?: string;
  updatedAt?: string;
};

export type ApplicableSpaceOffer = {
  applied: boolean;
  offerId: string;
  offerName: string;
  minimumHours: number;
  freeHours: number;
  chargeableHours: number;
  discount: number;
  originalAmount: number;
  finalAmount: number;
};

export const handleGetSpaceOffers = async (
  params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: "all" | "active" | "inactive";
  },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/space-offers", {
    signal,
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 10,
      search: params?.search || undefined,
      status: params?.status || "all",
    },
  });
  return response.data as {
    success: boolean;
    offers: SpaceOffer[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export const handleCreateSpaceOffer = async (payload: SpaceOffer) => {
  const response = await axiosInstance.post("/space-offers", payload);
  return response.data;
};

export const handleUpdateSpaceOffer = async (id: string, payload: SpaceOffer) => {
  const response = await axiosInstance.patch(`/space-offers/${id}`, payload);
  return response.data;
};

export const handleSetSpaceOfferStatus = async (
  id: string,
  status: "active" | "inactive",
) => {
  const response = await axiosInstance.patch(`/space-offers/${id}/status`, { status });
  return response.data;
};

export const handleDeleteSpaceOffer = async (id: string) => {
  const response = await axiosInstance.delete(`/space-offers/${id}`);
  return response.data;
};

export const handleGetApplicableSpaceOffer = async (
  body: { hours: number; lines: Array<{ hourlyRate: number; qty: number }> },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.post("/space-offers/applicable", body, { signal });
  return response.data as { success: boolean; offer: ApplicableSpaceOffer };
};

export const handleGetCoupons = async (
  params?: { search?: string; status?: "all" | "active" | "inactive" },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/coupon", {
    params: {
      search: params?.search?.trim() ?? "",
      status: params?.status ?? "all",
    },
    signal,
  });
  return response.data;
};

export const handleCreateCoupon = async (payload: CouponPayload) => {
  const response = await axiosInstance.post("/coupon", payload);
  return response.data;
};

export const handleUpdateCoupon = async (
  id: string,
  payload: Partial<CouponPayload>,
) => {
  const response = await axiosInstance.patch(`/coupon/${id}`, payload);
  return response.data;
};

export const handleDeleteCoupon = async (id: string) => {
  const response = await axiosInstance.delete(`/coupon/${id}`);
  return response.data;
};

export const handleActivateCoupon = async (id: string) => {
  const response = await axiosInstance.patch(`/coupon/${id}/activate`);
  return response.data;
};

export const handleDeactivateCoupon = async (id: string) => {
  const response = await axiosInstance.patch(`/coupon/${id}/deactivate`);
  return response.data;
};

export const handleValidateCoupon = async (payload: {
  code: string;
  orderAmount: number;
  customerPhone?: string;
  /** Single checkout section: store | space | service | food | membership */
  applicableContext?: string;
  /** All sections present in the cart (preferred for mixed bills) */
  applicableContexts?: string[];
  items?: Array<{
    category?: string;
    lineCategory?: string;
    sourceType?: string;
    productName?: string;
    name?: string;
  }>;
}) => {
  const response = await axiosInstance.post("/coupon/validate", payload);
  return response.data;
};

export type GiftCardStatus = "Active" | "Inactive" | "Used" | "Expired" | "Cancelled";

export type GiftCardTransaction = {
  _id: string;
  type: "issue" | "redeem" | "refund" | "adjust";
  amount: number;
  balanceAfter: number;
  reference?: string;
  note?: string;
  by?: { m_staff_id?: string | null; m_staff_name?: string | null };
  at: string;
};

export type GiftCardRecord = {
  _id: string;
  id: string;
  code: string;
  name: string;
  initialAmount: number;
  currentBalance: number;
  amountUsed: number;
  /** 'never' | 'custom' */
  expiryType?: "never" | "custom";
  /** YYYY-MM-DD or empty if never expires */
  expiryDate: string;
  status: GiftCardStatus;
  customer?: string | null;
  customerId?: string | null;
  customerName?: string | null;
  customerMobile?: string | null;
  customerEmail?: string | null;
  createdBy: string;
  createdAt?: string;
  updatedAt?: string;
  isShared?: boolean;
  sharedAt?: string | null;
  shareToken?: string | null;
  transactions?: GiftCardTransaction[];
};

export type GiftCardPayload = {
  code?: string;
  name: string;
  initialAmount: number;
  currentBalance?: number;
  expiryType?: "never" | "custom";
  expiryDate?: string;
  customer?: string | null;
  customerId?: string | null;
  customerName?: string | null;
  customerMobile?: string | null;
  customerEmail?: string | null;
  status?: GiftCardStatus;
  createdBy?: string;
  adjustmentNote?: string;
};

export const handleGetGiftCards = async (
  params?: { search?: string; status?: GiftCardStatus | "All" },
  signal?: AbortSignal,
): Promise<{ success: boolean; giftCards: GiftCardRecord[] }> => {
  const response = await axiosInstance.get("/gift-cards", {
    params: {
      search: params?.search?.trim() ?? "",
      status: params?.status ?? "All",
    },
    signal,
  });
  return response.data;
};

export const handleGetGiftCardById = async (
  id: string,
): Promise<{ success: boolean; giftCard: GiftCardRecord }> => {
  const response = await axiosInstance.get(`/gift-cards/${id}`);
  return response.data;
};

export const handleCreateGiftCard = async (
  payload: GiftCardPayload,
): Promise<{ success: boolean; message: string; giftCard: GiftCardRecord }> => {
  const response = await axiosInstance.post("/gift-cards", payload);
  return response.data;
};

export const handleUpdateGiftCard = async (
  id: string,
  payload: Partial<GiftCardPayload>,
): Promise<{ success: boolean; message: string; giftCard: GiftCardRecord }> => {
  const response = await axiosInstance.patch(`/gift-cards/${id}`, payload);
  return response.data;
};

export const handleDeleteGiftCard = async (
  id: string,
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/gift-cards/${id}`);
  return response.data;
};

export const handleLookupGiftCard = async (
  code: string,
  params?: { customerId?: string; customerPhone?: string },
): Promise<{
  success: boolean;
  redeemable: boolean;
  reason: string;
  giftCard: GiftCardRecord;
}> => {
  const response = await axiosInstance.get(
    `/gift-cards/code/${encodeURIComponent(code.trim())}`,
    { params },
  );
  return response.data;
};

export const handleRedeemGiftCard = async (payload: {
  code: string;
  amount: number;
  customerId?: string;
  customerPhone?: string;
  reference?: string;
  note?: string;
}): Promise<{
  success: boolean;
  message: string;
  redeemedAmount: number;
  giftCard: GiftCardRecord;
}> => {
  const response = await axiosInstance.post("/gift-cards/redeem", payload);
  return response.data;
};

export const handleRefundGiftCard = async (payload: {
  code: string;
  reference: string;
  note?: string;
}): Promise<{
  success: boolean;
  message: string;
  giftCard: GiftCardRecord;
}> => {
  const response = await axiosInstance.post("/gift-cards/refund", payload);
  return response.data;
};

export type PublicGiftCard = {
  name: string;
  /** Masked when the card is not usable. */
  code: string;
  initialAmount: number;
  currentBalance: number;
  expiryDate: string;
  status: GiftCardStatus;
  usable: boolean;
};

/** Public share page URL for a token, on whatever host the app is served from. */
export const buildGiftCardShareUrl = (token: string) =>
  `${window.location.origin}${import.meta.env.BASE_URL}g/${encodeURIComponent(token)}`;

export const handleShareGiftCard = async (
  id: string,
  options?: { regenerate?: boolean },
): Promise<{
  success: boolean;
  message: string;
  shareToken: string;
  sharedAt: string;
  giftCard: GiftCardRecord;
}> => {
  const response = await axiosInstance.post(`/gift-cards/${id}/share`, {
    regenerate: Boolean(options?.regenerate),
  });
  return response.data;
};

export const handleRevokeGiftCardShare = async (
  id: string,
): Promise<{ success: boolean; message: string; giftCard: GiftCardRecord }> => {
  const response = await axiosInstance.delete(`/gift-cards/${id}/share`);
  return response.data;
};

// Share-link recipients aren't logged in: skip the auth interceptors so an
// expired staff session in the same browser can't trigger a forced logout.
const publicAxios = axios.create({
  baseURL: axiosInstance.defaults.baseURL,
  headers: { "Content-Type": "application/json" },
});

export const handleGetPublicGiftCard = async (
  token: string,
  signal?: AbortSignal,
): Promise<{ success: boolean; giftCard: PublicGiftCard }> => {
  const response = await publicAxios.get(
    `/public/gift-cards/${encodeURIComponent(token)}`,
    { signal },
  );
  return response.data;
};

export type ExhibitionPassStatus = "Active" | "Expired" | "Cancelled";

export type ExhibitionPassRecord = {
  _id: string;
  passcode: string;
  event: string;
  /** Edition number. Passes created before numbering are exhibition 3. */
  exhibitionNumber?: number;
  fullName: string;
  phone: string;
  age: number;
  gender: string;
  interests?: string[];
  /** Single interest stored by passes issued before multi-select. */
  interest?: string;
  groupId: string;
  position: number;
  groupSize?: number;
  status: ExhibitionPassStatus;
  /** Set when the visitor is marked present at the gate; null means absent. */
  checkedInAt?: string | null;
  checkedInBy?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  } | null;
  createdAt: string;
  updatedAt: string;
};

export type ExhibitionPassPersonPayload = {
  fullName: string;
  phone: string;
  age: number;
  exhibtion:any;
  gender: string;
  interests: string[];
};

export type ExhibitorRecord = {
  _id: string;
  name: string;
  phone: string;
  alternativePhone: string;
  dateOfBirth: string;
  gender: string;
  city: string;
  prositeUrl: string;
  category: string;
  exhibitionNumber: number;
  applicationFee: number;
  paymentStatus: string;
  amountPaid: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  paidAt: string | null;
  status: string;
  approvalPaymentMode: string;
  approvalInvoiceNumber: string;
  approvalAmount: number;
  approvalMembership: boolean | null;
  approvalReceivedBy: string;
  approvalProofUrl: string;
  approvedAt: string | null;
  notes: string;
  source: string;
  createdAt: string;
  updatedAt: string;
};


export const handleGetExhibitors = async (
  signal?: AbortSignal,
): Promise<{ success: boolean; exhibitors: ExhibitorRecord[] }> => {
  const response = await axiosInstance.get("/api/exhibitor", { signal });
  return response.data;
};

export const handleUpdateExhibitor = async (
  id: string,
  payload: Partial<
    Pick<
      ExhibitorRecord,
      | "status"
      | "paymentStatus"
      | "notes"
      | "name"
      | "phone"
      | "alternativePhone"
      | "dateOfBirth"
      | "gender"
      | "city"
      | "category"
      | "prositeUrl"
    >
  > & { portfolioUrl?: string },
): Promise<{ success: boolean; data: ExhibitorRecord; whatsappDelivered?: boolean }> => {
  const response = await axiosInstance.patch(`/api/exhibitor/${id}`, payload);
  return response.data;
};

export const handleDeleteExhibitor = async (
  id: string,
): Promise<{ success: boolean; message: string }> => {
  const response = await axiosInstance.delete(`/api/exhibitor/${id}`);
  return response.data;
};
export const handleApproveExhibitor = async (
  id: string,
  payload: {
    paymentMode: string;
    invoiceNumber: string;
    amount: string;
    membership: "yes" | "no" | "";
    receivedBy: string;
    proof?: File | null;
  },
): Promise<{ success: boolean; data: ExhibitorRecord; whatsappDelivered?: boolean }> => {
  const body = new FormData();
  body.append("paymentMode", payload.paymentMode);
  body.append("invoiceNumber", payload.invoiceNumber);
  body.append("amount", payload.amount);
  body.append("membership", payload.membership);
  body.append("receivedBy", payload.receivedBy);
  if (payload.proof) body.append("proof", payload.proof);
  const response = await axiosInstance.post(`/api/exhibitor/${id}/approve`, body, {
    headers: { "Content-Type": undefined },
  });
  return response.data;
};

export const handleGetExhibitionPasses = async (
  signal?: AbortSignal,
): Promise<{ success: boolean; exhibitions: ExhibitionPassRecord[] }> => {
  const response = await axiosInstance.get("/api/exhibition", { signal });
  return response.data;
};

export const handleCreateExhibitionPasses = async (
  people: ExhibitionPassPersonPayload[],
): Promise<{
  success: boolean;
  message: string;
  data: { _id: string; code: string; fullName: string }[];
}> => {
  const response = await axiosInstance.post("/api/exhibition", { people });
  return response.data;
};

export const handleMarkExhibitionAttendance = async (
  id: string,
  present: boolean,
): Promise<{
  success: boolean;
  message: string;
  exhibition: ExhibitionPassRecord;
}> => {
  const response = await axiosInstance.patch(
    `/api/exhibition/${id}/attendance`,
    { present },
  );
  return response.data;
};
export type ExhibitionCheckInResult = "checked_in" | "already_present";

export const handleCheckInExhibitionPass = async (
  code: string,
): Promise<{
  success: boolean;
  result: ExhibitionCheckInResult;
  message: string;
  exhibition: ExhibitionPassRecord;
}> => {
  const response = await axiosInstance.post("/api/exhibition/check-in", {
    code,
  });
  return response.data;
};

export const handleValidateReferralDiscount = async (payload: {
  customerId?: string;
  customerPhone?: string;
  referralCode?: string;
  orderAmount: number;
  items?: Array<{
    name?: string;
    productName?: string;
    qty?: number;
    unitPrice?: number;
    price?: number;
    discount?: number;
    lineTotal?: number;
    category?: string;
  }>;
}) => {
  const response = await axiosInstance.post(
    "/affiliate/validate-referral-discount",
    payload,
  );
  return response.data;
};

export type ReturnSaleItemPayload = CreateInvoiceItemPayload;

export type CreateReturnSalePayload = {
  customerName: string;
  customerPhone: string;
  invoiceDate: string;
  dueDate: string;
  salesPersonName: string;
  notes: string;
  items: Array<
    ReturnSaleItemPayload & {
      lineIndex?: number | null;
      originalQty?: number;
      isGift?: boolean;
      refundAmount?: number;
      lineTotal?: number;
    }
  >;
  subTotal: number;
  discountTotal: number;
  grandTotal: number;
  status?: "draft" | "final" | "cancelled";
  originalInvoiceId?: string | null;
  originalInvoiceCode?: string;
  intent?: "return" | "cancel";
  refundMode?: string;
  refundBreakdown?: {
    cash: number;
    upi: number;
    card: number;
    wallet: number;
    paidAmount: number;
  };
  createdBy?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  };
};

export const handleGetReturnSales = async (
  search = "",
  limit = 100,
  signal?: AbortSignal,
  originalInvoiceId?: string,
  fromDate = "",
  toDate = "",
) => {
  const response = await axiosInstance.get("/returnsales", {
    params: {
      search: search.trim(),
      limit,
      ...(originalInvoiceId ? { originalInvoiceId } : {}),
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    },
    signal,
  });
  return response.data;
};

export const handleGetReturnSaleById = async (
  id: string,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get(`/returnsales/${id}`, { signal });
  return response.data;
};

export const handleCreateReturnSale = async (
  payload: CreateReturnSalePayload,
) => {
  const response = await axiosInstance.post("/returnsales", payload);
  return response.data;
};

export const handleUpdateReturnSale = async (
  id: string,
  payload: Partial<CreateReturnSalePayload>,
) => {
  const response = await axiosInstance.patch(`/returnsales/${id}`, payload);
  return response.data;
};

export const handleDeleteReturnSale = async (id: string) => {
  const response = await axiosInstance.delete(`/returnsales/${id}`);
  return response.data;
};

export type SubscriptionItemPayload = CreateInvoiceItemPayload;

export type CreateSubscriptionPayload = {
  customerName: string;
  customerPhone: string;
  invoiceDate: string;
  dueDate: string;
  membershipId?: string;
  membershipPlanId?: string;
  membershipType?: string;
  /** Membership plan priority at purchase / upgrade time */
  priority?: number;
  repeatType?: "weekly" | "monthly" | "yearly" | "lifetime";
  repeatEvery?: number | null;
  repeatUnit?: "month" | "year" | null;
  students?: Array<{
    studentName: string;
    schoolName?: string;
    dob?: string | null;
    classStd: string;
    relation: string;
    parentName: string;
    studentId?: string;
    studentIdUpload?: string;
  }>;
  salesPersonName: string;
  notes: string;
  items: SubscriptionItemPayload[];
  subTotal: number;
  discountTotal: number;
  grandTotal: number;
  status?: "draft" | "active" | "completed" | "cancelled";
  createdBy?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  };
  subscriptionCode?: string;
  mode?: string;
  paymentStatus?: "full" | "partial";
  paymentBreakdown?: {
    cash: number;
    upi: number;
    card: number;
    wallet?: number;
    paidAmount: number;
    dueAmount: number;
    changeAmount: number;
  };
  coupon?: {
    code: string;
    discountAmount?: number;
  } | null;
  referral?: {
    code: string;
    discountAmount?: number;
    inviterName?: string;
    label?: string;
  } | null;
};

export const handleGetSubscriptions = async (
  search = "",
  limit = 5000,
  signal?: AbortSignal,
  page = 1,
  fromDate?: string,
  toDate?: string,
  dateField?: "invoiceDate" | "createdAt",
) => {
  const response = await axiosInstance.get("/subscriptions", {
    params: {
      search: search.trim(),
      limit,
      page,
      ...(fromDate?.trim() ? { fromDate: fromDate.trim() } : {}),
      ...(toDate?.trim() ? { toDate: toDate.trim() } : {}),
      ...(dateField === "createdAt" ? { dateField: "createdAt" } : {}),
    },
    signal,
  });
  return response.data;
};

/** Fetch every matching subscription by paging until exhausted */
export const handleGetAllSubscriptions = async (
  search = "",
  signal?: AbortSignal,
  pageSize = 2000,
  fromDate?: string,
  toDate?: string,
  dateField?: "invoiceDate" | "createdAt",
) => {
  const size = Math.min(Math.max(Number(pageSize) || 2000, 1), 10000);
  const all: any[] = [];
  let page = 1;
  let total = Infinity;

  while (all.length < total) {
    const data = await handleGetSubscriptions(
      search,
      size,
      signal,
      page,
      fromDate,
      toDate,
      dateField,
    );
    const batch = Array.isArray(data?.subscriptions) ? data.subscriptions : [];
    total = Number.isFinite(Number(data?.total))
      ? Number(data.total)
      : batch.length;
    all.push(...batch);
    if (!batch.length || batch.length < size || data?.hasMore === false) break;
    page += 1;
    if (page > 100) break; // safety
  }

  return {
    success: true,
    subscriptions: all,
    total: Number.isFinite(total) ? total : all.length,
  };
};

export const handleGetSubscriptionById = async (
  id: string,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get(`/subscriptions/${id}`, { signal });
  return response.data;
};

export const handleCreateSubscription = async (
  payload: CreateSubscriptionPayload,
) => {
  const response = await axiosInstance.post("/subscriptions", payload);
  return response.data;
};

export const handleUpdateSubscription = async (
  id: string,
  payload: Partial<CreateSubscriptionPayload>,
) => {
  const response = await axiosInstance.patch(`/subscriptions/${id}`, payload);
  return response.data;
};

export const handleDeleteSubscription = async (id: string) => {
  const response = await axiosInstance.delete(`/subscriptions/${id}`);
  return response.data;
};

export const handleSendMembershipRenewalWhatsApp = async (
  subscriptionId: string,
) => {
  const response = await axiosInstance.post(
    `/subscriptions/${subscriptionId}/whatsapp-renewal`,
  );
  return response.data as {
    success: boolean;
    message?: string;
    reminder?: {
      subscriptionId: string;
      phone: string;
      templateName: string;
      messageId?: string | null;
      stub?: boolean;
      bodyParams?: string[];
      lastRenewalReminderAt?: string;
      lastRenewalReminderStatus?: string;
    };
  };
};

export type CustomerPayload = {
  _id?: string;
  name: string;
  mobile: string;
  membershipType?: string | null;
  membershipPlanId?: string | null;
  membershipExpired?: boolean;
  membershipEndDate?: string | null;
  /** Priority of customer's current membership plan */
  priority?: number | null;
  email?: string;
  gstin?: string;
  companyName?: string;
  address?: string;
  pincode?: string;
  city?: string;
  state?: string;
  country?: string;
  adharNumber?: string;
  dob?: string;
  gender?: string;
  whatsappNumber?: string;
  AlternateMobile?: string;
  IFSCcode?: string;
  bankName?: string;
  branchName?: string;
  accountNumber?: string;
  panNumber?: string;
  accountHolderName?: string;
  UPIID?: string;
  profileImage?: string;
  businessPhoneNumber?: string;
  brandName?: string;
  website?: string;
  businessEmail?: string;
  msme?: string;
  udyamNumber?: string;
  cinNumber?: string;
  pointsOfContact?: VendorPointOfContact[];
  documents?: VendorDocument[];
  createdBy?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  };
};

export function customerPayloadToFormData(
  payload: Partial<CustomerPayload>,
  profileImageFile?: File | null,
) {
  const fd = new FormData();

  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) continue;
    if (key === "createdBy") continue;
    if (key === "profileImage") continue;

    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      fd.append(key, String(value));
      continue;
    }
  }

  // Ensure membershipPlanId is appended if present
  if (payload.membershipPlanId) {
    fd.append("membershipPlanId", payload.membershipPlanId);
  }

  if (profileImageFile) {
    fd.append("profileImage", profileImageFile);
  }

  return fd;
}

export const handleGetCustomers = async (
  search = "",
  signal?: AbortSignal,
  limit = 50,
  page = 1,
  fromDate = "",
  toDate = "",
  visitedToday = false,
  membership = "",
) => {
  try {
    const response = await axiosInstance.get("/customer", {
      params: {
        search: search.trim(),
        limit,
        page,
        ...(fromDate ? { fromDate } : {}),
        ...(toDate ? { toDate } : {}),
        ...(visitedToday ? { visitedToday: true } : {}),
        ...(membership ? { membership } : {}),
      },
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching customers:", error);
    throw error;
  }
};

/** Fetch one CRM customer by id (exact record; not a name search). */
export const handleGetCustomerById = async (
  id: string,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get(`/customer/${id}`, { signal });
  return response.data as {
    success: boolean;
    message?: string;
    customer?: {
      _id: string;
      name: string;
      mobile: string;
      companyName?: string;
      membershipType?: string;
      membershipPlanId?: string;
    };
  };
};

export type Customer360SaleItem = {
  name: string;
  qty: number;
  unitPrice: number;
  discount: number;
  lineTotal: number;
};

export type Customer360Purchase = {
  id: string;
  code: string;
  invoiceDate?: string | null;
  createdAt?: string | null;
  amount: number;
  subTotal: number;
  paidAmount: number;
  dueAmount: number;
  discountTotal: number;
  membershipDiscount: number;
  couponDiscount: number;
  referralDiscount: number;
  manualDiscount: number;
  membershipType: string;
  status: string;
  paymentStatus: string;
  mode: string;
  items: Customer360SaleItem[];
  payment: {
    cash: number;
    upi: number;
    card: number;
    wallet: number;
    paidAmount: number;
    dueAmount: number;
    changeAmount: number;
  };
  paymentHistory: {
    date?: string | null;
    amount: number;
    mode: string;
    receivedBy: string;
  }[];
};

export type Customer360Booking = {
  id: string;
  kind: "full" | "space";
  code: string;
  title: string;
  bookingDate?: string | null;
  startTime: string;
  endTime: string;
  createdAt?: string | null;
  amount: number;
  paidAmount: number;
  dueAmount: number;
  status: string;
};

export type Customer360Membership = {
  id: string;
  code: string;
  plan: string;
  status: string;
  startDate?: string | null;
  endDate?: string | null;
  invoiceDate?: string | null;
  createdAt?: string | null;
  amount: number;
  paymentStatus: string;
  months?: number | null;
  term?: string;
  current?: boolean;
};

export type Customer360WalletTx = {
  id: string;
  type: string;
  amount: number;
  walletType: string;
  reason: string;
  note: string;
  balanceAfter: number;
  createdAt?: string | null;
  by: string;
};

export type Customer360TimelineItem = {
  id: string;
  type: string;
  title: string;
  detail: string;
  amount: number;
  products?: string[];
  discount?: number;
  credit?: number;
  debit?: number;
  months?: number | null;
  paymentMode?: string;
  paidAmount?: number;
  dueAmount?: number;
  at?: string | null;
  createdAt?: string | null;
};

export type Customer360Response = {
  success: boolean;
  customer: {
    _id: string;
    name?: string;
    mobile?: string;
    email?: string;
    whatsappNumber?: string;
    companyName?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    membershipType?: string;
    walletAmount?: number;
    closingBalance?: number;
    referralCode?: string;
    createdAt?: string;
    profileImage?: string;
  };
  summary: {
    purchaseTotal: number;
    purchaseCount: number;
    purchaseDue: number;
    bookingTotal: number;
    bookingCount: number;
    membershipCount: number;
    currentMembership?: Customer360Membership | null;
    walletBalance: number;
    walletCredits: number;
    walletDebits: number;
  };
  purchases: Customer360Purchase[];
  bookings: Customer360Booking[];
  memberships: Customer360Membership[];
  walletTransactions: Customer360WalletTx[];
  timeline: Customer360TimelineItem[];
  program?: {
    csp?: Customer360CspProgram | null;
    hap?: { enrolled?: boolean };
  };
};

export type Customer360CspProgram = {
  enrolled: boolean;
  applicationStatus: string;
  rejectionReason: string;
  brandName: string;
  prositeUrl: string;
  status: string;
  joinDate: string | null;
  performance: {
    productsSold: number;
    totalEarnings: number;
    salesAmount: number;
    pendingPayout: number;
    completedPayout: number;
    availableBalance: number;
  };
  products: Array<{
    id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    sold: number;
    sales: number;
    createdAt?: string | null;
  }>;
  sales: Array<{
    id: string;
    title: string;
    amount: number;
    at: string | null;
    detail: string;
  }>;
  payouts: Array<{
    id: string;
    amount: number;
    status: string;
    method: string;
    at: string | null;
  }>;
  timeline: Array<{
    id?: string;
    kind: string;
    title: string;
    amount: number;
    at: string | null;
    detail: string;
    status?: string;
  }>;
};

export const handleGetCustomer360 = async (
  id: string,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get(`/customer/${id}/360`, { signal });
  return response.data as Customer360Response;
};

/** Fetch every matching customer by paging until exhausted */
export const handleGetAllCustomers = async (
  search = "",
  signal?: AbortSignal,
  pageSize = 2000,
) => {
  const size = Math.min(Math.max(Number(pageSize) || 2000, 1), 10000);
  const all: any[] = [];
  let page = 1;
  let total = Infinity;

  while (all.length < total) {
    const data = await handleGetCustomers(search, signal, size, page);
    const batch = Array.isArray(data?.customers) ? data.customers : [];
    total = Number.isFinite(Number(data?.total))
      ? Number(data.total)
      : batch.length;
    all.push(...batch);
    if (!batch.length || batch.length < size || data?.hasMore === false) break;
    page += 1;
    if (page > 100) break; // safety
  }

  return {
    success: true,
    customers: all,
    total: all.length,
  };
};

export const handleCreateCustomer = async (
  payload: CustomerPayload | FormData,
) => {
  try {
    const response = await axiosInstance.post(
      "/customer",
      payload,
      payload instanceof FormData
        ? {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        : undefined,
    );
    return response.data;
  } catch (error) {
    console.log("Error creating customer:", error);
    throw error;
  }
};

/** Check if a customer mobile already exists (CRM) */
export const handleCheckCustomerPhone = async (
  mobile: string,
  opts?: { excludeId?: string; signal?: AbortSignal },
) => {
  const response = await axiosInstance.get("/customer/check-phone", {
    params: {
      mobile: String(mobile || "").trim(),
      excludeId: opts?.excludeId,
    },
    signal: opts?.signal,
  });
  return response.data as {
    success: boolean;
    exists: boolean;
    available: boolean;
    message?: string;
    customer?: { id?: string; name?: string; mobile?: string };
  };
};

/** Check if a staff/user phone already exists (auth) */
export const handleCheckPhone = async (phoneNumber: string) => {
  const response = await axiosInstance.post("/auth/checkPhone", {
    phoneNumber: String(phoneNumber || "").trim(),
  });
  return response.data as {
    success: boolean;
    exists: boolean;
    available: boolean;
    message?: string;
  };
};

export type CustomerImportRow = {
  name: string;
  email?: string;
  mobile: string;
  walletAmount?: number;
  balance?: number;
  closingBalance?: number;
  gender?: string;
};

export const handleImportCustomers = async (customers: CustomerImportRow[]) => {
  const response = await axiosInstance.post("/customer/import", { customers });
  return response.data;
};

export const handleUpdateCustomer = async (
  id: string,
  payload: Partial<CustomerPayload> | FormData,
) => {
  try {
    const response = await axiosInstance.patch(
      `/customer/${id}`,
      payload,
      payload instanceof FormData
        ? {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        : undefined,
    );
    return response.data;
  } catch (error) {
    console.log("Error updating customer:", error);
    throw error;
  }
};

export const handleDeleteCustomer = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/customer/${id}`);
    return response.data;
  } catch (error) {
    console.log("Error deleting customer:", error);
    throw error;
  }
};

export type WalletTransactionPayload = {
  type?: "credit" | "debit" | string;
  amount: number;
  note?: string;
  /** Which wallet type to credit: withdrawable | nonWithdrawable */
  walletType?:
    | "withdrawable"
    | "nonWithdrawable"
    | "general"
    | "cashback"
    | "affiliate"
    | string;
  minimumBalance?: number;
  referenceType?: string;
  referenceId?: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  createdBy?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  };
};

export type WalletRecord = {
  _id?: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  walletAmount?: number;
  balance?: number;
  currentBalance?: number;
  availableBalance?: number;
  updatedAt?: string;
  createdAt?: string;
  transactions?: Array<Record<string, unknown>>;
};

export const handleGetWallets = async (
  params?: { search?: string; limit?: number },
  signal?: AbortSignal,
) => {
  try {
    const response = await axiosInstance.get("/wallet", {
      params: {
        search: params?.search?.trim() ?? "",
        limit: params?.limit,
      },
      signal,
    });
    console.log("Wallets:", response.data);
    return response.data;
  } catch (error) {
    console.log("Error fetching wallets:", error);
    throw error;
  }
};

export const handleGetWalletById = async (id: string, signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get(`/wallet/${id}`, { signal });
    return response.data;
  } catch (error) {
    console.log("Error fetching wallet by id:", error);
    throw error;
  }
};

export const handleCreateWallet = async (payload: WalletTransactionPayload) => {
  try {
    const response = await axiosInstance.post("/wallet", payload);
    return response.data;
  } catch (error) {
    console.log("Error creating wallet:", error);
    throw error;
  }
};

export const handleUpdateWallet = async (
  id: string,
  payload: Partial<WalletTransactionPayload>,
) => {
  try {
    const response = await axiosInstance.patch(`/wallet/${id}`, payload);
    return response.data;
  } catch (error) {
    console.log("Error updating wallet:", error);
    throw error;
  }
};

export const handleBulkWalletUpdate = async (
  payload: Pick<
    WalletTransactionPayload,
    "type" | "amount" | "note" | "minimumBalance" | "createdBy"
  >,
) => {
  try {
    const response = await axiosInstance.patch("/wallet/bulk", payload);
    return response.data;
  } catch (error) {
    console.log("Error updating wallets in bulk:", error);
    throw error;
  }
};

export const handleGetWalletInstructions = async (signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get("/wallet/instructions", {
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching wallet instructions:", error);
    throw error;
  }
};

export const handleDeleteWallet = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/wallet/${id}`);
    return response.data;
  } catch (error) {
    console.log("Error deleting wallet:", error);
    throw error;
  }
};

export type MembershipPlanPayload = {
  _id?: string;
  planId: string;
  displayName: string;
  priority?: number;
  planType?: string;
  description?: string;
  pricing?: {
    period?: string;
    /** Original list / MRP before plan discount */
    grossAmount?: number;
    /** Selling price after discount (what customer pays) */
    amount?: number;
    taxPercent?: number;
    discountType?: string;
    discountPercent?: number;
  };
  usageLimits?: Record<
    string,
    {
      discount?: number;
      cashback?: number;
    }
  >;
  insightsLevel?: string;
  status?: "Active" | "Inactive";
  internalNotes?: string;
  customerDisplay?: {
    showInApp?: boolean;
    badgeLabel?: string;
    themeKey?:
      | "blue"
      | "purple"
      | "green"
      | "orange"
      | "yellow"
      | "violet"
      | "emerald"
      | "teal"
      | "indigo"
      | "rose";
    iconKey?: "user" | "star" | "graduation" | "crown";
    cashbackPercent?: number;
    /** Products usage cashback % mirrored for billing fallbacks */
    storeCashbackPercent?: number;
    storeDiscountPercent?: number;
    spaceDiscountPercent?: number;
    foodDiscountPercent?: number;
    serviceDiscountPercent?: number;
    features?: Array<{ label: string; was?: number }>;
  };
  /** Fixed ₹ credited to wallet when this membership is purchased */
  walletCashback?: {
    amount?: number;
  };
  createdBy?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  };
};

const inFlightMembershipRequests = new Map<string, Promise<any>>();
const membershipCache = new Map<string, { data: any; expiry: number }>();
const MEMBERSHIP_CACHE_TTL_MS = 60_000;

export const clearMembershipCache = () => {
  membershipCache.clear();
};

export const handleGetMemberships = async (
  params?: { search?: string; planType?: string; status?: string },
  signal?: AbortSignal,
) => {
  const search = params?.search?.trim() ?? "";
  const planType = params?.planType ?? "All";
  const status = params?.status ?? "All";
  const cacheKey = `${search}::${planType}::${status}`;

  const cached = membershipCache.get(cacheKey);
  if (cached && Date.now() < cached.expiry) {
    return cached.data;
  }

  if (inFlightMembershipRequests.has(cacheKey)) {
    return inFlightMembershipRequests.get(cacheKey)!;
  }

  const reqPromise = (async () => {
    try {
      const response = await axiosInstance.get("/membership", {
        params: { search, planType, status },
        signal,
      });
      const data = response.data;
      membershipCache.set(cacheKey, { data, expiry: Date.now() + MEMBERSHIP_CACHE_TTL_MS });
      return data;
    } finally {
      inFlightMembershipRequests.delete(cacheKey);
    }
  })();

  inFlightMembershipRequests.set(cacheKey, reqPromise);
  return reqPromise;
};

export const handleCreateMembership = async (
  payload: MembershipPlanPayload,
) => {
  const response = await axiosInstance.post("/membership", payload);
  return response.data;
};

export const handleUpdateMembership = async (
  id: string,
  payload: Partial<MembershipPlanPayload>,
) => {
  const response = await axiosInstance.patch(`/membership/${id}`, payload);
  return response.data;
};

export const handleDeleteMembership = async (id: string) => {
  const response = await axiosInstance.delete(`/membership/${id}`);
  return response.data;
};

// ── Razorpay membership purchase ─────────────────────────────────────────────

export type RazorpayOrderResponse = {
  success: boolean;
  orderId: string;
  amount: number; // paise
  amountInRupees: number;
  currency: string;
  keyId: string;
  planId: string;
  plan: {
    _id: string;
    planId: string;
    displayName: string;
    pricing: { period?: string; amount?: number; grossAmount?: number };
  };
  customer: { name?: string; mobile?: string; email?: string };
  message?: string;
};

export const handleCreateMembershipRazorpayOrder = async (
  customerId: string,
  planId: string,
): Promise<RazorpayOrderResponse> => {
  const response = await axiosInstance.post(
    `/customer/${customerId}/membership/razorpay-order`,
    { planId },
  );
  return response.data as RazorpayOrderResponse;
};

export const handleVerifyMembershipRazorpayPayment = async (
  customerId: string,
  payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    planId: string;
    startDate?: string;
    endDate?: string;
    notes?: string;
  },
) => {
  const response = await axiosInstance.post(
    `/customer/${customerId}/membership/razorpay-verify`,
    payload,
  );
  return response.data as {
    success: boolean;
    message?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    subscription?: unknown;
  };
};

export type SpaceHighlightItem = {
  id?: string;
  type: "photo" | "video";
  url: string;
  title?: string;
  category?: string;
  duration?: string;
  order?: number;
  file?: File;
};

export type SpacePayload = {
  _id?: string;
  name: string;
  spaceCode?: string;
  category?: string;
  /** Space Type: Exclusive or Coworking */
  spaceType?: "Exclusive" | "Coworking" | string;
  /** Weekday | Weekend — one pricing row per name + day */
  day?: "Weekday" | "Weekend" | string;
  price?: number;
  capacity?: number;
  status?: "Available" | "Booked" | "Maintenance";
  description?: string;
  imageUrl?: string | null;
  images?: string[];
  videoUrl?: string | null;
  videos?: string[];
  highlights?: SpaceHighlightItem[];
  highlightImages?: string[];
  highlightVideos?: string[];
  createdAt?: string;
  updatedAt?: string;
  /** Legacy expanded list markers (from old dual-price docs) */
  _legacyExpanded?: boolean;
  _legacySourceId?: string;
};

export const handleGetSpaces = async (
  params?: {
    search?: string;
    category?: string;
    status?: string;
    day?: string;
    spaceType?: string;
  },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/space", {
    params: {
      search: params?.search?.trim() ?? "",
      category: params?.category ?? "All",
      status: params?.status ?? "All",
      ...(params?.day ? { day: params.day } : {}),
      ...(params?.spaceType && params.spaceType !== "All"
        ? { spaceType: params.spaceType }
        : {}),
    },
    signal,
  });
  return response.data;
};

const MAX_SPACE_VIDEO_BYTES = 100 * 1024 * 1024;

export const uploadSpaceVideos = async (files: File[]) => {
  if (!files.length) return [] as string[];
  const tooLarge = files.find((file) => file.size > MAX_SPACE_VIDEO_BYTES);
  if (tooLarge) {
    throw new Error(`${tooLarge.name} is larger than 100 MB.`);
  }
  let signed;
  try {
    signed = await axiosInstance.post("/space/video-signature");
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } }; message?: string };
    throw new Error(
      err.response?.data?.message || err.message || "Could not prepare the video upload.",
    );
  }
  const upload = signed.data?.upload as
    | {
        cloudName?: string;
        apiKey?: string;
        timestamp?: number;
        signature?: string;
        folder?: string;
      }
    | undefined;
  if (!upload?.cloudName || !upload.apiKey || !upload.signature || !upload.folder) {
    throw new Error(signed.data?.message || "Could not prepare the video upload.");
  }
  const urls = await Promise.all(
    files.map(async (file) => {
      const body = new FormData();
      body.append("file", file);
      body.append("api_key", upload.apiKey!);
      body.append("timestamp", String(upload.timestamp));
      body.append("signature", upload.signature!);
      body.append("folder", upload.folder!);
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${upload.cloudName}/video/upload`,
        { method: "POST", body },
      );
      const data = (await response.json().catch(() => null)) as {
        secure_url?: string;
        error?: { message?: string };
      } | null;
      if (!response.ok || !data?.secure_url) {
        throw new Error(data?.error?.message || `Could not upload ${file.name}.`);
      }
      return data.secure_url;
    }),
  );
  return urls;
};

export const handleGetSpaceById = async (id: string, signal?: AbortSignal) => {
  const response = await axiosInstance.get(`/space/${id}`, { signal });
  return response.data;
};

export type SpaceMediaUpload = {
  imageFiles?: File[];
  existingImages?: string[];
  videoFiles?: File[];
  existingVideos?: string[];
  videoFile?: File | null;
  removeVideo?: boolean;
  highlightImageFiles?: File[];
  existingHighlightImages?: string[];
  highlightVideoFiles?: File[];
  existingHighlightVideos?: string[];
};

export const spacePayloadToFormData = (
  payload: SpacePayload | Partial<SpacePayload> | Record<string, any>,
  media?: SpaceMediaUpload | File | null,
) => {
  const fd = new FormData();
  if (payload.name !== undefined) fd.append("name", String(payload.name));
  if (payload.spaceCode !== undefined)
    fd.append("spaceCode", String(payload.spaceCode));
  if (payload.category !== undefined)
    fd.append("category", String(payload.category));
  if (payload.spaceType !== undefined)
    fd.append("spaceType", String(payload.spaceType));
  if (payload.day !== undefined) fd.append("day", String(payload.day));
  if (payload.price !== undefined) fd.append("price", String(payload.price));
  if (payload.capacity !== undefined)
    fd.append("capacity", String(payload.capacity));
  if (payload.status !== undefined) fd.append("status", String(payload.status));
  if (payload.description !== undefined) {
    fd.append("description", String(payload.description));
  }
  if ((payload as any).createBothDays !== undefined) {
    fd.append("createBothDays", String((payload as any).createBothDays));
  }
  if ((payload as any).weekdayPrice !== undefined) {
    fd.append("weekdayPrice", String((payload as any).weekdayPrice));
  }
  if ((payload as any).weekdayStatus !== undefined) {
    fd.append("weekdayStatus", String((payload as any).weekdayStatus));
  }
  if ((payload as any).weekendPrice !== undefined) {
    fd.append("weekendPrice", String((payload as any).weekendPrice));
  }
  if ((payload as any).weekendStatus !== undefined) {
    fd.append("weekendStatus", String((payload as any).weekendStatus));
  }
  const imageFiles =
    media instanceof File ? [media] : media?.imageFiles || [];
  for (const file of imageFiles) fd.append("images", file);
  const videoFiles =
    media && !(media instanceof File)
      ? media.videoFiles?.length
        ? media.videoFiles
        : media.videoFile
          ? [media.videoFile]
          : []
      : [];
  for (const file of videoFiles) fd.append("video", file);
  if (media && !(media instanceof File) && media.existingImages) {
    fd.append("existingImages", media.existingImages.join(","));
  }
  if (media && !(media instanceof File) && media.existingVideos) {
    fd.append("existingVideos", media.existingVideos.join(","));
  }
  if (media && !(media instanceof File) && media.removeVideo) {
    fd.append("removeVideo", "true");
  }

  // Highlight images & videos
  const highlightImageFiles =
    media && !(media instanceof File) ? media.highlightImageFiles || [] : [];
  for (const file of highlightImageFiles) fd.append("highlightImages", file);

  const highlightVideoFiles =
    media && !(media instanceof File) ? media.highlightVideoFiles || [] : [];
  for (const file of highlightVideoFiles) fd.append("highlightVideos", file);

  if (media && !(media instanceof File) && media.existingHighlightImages?.length) {
    fd.append("existingHighlightImages", media.existingHighlightImages.join(","));
  }
  if (media && !(media instanceof File) && media.existingHighlightVideos?.length) {
    fd.append("existingHighlightVideos", media.existingHighlightVideos.join(","));
  }
  if ((payload as any).highlights) {
    fd.append("highlights", JSON.stringify((payload as any).highlights));
  }
  return fd;
};

export const handleCreateSpace = async (payload: SpacePayload | FormData) => {
  const response = await axiosInstance.post(
    "/space",
    payload,
    payload instanceof FormData
      ? { headers: { "Content-Type": "multipart/form-data" } }
      : undefined,
  );
  return response.data;
};

export const handleUpdateSpace = async (
  id: string,
  payload: Partial<SpacePayload> | FormData,
) => {
  const response = await axiosInstance.put(
    `/space/${id}`,
    payload,
    payload instanceof FormData
      ? { headers: { "Content-Type": "multipart/form-data" } }
      : undefined,
  );
  return response.data;
};

export const handleDeleteSpace = async (id: string) => {
  const response = await axiosInstance.delete(`/space/${id}`);
  return response.data;
};

// ── Space Bookings ───────────────────────────────────────────────────────────

export type SpaceBookingStatus =
  | "Upcoming"
  | "Ongoing"
  | "Expired"
  | "Cancelled"
  | "Draft";

export type SpaceBookingPayload = {
  _id?: string;
  id?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  spaceId: string;
  spaceName?: string;
  spaceCode?: string;
  spaceType?: "Exclusive" | "Coworking" | string;
  spaceCategory?: string;
  spaceDay?: string;
  unitPrice?: number;
  durationHours?: number;
  lineTotal?: number;
  spaceQty?: number;
  dateMode?: "single" | "multiple";
  multiDateSlots?: Array<{
    id: string;
    date: string;
    duration: number;
    timeSlot: string;
    startTime: string;
    endTime: string;
  }>;
  durationCount?: number;
  durationUnit?: string;
  packageMultiplier?: number;
  coworkingStartDate?: string;
  coworkingEndDate?: string;
  subTotal?: number;
  discountAmount?: number;
  cashbackAmount?: number;
  offerDiscount?: number;
  selectedServices?: Array<{
    label: string;
    price: number;
    qty: number;
  }>;
  summarySnapshot?: any;
  space?: {
    _id: string;
    name: string;
    spaceCode?: string;
    spaceType?: "Exclusive" | "Coworking" | string;
    category?: string;
    day?: string;
    price?: number;
    capacity?: number;
    status?: string;
    imageUrl?: string | null;
  } | null;
  bookingDate: string;
  startTime: string;
  endTime: string;
  bookingTime?: string;
  status?: SpaceBookingStatus;
  notes?: string;
  invoiceId?: string | null;
  invoiceCode?: string;
  grandTotal?: number;
  paidAmount?: number;
  dueAmount?: number;
  paymentStatus?: "full" | "partial" | "";
  paymentMode?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  couponCode?: string;
  originalAmount?: number;
  payments?: Array<{
    kind: "payment" | "refund";
    amount: number;
    mode?: string;
    walletType?: string;
    note?: string;
    createdAt?: string;
  }>;
  reschedules?: Array<{
    previousDate?: string;
    newDate?: string;
    previousStart?: string;
    previousEnd?: string;
    newStart?: string;
    newEnd?: string;
    previousDay?: string;
    newDay?: string;
    previousAmount?: number;
    newAmount?: number;
    difference?: number;
    refundMode?: string;
    createdAt?: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
};

export type AllBookingLine = {
  refId?: string;
  label: string;
  price: number;
  qty: number;
  unit?: string;
  category?: string;
};

export type AllBookingRow = {
  id: string;
  sourceId: string;
  bookingCode: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customer?: {
    id?: string;
    name?: string;
    phone?: string;
    email?: string;
    membershipType?: string;
  } | null;
  spaceId?: string;
  spaceDetails?: string;
  spaceName?: string;
  spaceType?: string;
  spaceDay?: string;
  unitPrice?: number;
  spaceQty?: number;
  durationHours?: number;
  bookingDate?: string | null;
  startTime?: string;
  endTime?: string;
  timeLabel?: string;
  services?: AllBookingLine[];
  foods?: AllBookingLine[];
  serviceDetails?: string;
  foodDetails?: string;
  membershipType?: string;
  membershipDiscount?: number;
  cashbackTotal?: number;
  subTotal?: number;
  grandTotal?: number;
  paidAmount?: number;
  dueAmount?: number;
  status?: string;
  notes?: string;
  paymentStatus?: string;
  createdAt?: string | null;
};

export type AllBookingWritePayload = {
  customerName: string;
  customerPhone: string;
  customerId?: string | null;
  spaceId?: string | null;
  bookingDate?: string;
  startTime?: string;
  endTime?: string;
  spaceQty?: number;
  services?: Array<{ refId?: string; label?: string; qty: number }>;
  foods?: Array<{ foodId?: string; refId?: string; qty: number }>;
  status?: string;
  notes?: string;
  paymentStatus?: "full" | "partial" | "due" | string;
  paidAmount?: number;
  dueAmount?: number;
};

export const handleGetAllBookings = async (
  params?: {
    search?: string;
    includes?: "All" | "Space" | "Services" | "Food";
    status?: string;
    fromDate?: string;
    toDate?: string;
    page?: number;
    limit?: number;
  },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/all-booking", {
    params: {
      search: params?.search?.trim() ?? "",
      includes: params?.includes ?? "All",
      status: params?.status ?? "All",
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      ...(params?.fromDate ? { fromDate: params.fromDate } : {}),
      ...(params?.toDate ? { toDate: params.toDate } : {}),
    },
    signal,
  });
  return response.data as {
    success: boolean;
    message?: string;
    bookings?: AllBookingRow[];
    summary?: {
      total: number;
      ongoing: number;
      upcoming: number;
      draft: number;
      expired: number;
      cancelled: number;
      paid?: number;
      pending?: number;
    };
    pagination?: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
};

export const handleCreateAllBooking = async (
  payload: AllBookingWritePayload,
) => {
  try {
    const response = await axiosInstance.post("/all-booking", payload);

    return response.data as {
      success: boolean;
      message?: string;
      booking?: AllBookingRow;
    };
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      "Failed to create booking. Please try again.";

    throw new Error(message);
  }
};

export const handleUpdateAllBooking = async (
  id: string,
  payload: AllBookingWritePayload,
) => {
  const response = await axiosInstance.patch(`/all-booking/${id}`, payload);
  return response.data as {
    success: boolean;
    message?: string;
    booking?: AllBookingRow;
  };
};

export const handleReceiveAllBookingPayment = async (
  id: string,
  payload: { amount: number; mode: string; walletAmount?: number },
) => {
  const response = await axiosInstance.post(`/all-booking/${id}/payments`, payload);
  return response.data as {
    success: boolean;
    message?: string;
    booking?: AllBookingRow;
  };
};

export const handleDeleteAllBooking = async (id: string) => {
  const response = await axiosInstance.delete(`/all-booking/${id}`);
  return response.data as { success: boolean; message?: string };
};

export type BookingPaymentSettings = {
  enablePartialPayment: boolean;
  minimumPaymentType: "percentage" | "fixed";
  minimumPaymentValue: number;
  paymentInstructions: string;
  refundPercent: number;
};

export type BookingOverviewRow = {
  id: string;
  source: "space" | "full";
  bookingCode: string;
  spaceName: string;
  customerName: string;
  customerPhone: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  duration: string;
  durationHours?: number;
  spaceType?: string;
  category?: "Paid" | "Free";
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: string;
  bookingStatus: string;
  canCancel: boolean;
  canRefund: boolean;
  cancellation?: {
    reason?: string;
    cancelledAt?: string | null;
    cancelledBy?: { m_staff_name?: string | null };
  } | null;
  cancellationHistory?: Array<{
    reason?: string;
    cancelledAt?: string | null;
    cancelledBy?: { m_staff_name?: string | null };
  }>;
  refund?: {
    amount: number;
    refundableAmount: number;
    status: string;
    refundedAt?: string | null;
    paymentReference?: string;
    method?: string;
    history?: Array<{
      status?: string;
      amount?: number;
      at?: string | null;
      note?: string;
      paymentReference?: string;
      method?: string;
      by?: { m_staff_name?: string | null };
    }>;
  };
};

export type SpaceUtilization = {
  from: string;
  to: string;
  dayHours: number;
  days: number;
  spaceCount: number;
  availableHours: number;
  bookedHours: number;
  utilizedHours: number;
  utilization: number;
  paidHours: number;
  paidBookings: number;
  freeHours: number;
  freeBookings: number;
  daysSeries: Array<{
    date: string;
    paidHours: number;
    freeHours: number;
    availableHours: number;
    bookings: number;
  }>;
  spaceTypes: Array<{
    spaceType: string;
    bookings: number;
    hours: number;
    paidHours: number;
    freeHours: number;
    share: number;
    spaces?: string[];
  }>;
  rows: Array<{
    id: string;
    bookingCode: string;
    customerName: string;
    spaceName: string;
    spaceType: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    durationHours: number;
    category: "Paid" | "Free";
    paymentStatus: string;
    grandTotal: number;
  }>;
};

export const handleGetBookingPaymentSettings = async () => {
  const response = await axiosInstance.get(
    "/booking-overview/payment-settings",
  );
  return response.data.settings as BookingPaymentSettings;
};

export const handleUpdateBookingPaymentSettings = async (
  payload: BookingPaymentSettings,
) => {
  const response = await axiosInstance.put(
    "/booking-overview/payment-settings",
    payload,
  );
  return response.data.settings as BookingPaymentSettings;
};

export const handleGetBookingOverview = async (params?: {
  search?: string;
  bookingStatus?: string;
  paymentStatus?: string;
  source?: string;
  from?: string;
  to?: string;
  spaceName?: string;
  customerName?: string;
  sort?: string;
  order?: "asc" | "desc";
  page?: number;
  limit?: number;
}) => {
  const response = await axiosInstance.get("/booking-overview", { params });
  return response.data as {
    success: boolean;
    kpis: {
      totalBookings: number;
      confirmedBookings: number;
      pendingBookings: number;
      cancelledBookings: number;
      totalRevenue: number;
      pendingAmount?: number;
      pendingRefundCount: number;
      pendingRefundAmount: number;
    };
    bookings: BookingOverviewRow[];
    utilization?: SpaceUtilization;
    pagination: { page: number; limit: number; total: number; pages: number };
  };
};

export const handleCancelOverviewBooking = async (
  source: "space" | "full",
  id: string,
  reason: string,
) => {
  const response = await axiosInstance.post(
    `/booking-overview/${source}/${id}/cancel`,
    {
      reason,
    },
  );
  return response.data as {
    success: boolean;
    booking: BookingOverviewRow;
    message?: string;
  };
};

export const handleUpdateOverviewRefund = async (
  source: "space" | "full",
  id: string,
  payload: {
    status: string;
    amount: number;
    method: string;
    paymentReference: string;
    note: string;
  },
) => {
  const response = await axiosInstance.post(
    `/booking-overview/${source}/${id}/refund`,
    payload,
  );
  return response.data as {
    success: boolean;
    booking: BookingOverviewRow;
    message?: string;
  };
};

export const handleGetSpaceBookings = async (
  params?: {
    search?: string;
    status?: string;
    spaceId?: string;
    fromDate?: string;
    toDate?: string;
  },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/space-bookings", {
    params: {
      search: params?.search?.trim() ?? "",
      status: params?.status ?? "All",
      ...(params?.spaceId ? { spaceId: params.spaceId } : {}),
      ...(params?.fromDate ? { fromDate: params.fromDate } : {}),
      ...(params?.toDate ? { toDate: params.toDate } : {}),
    },
    signal,
  });
  return response.data as {
    success: boolean;
    message?: string;
    bookings?: SpaceBookingPayload[];
  };
};

export type SpaceBookingBusySlot = {
  date: string;
  startTime: string;
  endTime: string;
  bookingId: string;
  status: SpaceBookingStatus;
};

export type SpaceBookingAvailabilityResponse = {
  success: boolean;
  message?: string;
  timezone: string;
  today: string;
  nowMinutes: number;
  conflictScoped: boolean;
  from: string;
  to: string;
  busy: SpaceBookingBusySlot[];
};

export const handleGetSpaceBookingAvailability = async (
  params: { spaceId: string; from: string; to?: string; excludeId?: string },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/space-bookings/availability", {
    params: {
      spaceId: params.spaceId,
      from: params.from,
      to: params.to || params.from,
      ...(params.excludeId ? { excludeId: params.excludeId } : {}),
    },
    signal,
  });
  return response.data as SpaceBookingAvailabilityResponse;
};

export const handleGetSpaceBookingById = async (
  id: string,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get(`/space-bookings/${id}`, { signal });
  return response.data as {
    success: boolean;
    message?: string;
    booking?: SpaceBookingPayload;
  };
};

export const handleCreateSpaceBooking = async (payload: {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  spaceId: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  status?: SpaceBookingStatus;
  notes?: string;
  spaceName?: string;
  spaceCode?: string;
  spaceType?: string;
  spaceCategory?: string;
  spaceDay?: string;
  unitPrice?: number;
  durationHours?: number;
  lineTotal?: number;
  invoiceId?: string | null;
  invoiceCode?: string;
  grandTotal?: number;
  paidAmount?: number;
  dueAmount?: number;
  paymentStatus?: "full" | "partial" | "";
  paymentMode?: string;
}) => {
  const response = await axiosInstance.post("/space-bookings", payload);
  return response.data as {
    success: boolean;
    message?: string;
    booking?: SpaceBookingPayload;
  };
};

export const handleUpdateSpaceBooking = async (
  id: string,
  payload: Partial<SpaceBookingPayload>,
) => {
  const response = await axiosInstance.patch(`/space-bookings/${id}`, payload);
  return response.data as {
    success: boolean;
    message?: string;
    booking?: SpaceBookingPayload;
  };
};

export type SpaceRescheduleQuote = {
  bookingId: string;
  customerName: string;
  customerPhone?: string;
  customerId?: string;
  membershipType?: string;
  membershipLabel?: string;
  membershipPlanId?: string;
  membershipPercent?: number;
  membershipDiscount?: number;
  spaceName: string;
  currentDate?: string;
  currentStart?: string;
  currentEnd?: string;
  currentDay?: string;
  previousAmount: number;
  paidAmount: number;
  newDate: string;
  newStart: string;
  newEnd: string;
  newDay: string;
  hourlyRate: number;
  hours: number;
  newAmount: number;
  difference: number;
  additionalDue: number;
  pendingAfter: number;
  refundable: number;
  spaceId: string;
};

export const handleQuoteSpaceReschedule = async (
  id: string,
  params: { bookingDate: string; startTime: string; endTime: string; dayType?: string },
) => {
  const response = await axiosInstance.get(
    `/space-bookings/${id}/reschedule-quote`,
    { params },
  );
  return response.data as {
    success: boolean;
    message?: string;
    quote?: SpaceRescheduleQuote;
  };
};

export const handleRescheduleSpaceBooking = async (
  id: string,
  payload: {
    bookingDate: string;
    startTime: string;
    endTime: string;
    dayType?: string;
    payment?: { mode: string; amount: number; walletType?: string } | null;
    refund?: { mode: string; walletType?: string } | null;
  },
) => {
  const response = await axiosInstance.post(
    `/space-bookings/${id}/reschedule`,
    payload,
  );
  return response.data as {
    success: boolean;
    message?: string;
    booking?: SpaceBookingPayload;
  };
};

export const handleSendBookingConfirmationWhatsApp = async (payload: {
  phone: string;
  bodyParams: string[];
}) => {
  const response = await axiosInstance.post(
    "/space-bookings/booking-confirm-whatsapp",
    payload,
  );
  return response.data as {
    success: boolean;
    delivered?: boolean;
    stub?: boolean;
    message?: string;
  };
};

export const handleSendSpaceBookingQuotation = async (payload: {
  phone: string;
  bodyParams: string[];
}) => {
  const response = await axiosInstance.post("/space-bookings/quotation-whatsapp", payload);
  return response.data as {
    success: boolean;
    delivered?: boolean;
    stub?: boolean;
    message?: string;
  };
};

export const handleReceiveSpaceBookingPayment = async (
  id: string,
  payload: { amount: number; mode: string; walletType?: string },
) => {
  const response = await axiosInstance.post(
    `/space-bookings/${id}/payments`,
    payload,
  );
  return response.data as {
    success: boolean;
    message?: string;
    booking?: SpaceBookingPayload;
  };
};

export const handleDeleteSpaceBooking = async (id: string) => {
  const response = await axiosInstance.delete(`/space-bookings/${id}`);
  return response.data as { success: boolean; message?: string };
};

export type FoodRecipeIngredient = {
  itemId?: string;
  itemName: string;
  unit: string;
  quantity: number;
  amount: number;
};

export type FoodRecipeItem = {
  id: string;
  name: string;
  unit: string;
};

export type FoodPayload = {
  _id?: string;
  name: string;
  category?: string;
  price?: number;
  stock?: number;
  unit?: string;
  isPackaged?: boolean;
  manageInventory?: boolean;
  lowStockAlertLevel?: number | null;
  recipeIngredients?: FoodRecipeIngredient[];
  recipeCost?: number;
  applyMembershipDiscount?: boolean;
  availableStock?: number | null;
  description?: string;
  isVeg?: boolean;
  status?: "Active" | "Inactive";
  imageUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type FoodOfferPayload = {
  _id: string;
  buyFoodId: string;
  freeFoodId: string;
  buyFood?: { id: string; name: string; price: number; status?: string } | null;
  freeFood?: { id: string; name: string; price: number; status?: string } | null;
};

export const handleGetFoodOffers = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/food/offers", { signal });
  return response.data as {
    success: boolean;
    offers: FoodOfferPayload[];
  };
};

export const handleCreateFoodOffer = async (payload: {
  buyFoodId: string;
  freeFoodId: string;
}) => {
  const response = await axiosInstance.post("/food/offers", payload);
  return response.data as {
    success: boolean;
    message?: string;
    offer: FoodOfferPayload;
  };
};

export const handleDeleteFoodOffer = async (id: string) => {
  const response = await axiosInstance.delete(`/food/offers/${id}`);
  return response.data as { success: boolean; message?: string };
};

export type InventoryItemRecord = {
  _id: string;
  name: string;
  unit: string;
  category: string;
  quantity: number;
  price: number;
  totalValue: number;
  createdAt?: string;
  updatedAt?: string;
};

export type InventoryItemPayload = {
  name: string;
  unit: string;
  category: string;
  quantity: number;
  price: number;
};

export type InventoryItemsSummary = {
  totalItems: number;
  totalCategories: number;
  totalStockQuantity: number;
  totalInventoryValue: number;
};

export const handleGetInventoryItems = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/api/items", { signal });
  const rows = Array.isArray(response.data?.data) ? response.data.data : [];
  return {
    success: Boolean(response.data?.success),
    message: response.data?.message as string | undefined,
    items: rows
      .map((row: { _id?: string; id?: string; name?: string; unit?: string }) => ({
        id: String(row._id || row.id || ""),
        name: String(row.name || "").trim(),
        unit: String(row.unit || "Piece (pcs)").trim() || "Piece (pcs)",
      }))
      .filter((row: FoodRecipeItem) => row.id && row.name)
      .sort((a: FoodRecipeItem, b: FoodRecipeItem) => a.name.localeCompare(b.name)),
  };
};

export const handleGetInventoryItemList = async (
  params?: {
    search?: string;
    category?: string;
    unit?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
  },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/api/items", {
    params: {
      search: params?.search?.trim() || undefined,
      category: params?.category && params.category !== "All" ? params.category : undefined,
      unit: params?.unit && params.unit !== "All" ? params.unit : undefined,
      page: params?.page ?? 1,
      limit: params?.limit ?? 10,
      sortBy: params?.sortBy || "createdAt",
      sortOrder: params?.sortOrder || "desc",
    },
    signal,
  });
  return response.data as {
    success: boolean;
    message?: string;
    data: InventoryItemRecord[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
    summary: InventoryItemsSummary;
  };
};

export const handleCreateInventoryItem = async (payload: InventoryItemPayload) => {
  const response = await axiosInstance.post("/api/items", payload);
  return response.data as {
    success: boolean;
    message?: string;
    data: InventoryItemRecord;
  };
};

export const handleUpdateInventoryItem = async (
  id: string,
  payload: Partial<InventoryItemPayload>,
) => {
  const response = await axiosInstance.patch(`/api/items/${id}`, payload);
  return response.data as {
    success: boolean;
    message?: string;
    data: InventoryItemRecord;
  };
};

export const handleDeleteInventoryItem = async (id: string) => {
  const response = await axiosInstance.delete(`/api/items/${id}`);
  return response.data as { success: boolean; message?: string };
};

export const handleGetFoods = async (
  params?: { search?: string; category?: string; status?: string },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/food", {
    params: {
      search: params?.search?.trim() ?? "",
      category: params?.category ?? "All",
      status: params?.status ?? "All",
    },
    signal,
  });
  return response.data;
};

export const foodPayloadToFormData = (
  payload: FoodPayload | Partial<FoodPayload>,
  imageFile?: File | null,
) => {
  const fd = new FormData();
  if (payload.name !== undefined) fd.append("name", String(payload.name));
  if (payload.category !== undefined)
    fd.append("category", String(payload.category));
  if (payload.price !== undefined) fd.append("price", String(payload.price));
  if (payload.stock !== undefined) fd.append("stock", String(payload.stock));
  if (payload.unit !== undefined) fd.append("unit", String(payload.unit));
  if (payload.isPackaged !== undefined) {
    fd.append("isPackaged", String(Boolean(payload.isPackaged)));
  }
  if (payload.manageInventory !== undefined) {
    fd.append("manageInventory", String(Boolean(payload.manageInventory)));
  }
  if (payload.lowStockAlertLevel !== undefined) {
    fd.append(
      "lowStockAlertLevel",
      payload.lowStockAlertLevel == null ? "" : String(payload.lowStockAlertLevel),
    );
  }
  if (payload.recipeIngredients !== undefined) {
    fd.append("recipeIngredients", JSON.stringify(payload.recipeIngredients));
  }
  if (payload.applyMembershipDiscount !== undefined) {
    fd.append(
      "applyMembershipDiscount",
      payload.applyMembershipDiscount === false ? "false" : "true",
    );
  }
  if (payload.description !== undefined) {
    fd.append("description", String(payload.description));
  }
  if (payload.isVeg !== undefined) fd.append("isVeg", String(payload.isVeg));
  if (payload.status !== undefined) fd.append("status", String(payload.status));
  if (imageFile) fd.append("image", imageFile);
  return fd;
};

export const handleCreateFood = async (payload: FoodPayload | FormData) => {
  const response = await axiosInstance.post(
    "/food",
    payload,
    payload instanceof FormData
      ? { headers: { "Content-Type": "multipart/form-data" } }
      : undefined,
  );
  return response.data;
};

export const handleUpdateFood = async (
  id: string,
  payload: Partial<FoodPayload> | FormData,
) => {
  const response = await axiosInstance.put(
    `/food/${id}`,
    payload,
    payload instanceof FormData
      ? { headers: { "Content-Type": "multipart/form-data" } }
      : undefined,
  );
  return response.data;
};

export const handleDeleteFood = async (id: string) => {
  const response = await axiosInstance.delete(`/food/${id}`);
  return response.data;
};

export type PurchaseItemPayload = {
  productName: string;
  qty: number;
  unitPrice: number;
  discount?: number;
};

export type PurchasePayload = {
  invoiceNumber: string;
  invoiceDate: string;
  supplierName: string;
  purchaser?: string;
  /** Logged-in creator display name */
  createdByName?: string;
  /** PIN-verified billing staff (Bill By) */
  billBy?: string;
  invoiceBy?: {
    staffId?: string;
    staffName?: string;
    employeeId?: string;
    email?: string;
  };
  phoneNumber?: string;
  vendorDate: string;
  amount: number;
  /** Bill-level manual discount value (₹ if flat, % if percentage) */
  manualDiscount?: number;
  /** How to interpret manualDiscount */
  manualDiscountType?: "flat" | "percentage";
  paymentMode?: "Cash" | "UPI" | "Card" | "Bank" | "Credit" | "Other";
  /** cash = settled at checkout; credit = outstanding due */
  purchaseType?: "cash" | "credit";
  status?: "draft" | "pending" | "paid" | "partial" | "cancelled" | "due";
  paidAmount?: number;
  dueAmount?: number;
  items?: PurchaseItemPayload[];
  notes?: string;
  attachments?: string[];
};

export function purchasePayloadToFormData(
  payload: Partial<PurchasePayload>,
  attachmentFiles?: File[],
) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) continue;
    if (key === "items" || key === "invoiceBy") {
      fd.append(key, JSON.stringify(value));
      continue;
    }
    fd.append(key, String(value));
  }
  if (attachmentFiles) {
    attachmentFiles.forEach((file) => {
      fd.append("attachments", file);
    });
  }
  return fd;
}

export type PurchaseReturnPayload = PurchasePayload;

export const handleGetPurchases = async (
  signal?: AbortSignal,
  fromDate = "",
  toDate = "",
  limit = 2000,
) => {
  const response = await axiosInstance.get("/purchase", {
    params: {
      limit,
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    },
    signal,
  });
  return response.data;
};

export const handleGetPurchaseById = async (
  id: string,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get(`/purchase/${id}`, { signal });
  return response.data;
};

export const handleCreatePurchase = async (
  payload: PurchasePayload | FormData,
) => {
  const response = await axiosInstance.post(
    "/purchase",
    payload,
    payload instanceof FormData
      ? {
          headers: { "Content-Type": "multipart/form-data" },
        }
      : undefined,
  );
  return response.data;
};

export const handleUpdatePurchase = async (
  id: string,
  payload: Partial<PurchasePayload> | FormData,
) => {
  const response = await axiosInstance.patch(
    `/purchase/${id}`,
    payload,
    payload instanceof FormData
      ? {
          headers: { "Content-Type": "multipart/form-data" },
        }
      : undefined,
  );
  return response.data;
};

export const handleDeletePurchase = async (id: string) => {
  const response = await axiosInstance.delete(`/purchase/${id}`);
  return response.data;
};

export const handleGetPurchaseReturns = async (
  signal?: AbortSignal,
  fromDate = "",
  toDate = "",
  limit = 2000,
) => {
  const response = await axiosInstance.get("/purchaseReturn", {
    params: {
      limit,
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    },
    signal,
  });
  return response.data;
};

export const handleGetPurchaseReturnById = async (
  id: string,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get(`/purchaseReturn/${id}`, { signal });
  return response.data;
};

export const handleCreatePurchaseReturn = async (
  payload: PurchaseReturnPayload,
) => {
  const response = await axiosInstance.post("/purchaseReturn", payload);
  return response.data;
};

export const handleUpdatePurchaseReturn = async (
  id: string,
  payload: Partial<PurchaseReturnPayload>,
) => {
  const response = await axiosInstance.patch(`/purchaseReturn/${id}`, payload);
  return response.data;
};

export const handleDeletePurchaseReturn = async (id: string) => {
  const response = await axiosInstance.delete(`/purchaseReturn/${id}`);
  return response.data;
};

export type InventorySummary = {
  lowStock: { items: number; qty: number };
  positiveStock: { items: number; qty: number };
  stockValueSalesPrice: number;
  stockValuePurchasePrice: number;
};

export type InventoryItem = {
  id: number;
  item: string;
  qty: number;
  purchase_price: string;
  sale_price: string;
  last_updated: string;
  lowStockAlertLevel?: number | null;
  isLowStock?: boolean;
};

export type InventoryTimelineEntry = {
  id: string;
  date: string;
  type: "IN" | "OUT";
  productName: string;
  qty: number;
  amount: number;
  invoiceNo: string;
  createdBy: string;
  entityName: string;
  category?: string;
};

export const handleGetInventoryTimeline = async (
  params: {
    page?: number;
    limit?: number;
    search?: string;
    product?: string;
    type?: "ALL" | "IN" | "OUT";
    stock?: "all" | "low";
    fromDate?: string;
    toDate?: string;
  },
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/inventory/timeline", {
    signal,
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      search: params.search || undefined,
      product: params.product || undefined,
      type: params.type && params.type !== "ALL" ? params.type : undefined,
      stock: params.stock === "low" ? "low" : undefined,
      fromDate: params.fromDate || undefined,
      toDate: params.toDate || undefined,
    },
  });
  return response.data as {
    success: boolean;
    message?: string;
    entries: InventoryTimelineEntry[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    summary: {
      totalIn: number;
      totalOut: number;
      valueIn: number;
      valueOut: number;
    };
  };
};

export const handleGetInventories = async (
  signal?: AbortSignal,
  params?: { stock?: "all" | "low" },
) => {
  const response = await axiosInstance.get("/inventory", {
    signal,
    params: params?.stock && params.stock !== "all" ? { stock: params.stock } : undefined,
  });
  return response.data as {
    success: boolean;
    message: string;
    inventories: InventoryItem[];
    summary: InventorySummary;
  };
};
export type PurchaseOrderPayload = {
  invoiceNumber: string;
  invoiceDate: string;
  supplierName: string;
  vendorDate: string;
  amount: number;
  phoneNumber?: string;
  paymentMode?: "Cash" | "UPI" | "Card" | "Bank" | "Credit" | "Other";
  status?: "draft" | "pending" | "paid" | "partial" | "cancelled";
  items?: PurchaseItemPayload[];
  notes?: string;
  attachments?: string[];
  purchaser?: string;
};

export const handleGetPurchasesOrder = async (
  signal?: AbortSignal,
  fromDate = "",
  toDate = "",
  limit = 5000,
) => {
  const response = await axiosInstance.get("/purchaseOrder", {
    params: {
      limit,
      ...(fromDate ? { fromDate } : {}),
      ...(toDate ? { toDate } : {}),
    },
    signal,
  });
  return response.data;
};

export const handleGetPurchaseOrderById = async (
  id: string,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get(`/purchaseOrder/${id}`, { signal });
  return response.data;
};

export const handleCreatePurchaseOrder = async (
  payload: PurchasePayload | FormData,
) => {
  const response = await axiosInstance.post(
    "/purchaseOrder",
    payload,
    payload instanceof FormData
      ? {
          headers: { "Content-Type": "multipart/form-data" },
        }
      : undefined,
  );
  return response.data;
};

export const handleUpdatePurchaseOrder = async (
  id: string,
  payload: Partial<PurchasePayload> | FormData,
) => {
  const response = await axiosInstance.patch(
    `/purchaseOrder/${id}`,
    payload,
    payload instanceof FormData
      ? {
          headers: { "Content-Type": "multipart/form-data" },
        }
      : undefined,
  );
  return response.data;
};

export const handleDeletePurchaseOrder = async (id: string) => {
  const response = await axiosInstance.delete(`/purchaseOrder/${id}`);
  return response.data;
};

export type VendorDocument = {
  url: string;
  name?: string;
  mimeType?: string;
  size?: number;
};

export type VendorPointOfContact = {
  name?: string;
  mobile?: string;
  email?: string;
  whatsappNumber?: string;
  alternateMobile?: string;
  dob?: string;
  gender?: string;
  department?: string;
  designation?: string;
};

export type VendorPayload = {
  name: string;
  mobile: string;
  email?: string;
  gstin?: string;
  companyName?: string;
  address?: string;
  billingAddress1?: string;
  billingAddress2?: string;
  pincode?: string;
  city?: string;
  state?: string;
  country?: string;
  openingBalance?: number;
  debitLimit?: number;
  defaultDueDays?: number;
  closingBalance?: number;
  netBalance?: number;
  notes?: string;
  adharNumber?: string;
  dob?: string;
  gender?: string;
  whatsappNumber?: string;
  AlternateMobile?: string;
  IFSCcode?: string;
  bankName?: string;
  branchName?: string;
  accountNumber?: string;
  panNumber?: string;
  accountHolderName?: string;
  UPIID?: string;
  businessPhoneNumber?: string;
  brandName?: string;
  website?: string;
  businessEmail?: string;
  msme?: string;
  udyamNumber?: string;
  cinNumber?: string;
  pointsOfContact?: VendorPointOfContact[];
  documents?: VendorDocument[];
};

export type VendorImportRow = {
  name: string;
  mobile: string;
  email?: string;
  companyName?: string;
  gstin?: string;
  billingAddress1?: string;
  billingAddress2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  openingBalance?: number;
  debitLimit?: number;
  defaultDueDays?: number;
  netBalance?: number;
  closingBalance?: number;
  notes?: string;
};

export const handleGetVendors = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/vendor", { signal });
  return response.data;
};

export const handleGetVendorById = async (id: string, signal?: AbortSignal) => {
  const response = await axiosInstance.get(`/vendor/${id}`, { signal });
  return response.data;
};

export type VendorBillRow = {
  id: string;
  invoiceNumber: string;
  invoiceDate?: string | null;
  createdAt?: string | null;
  amount: number;
  paidAmount: number;
  dueAmount: number;
  status: string;
  paymentMode: string;
  purchaseType: string;
  overdue: boolean;
  dueDate?: string | null;
};

export type VendorPaymentRow = {
  id: string;
  direction: "pay-out" | "pay-in" | "adjustment";
  adjustmentEffect: string;
  amount: number;
  appliedAmount: number;
  advanceAmount: number;
  method: string;
  reference: string;
  note: string;
  paidAt?: string;
  createdAt?: string | null;
  purchaseId: string;
  purchaseInvoice: string;
  createdBy: string;
  allocations?: {
    purchaseId: string;
    purchaseInvoice: string;
    amount: number;
  }[];
  documents?: { url: string; name: string; mimeType: string; size: number }[];
};

export type Vendor360Summary = {
  purchaseTotal: number;
  purchaseCount: number;
  orderTotal: number;
  orderCount: number;
  returnTotal: number;
  returnCount: number;
  paidOnBills: number;
  paidOut: number;
  openingBalance: number;
  advance: number;
  payIn: number;
  adjustment: number;
  payable: number;
  pending: number;
  credit: number;
  overdue: number;
  outstanding: number;
  purchaseDue?: number;
  expenseDue?: number;
  expenseTotal?: number;
  purchaseFrequency?: number;
  lastPurchaseDate?: string | null;
  lastPurchaseCreatedAt?: string | null;
  totalPaid?: number;
};

export type VendorTimelineItem = {
  id: string;
  type: string;
  title: string;
  detail: string;
  amount: number;
  reference: string;
  at?: string;
  timestamp?: string | null;
  createdAt?: string | null;
  by: string;
};

export type VendorExpenseBill = {
  id: string;
  expenseCode: string;
  title: string;
  date?: string | null;
  amount: number;
  paidAmount: number;
  dueAmount: number;
  status: string;
};

export type Vendor360Response = {
  success: boolean;
  vendor: VendorPayload & {
    _id: string;
    isActive?: boolean;
    createdAt?: string;
    cspLabel?: string;
  };
  summary: Vendor360Summary;
  purchases: VendorBillRow[];
  orders: VendorBillRow[];
  returns: VendorBillRow[];
  payments: VendorPaymentRow[];
  expenses?: VendorExpenseBill[];
  timeline?: VendorTimelineItem[];
};

export const handleGetVendor360 = async (
  id: string,
  signal?: AbortSignal,
  period?: { from?: string; to?: string },
) => {
  const response = await axiosInstance.get(`/vendor/${id}/360`, {
    signal,
    params:
      period?.from || period?.to
        ? { from: period.from, to: period.to }
        : undefined,
  });
  return response.data as Vendor360Response;
};

export const handleUploadVendorPaymentDocument = async (
  id: string,
  file: File,
) => {
  const body = new FormData();
  body.append("file", file);
  const response = await axiosInstance.post(
    `/vendor/${id}/payment-documents`,
    body,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return response.data as {
    success: boolean;
    document: { url: string; name: string; mimeType: string; size: number };
  };
};

export const handleRecordVendorPayment = async (
  id: string,
  payload: {
    direction: "pay-out" | "pay-in" | "adjustment";
    adjustmentEffect?: "increase" | "decrease";
    amount: number;
    method?: string;
    reference?: string;
    note?: string;
    paidAt?: string;
    purchaseId?: string;
    purchaseIds?: string[];
    expenseIds?: string[];
    documents?: { url: string; name: string; mimeType: string; size: number }[];
    clientKey: string;
  },
) => {
  const response = await axiosInstance.post(`/vendor/${id}/payments`, payload);
  return response.data as {
    success: boolean;
    message?: string;
    duplicate?: boolean;
    payment: VendorPaymentRow;
    summary?: Vendor360Summary;
  };
};

export const handleUploadVendorDocument = async (file: File) => {
  const body = new FormData();
  body.append("file", file);
  const response = await axiosInstance.post("/vendor/documents", body, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data as {
    success: boolean;
    document: VendorDocument;
  };
};

export const handleCreateVendor = async (payload: VendorPayload) => {
  const response = await axiosInstance.post("/vendor", payload);
  return response.data;
};

export const handleUpdateVendor = async (
  id: string,
  payload: Partial<VendorPayload>,
) => {
  const response = await axiosInstance.patch(`/vendor/${id}`, payload);
  return response.data;
};

export const handleDeleteVendor = async (id: string) => {
  const response = await axiosInstance.delete(`/vendor/${id}`);
  return response.data;
};

export const handleImportVendors = async (vendors: VendorImportRow[]) => {
  const response = await axiosInstance.post("/vendor/import", { vendors });
  return response.data;
};

export type CspEnrollment = {
  _id: string;
  customerId?: string | { _id?: string; name?: string; mobile?: string };
  vendorId?: string | { _id?: string; name?: string; mobile?: string };
  status?: "active" | "inactive";
  sailorSharePercent?: number;
  platformSharePercent?: number;
  displayName?: string;
  mobile?: string;
  label?: string;
  createdAt?: string;
  updatedAt?: string;
  customer?: {
    _id?: string;
    name?: string;
    mobile?: string;
    email?: string;
    membershipType?: string;
    membershipEndDate?: string;
    membershipExpired?: boolean;
  };
  vendor?: {
    _id?: string;
    name?: string;
    mobile?: string;
    email?: string;
    companyName?: string;
    website?: string;
    businessEmail?: string;
  };
  /** Settled product sales for this partner */
  salesAmount?: number;
  /** Paid payouts for this partner */
  payoutAmount?: number;
  /** CSP earnings eligible for withdrawal (wallet withdrawable bucket) */
  withdrawable?: number;
  withdrawableBalance?: number;
  affiliateBalance?: number;
  nonWithdrawable?: number;
  walletAmount?: number;
};

export const handleGetCspEnrollments = async (params?: {
  status?: string;
  search?: string;
}) => {
  const response = await axiosInstance.get("/csp", {
    params: {
      status: params?.status ?? "active",
      search: params?.search ?? "",
    },
  });
  return response.data as {
    success: boolean;
    enrollments?: CspEnrollment[];
    csps?: CspEnrollment[];
    message?: string;
  };
};

export const handleEnrollCsp = async (payload: {
  customerId?: string;
  vendorId?: string;
  name?: string;
  mobile?: string;
  email?: string;
  companyName?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  sailorSharePercent?: number;
  platformSharePercent?: number;
  prositeUrl?: string;
}) => {
  const response = await axiosInstance.post("/csp/enroll", payload);
  return response.data as {
    success: boolean;
    enrollment?: CspEnrollment;
    message?: string;
  };
};

export const handleUpdateCsp = async (
  id: string,
  payload: {
    status?: "active" | "inactive";
    sailorSharePercent?: number;
    platformSharePercent?: number;
    displayName?: string;
    mobile?: string;
  },
) => {
  const response = await axiosInstance.patch(`/csp/${id}`, payload);
  return response.data as {
    success: boolean;
    enrollment?: CspEnrollment;
    message?: string;
  };
};

export type CspApplicationRecord = {
  _id: string;
  customerId?: string | null;
  customerName?: string;
  email?: string;
  mobile?: string;
  brandName?: string;
  categories?: string[];
  prositeUrl?: string;
  alreadySelling?: boolean;
  sellingPlatforms?: string[];
  status?: "under_review" | "approved" | "rejected";
  rejectionReason?: string;
  createdAt?: string;
};

export const handleGetCspApplications = async (status = "under_review") => {
  const response = await axiosInstance.get("/csp/applications", {
    params: { status },
  });
  return response.data as {
    success: boolean;
    applications?: CspApplicationRecord[];
    message?: string;
  };
};

export type HapApplicationRecord = {
  _id: string;
  customerId?: string | null;
  customerName?: string;
  email?: string;
  mobile?: string;
  profession?: string;
  networkSize?: number | string;
  payoutDetail?: string;
  presence?: string;
  promotionChannels?: string[];
  status?: "under_review" | "approved" | "rejected";
  rejectionReason?: string;
  createdAt?: string;
};

export const handleGetHapApplications = async (status = "under_review") => {
  const response = await axiosInstance.get("/hap/applications", {
    params: status ? { status } : {},
  });
  return response.data as {
    success: boolean;
    applications?: HapApplicationRecord[];
    message?: string;
  };
};

export const handleReviewHapApplication = async (
  id: string,
  payload: { status: "approved" | "rejected"; rejectionReason?: string },
) => {
  const response = await axiosInstance.patch(`/hap/applications/${id}`, payload);
  return response.data as {
    success: boolean;
    application?: HapApplicationRecord;
    message?: string;
  };
};

export const handleDeleteHapApplication = async (id: string) => {
  const response = await axiosInstance.delete(`/hap/applications/${id}`);
  return response.data as { success: boolean; message?: string };
};

export type CvpApplicationRecord = {
  _id: string;
  fullName: string;
  phone: string;
  profession: string;
  photoUrl: string;
  availability: Array<"Morning" | "Afternoon" | "Evening" | "Night" | "Anytime">;
  volunteeredBefore: boolean;
  events: string;
  volunteerType: "Paid" | "Unpaid" | "Both" | "";
  status?: "under_review" | "approved" | "rejected";
  createdAt?: string;
  updatedAt?: string;
};

const cvpFormConfig = {
  headers: {"Content-Type": "multipart/form-data"},
};

export const handleGetCvpApplications = async () => {
  const response = await axiosInstance.get("/cvp");
  return response.data as {
    success: boolean;
    applications?: CvpApplicationRecord[];
    message?: string;
  };
};

export const handleCreateCvpApplication = async (payload: FormData) => {
  const response = await axiosInstance.post("/cvp", payload, cvpFormConfig);
  return response.data as {
    success: boolean;
    application?: CvpApplicationRecord;
    message?: string;
  };
};

export const handleUpdateCvpApplication = async (id: string, payload: FormData) => {
  const response = await axiosInstance.patch(`/cvp/${id}`, payload, cvpFormConfig);
  return response.data as {
    success: boolean;
    application?: CvpApplicationRecord;
    message?: string;
  };
};

export const handleReviewCvpApplication = async (
  id: string,
  status: "under_review" | "approved" | "rejected",
) => {
  const response = await axiosInstance.patch(`/cvp/${id}/review`, { status });
  return response.data as {
    success: boolean;
    message?: string;
    application?: CvpApplicationRecord;
  };
};

export const handleDeleteCvpApplication = async (id: string) => {
  const response = await axiosInstance.delete(`/cvp/${id}`);
  return response.data as { success: boolean; message?: string };
};

export const handleReviewCspApplication = async (
  id: string,
  payload: { status: "approved" | "rejected"; rejectionReason?: string },
) => {
  const response = await axiosInstance.patch(`/csp/applications/${id}`, payload);
  return response.data as {
    success: boolean;
    application?: CspApplicationRecord;
    message?: string;
  };
};

export type CspSoldProduct = {
  id: string;
  invoiceCode: string;
  invoiceNumber?: number | string;
  customerName: string;
  customerPhone?: string;
  productId?: string | null;
  productName: string;
  image?: string | null;
  category?: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  sailorEarnings: number;
  saleDate: string | null;
  status: string;
};

export type CspTimelineEvent = {
  id: string;
  kind: "purchase" | "sale" | "stock_add" | "cancellation" | "payout";
  type?: string;
  title: string;
  subtitle?: string;
  idRef?: string;
  productName?: string;
  customerName?: string;
  quantity?: number;
  unitPrice?: number;
  amount: number;
  sailorEarnings?: number;
  date: string | null;
  at?: string | null;
  status?: string;
  image?: string | null;
  details?: {
    invoiceNumber?: string;
    invoiceCode?: string;
    supplierName?: string;
    customerName?: string;
    customerPhone?: string;
    paidAmount?: number;
    dueAmount?: number;
    quantity?: number;
    unitPrice?: number;
    totalAmount?: number;
    sailorEarnings?: number;
    stockQty?: number;
    sellingPrice?: number;
    category?: string;
    amount?: number;
    method?: string;
    paymentMode?: string;
    status?: string;
    notes?: string;
    reason?: string;
    items?: Array<{
      productName: string;
      qty: number;
      unitPrice: number;
      lineTotal: number;
    }>;
  };
};

export type CspPartnerDetails = {
  partner: {
    fullName: string;
    email: string;
    phone: string;
    website: string;
    prositeUrl: string;
    status: string;
    joinDate: string | null;
    brandName: string;
    categories: string[];
    membershipType: string;
    membershipEndDate?: string | null;
    membershipExpired?: boolean;
    sailorSharePercent: number | null;
    platformSharePercent: number | null;
  };
  performance: {
    productsSold: number;
    totalEarnings: number;
    salesAmount: number;
    successfulTransactionsCount?: number;
    pendingPayout: number;
    completedPayout: number;
    availableBalance: number;
    totalLeads: number | null;
  };
  products: Array<{
    id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    sold: number;
    sales: number;
    image?: string | null;
    imageUrl?: string | null;
    images?: string[];
    createdAt?: string | null;
  }>;
  payouts: Array<{
    id: string;
    amount: number;
    status: string;
    method: string;
    at: string | null;
  }>;
  sales: CspSoldProduct[];
  timeline: CspTimelineEvent[];
  activity: CspTimelineEvent[];
};

export const handleGetCspPartnerDetails = async (id: string) => {
  const response = await axiosInstance.get(`/csp/${id}/details`);
  return response.data as {
    success: boolean;
    message?: string;
  } & Partial<CspPartnerDetails>;
};

export const handleGetCspProducts = async (cspEnrollmentId: string) => {
  const response = await axiosInstance.get("/product", {
    params: { cspEnrollmentId, limit: 2000 },
  });
  return response.data as {
    success?: boolean;
    products?: any[];
    data?: any[];
    total?: number;
  };
};

export type GetProductsParams = {
  search?: string;
  type?: "product" | "service";
  page?: number;
  limit?: number;
  skip?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  includeStats?: boolean;
  stock?: "all" | "low";
  signal?: AbortSignal;
};

/**
 * Fetch products. Supports legacy (search, signal, type) and options object
 * for server-side pagination / search / sort.
 */
export const handleGetProducts = async (
  searchOrParams: string | GetProductsParams = "",
  signal?: AbortSignal,
  type?: "product" | "service",
) => {
  try {
    const params: GetProductsParams =
      typeof searchOrParams === "object" && searchOrParams !== null
        ? searchOrParams
        : { search: searchOrParams, signal, type };

    const response = await axiosInstance.get("/product", {
      params: {
        search: String(params.search || "").trim(),
        ...(params.type ? { type: params.type } : {}),
        ...(params.page != null ? { page: params.page } : {}),
        ...(params.limit != null ? { limit: params.limit } : {}),
        ...(params.skip != null ? { skip: params.skip } : {}),
        ...(params.sortBy ? { sortBy: params.sortBy } : {}),
        ...(params.sortDir ? { sortDir: params.sortDir } : {}),
        ...(params.includeStats ? { includeStats: 1 } : {}),
        ...(params.stock === "low" ? { stock: "low" } : {}),
      },
      signal: params.signal ?? signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching products:", error);
    throw error;
  }
};

export const handleGetServices = async (search = "", signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get("/services", {
      params: { search: search.trim() },
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching services:", error);
    throw error;
  }
};

export const handleCreateService = async (formData: FormData) => {
  try {
    formData.set("type", "service");
    const response = await axiosInstance.post("/services", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    console.log("Error creating service:", error);
    throw error;
  }
};

export const handleUpdateService = async (id: string, formData: FormData) => {
  try {
    formData.set("type", "service");
    const response = await axiosInstance.patch(`/services/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    console.log("Error updating service:", error);
    throw error;
  }
};

export const handleDeleteService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/services/${id}`);
    return response.data;
  } catch (error) {
    console.log("Error deleting service:", error);
    throw error;
  }
};

export type AdditionalServiceItem = {
  _id?: string;
  title: string;
  name?: string;
  amount: number;
  price?: number;
  unit: string;
  priceLabel?: string;
  icon?: string;
  spaceType?: "all" | "coworking" | "exclusive";
  key?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

const LOCAL_ADDITIONAL_SERVICES_KEY = "woowoo_additional_services";

export const getLocalAdditionalServices = (): AdditionalServiceItem[] => {
  try {
    const raw = localStorage.getItem(LOCAL_ADDITIONAL_SERVICES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
};

export const setLocalAdditionalServices = (items: AdditionalServiceItem[]) => {
  try {
    localStorage.setItem(LOCAL_ADDITIONAL_SERVICES_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
};

export const handleGetAdditionalServices = async (
  signal?: AbortSignal,
): Promise<AdditionalServiceItem[]> => {
  try {
    const response = await axiosInstance.get("/additional-services", {
      signal,
    });
    const list = Array.isArray(response?.data?.services)
      ? response.data.services
      : [];
    if (list.length > 0) {
      setLocalAdditionalServices(list);
      return list;
    }
    const local = getLocalAdditionalServices();
    return local.length > 0 ? local : list;
  } catch (error) {
    console.log(
      "Error fetching additional services from backend, using local store:",
      error,
    );
    return getLocalAdditionalServices();
  }
};

export const handleCreateAdditionalService = async (
  payload: Partial<AdditionalServiceItem>,
) => {
  try {
    const response = await axiosInstance.post("/additional-services", payload);
    const created = response?.data?.service;
    if (created) {
      const current = getLocalAdditionalServices();
      setLocalAdditionalServices([...current, created]);
    }
    return response.data;
  } catch (error) {
    console.log(
      "Error creating additional service via API, saving locally:",
      error,
    );
    const localItem: AdditionalServiceItem = {
      _id: "local_" + Date.now(),
      title: payload.title || payload.name || "Untitled Service",
      amount: Number(payload.amount ?? payload.price ?? 0),
      unit: payload.unit || "per month",
      priceLabel:
        payload.priceLabel ||
        `₹${Number(payload.amount ?? payload.price ?? 0).toLocaleString("en-IN")} / ${payload.unit || "per month"}`,
      icon: payload.icon || "Car",
      spaceType: payload.spaceType || "all",
      key:
        payload.key ||
        (payload.title || "service").toLowerCase().replace(/[^a-z0-9]/g, "") +
          "_" +
          Date.now().toString().slice(-4),
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const current = getLocalAdditionalServices();
    const updated = [...current, localItem];
    setLocalAdditionalServices(updated);
    return { success: true, service: localItem };
  }
};

export const handleUpdateAdditionalService = async (
  id: string,
  payload: Partial<AdditionalServiceItem>,
) => {
  try {
    const response = await axiosInstance.put(
      `/additional-services/${id}`,
      payload,
    );
    const updated = response?.data?.service;
    if (updated) {
      const current = getLocalAdditionalServices();
      setLocalAdditionalServices(
        current.map((item) =>
          item._id === id ? { ...item, ...updated } : item,
        ),
      );
    }
    return response.data;
  } catch (error) {
    console.log(
      "Error updating additional service via API, saving locally:",
      error,
    );
    const current = getLocalAdditionalServices();
    setLocalAdditionalServices(
      current.map((item) => (item._id === id ? { ...item, ...payload } : item)),
    );
    return { success: true };
  }
};

export const handleDeleteAdditionalService = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/additional-services/${id}`);
    const current = getLocalAdditionalServices();
    setLocalAdditionalServices(current.filter((item) => item._id !== id));
    return response.data;
  } catch (error) {
    console.log(
      "Error deleting additional service via API, removing locally:",
      error,
    );
    const current = getLocalAdditionalServices();
    setLocalAdditionalServices(current.filter((item) => item._id !== id));
    return { success: true };
  }
};

export type CatalogueLookupItem = {
  _id: string;
  sourceId: string;
  sourceType: "product" | "service" | "space" | "food";
  name: string;
  productName: string;
  /** Present when this row is a product variant line */
  variantName?: string | null;
  /** Parent product name when row is a variant */
  parentProductName?: string | null;
  sellingPrice: number;
  /** Cost / buy price — used by Create Purchase Quick Select */
  purchasePrice?: number;
  stockQty: number | null;
  trackStock: boolean;
  category: string;
  lineCategory: string;
  imageUrl?: string | null;
  unit?: string;
  discountType?: string;
  discountValue?: number;
  status?: string;
  capacity?: number;
  isVeg?: boolean;
  isCsp?: boolean;
  cspLabel?: string | null;
  manageInventory?: boolean;
  skipMembershipDiscount?: boolean;
  barcode?: string;
};

const inFlightCatalogueRequests = new Map<string, Promise<any>>();
const catalogueCache = new Map<string, { data: any; expiry: number }>();
const CATALOGUE_CACHE_TTL_MS = 25_000;

export const clearCatalogueCache = () => {
  catalogueCache.clear();
};

export const handleCatalogueLookup = async (
  search = "",
  signal?: AbortSignal,
  options: {
    limit?: number;
    page?: number;
    sourceType?: "all" | "product" | "service" | "space" | "food" | string;
  } = {},
) => {
  const limit = options.limit ?? 48;
  const page = options.page ?? 1;
  const sourceType = options.sourceType ?? "all";
  const trimmedSearch = search.trim();
  const cacheKey = `${trimmedSearch.toLowerCase()}::${limit}::${page}::${sourceType}`;

  const cached = catalogueCache.get(cacheKey);
  if (cached && Date.now() < cached.expiry) {
    return cached.data;
  }

  if (inFlightCatalogueRequests.has(cacheKey)) {
    return inFlightCatalogueRequests.get(cacheKey)!;
  }

  const reqPromise = (async () => {
    try {
      const response = await axiosInstance.get("/catalogue/lookup", {
        params: {
          search: trimmedSearch,
          limit,
          page,
          sourceType,
        },
        signal,
      });
      const data = response.data;
      catalogueCache.set(cacheKey, { data, expiry: Date.now() + CATALOGUE_CACHE_TTL_MS });
      if (catalogueCache.size > 50) {
        const oldestKey = catalogueCache.keys().next().value;
        if (oldestKey) catalogueCache.delete(oldestKey);
      }
      return data;
    } finally {
      inFlightCatalogueRequests.delete(cacheKey);
    }
  })();

  inFlightCatalogueRequests.set(cacheKey, reqPromise);
  return reqPromise as Promise<{
    success: boolean;
    message?: string;
    items: CatalogueLookupItem[];
    counts?: Record<string, number>;
    pagination?: {
      page: number;
      limit: number;
      skip: number;
      hasMore: boolean;
      total: number;
      sourceType: string;
    };
  }>;
};

export const handleCreateProduct = async (formData: FormData) => {
  clearCatalogueCache();
  try {
    const response = await axiosInstance.post("/product", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.log("Error creating product:", error);
    throw error;
  }
};

export type ProductBulkUploadRow = {
  productName: string;
  variant?: string;
  category?: string;
  barcode?: string;
  barCode?: string;
  sellingPrice: number;
  unitPrice?: number;
  itemCode?: string;
  stockQty?: number;
  qty?: number;
  purchasePrice?: number;
  variants?: Array<{
    name: string;
    sellingPrice: number;
    purchasePrice: number;
    barcode?: string;
  }>;
};

export const handleBulkUploadProducts = async (
  products: ProductBulkUploadRow[],
) => {
  try {
    const response = await axiosInstance.post("/product/bulkUpload", {
      products,
    });
    return response.data;
  } catch (error) {
    console.log("Error bulk uploading products:", error);
    throw error;
  }
};

export const handleBulkUpload = async (formData: FormData) => {
  try {
    const response = await axiosInstance.post("/product/bulkUpload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.log("Error creating product:", error);
    throw error;
  }
};

export const handleUpdateProduct = async (id: string, formData: FormData) => {
  try {
    const response = await axiosInstance.patch(`/product/${id}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    console.log("Error updating product:", error);
    throw error;
  }
};

export const handleDeleteProduct = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/product/${id}`);
    return response.data;
  } catch (error) {
    console.log("Error deleting product:", error);
    throw error;
  }
};

export type SegmentOption = {
  _id?: string;
  id?: string;
  name?: string;
  segmentName?: string;
  title?: string;
  label?: string;
};

export const handleGetSegments = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/segment", { signal });
  return response.data;
};

export const handleCreateSegment = async (name: string) => {
  const response = await axiosInstance.post("/segment", { name });
  return response.data;
};

export const handleUpdateSegment = async (id: string, name: string) => {
  const response = await axiosInstance.patch(`/segment/${id}`, { name });
  return response.data;
};

export const handleDeleteSegment = async (id: string) => {
  const response = await axiosInstance.delete(`/segment/${id}`);
  return response.data;
};

export const handleGetCategories = async (signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get("/api/categories", { signal });
    return response.data;
  } catch (error) {
    console.log("Error fetching categories:", error);
    throw error;
  }
};

export const handleCreateCategories = async (payload: {
  categories: Array<{ name: string }>;
}) => {
  try {
    const response = await axiosInstance.post("/api/categories", payload);
    return response.data;
  } catch (error) {
    console.log("Error creating categories:", error);
    throw error;
  }
};

export const handleGetSubCategories = async (signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get("/api/subCategories", { signal });
    return response.data;
  } catch (error) {
    console.log("Error fetching sub categories:", error);
    throw error;
  }
};

export const handleCreateSubCategory = async (payload: {
  name: string;
  categoryId: string;
}) => {
  try {
    const response = await axiosInstance.post("/api/subCategories", payload);
    return response.data;
  } catch (error) {
    console.log("Error creating sub category:", error);
    throw error;
  }
};

export const handleUpdateCategory = async (id: string, name: string) => {
  try {
    const response = await axiosInstance.patch("/api/categories", {
      categories: [{ _id: id, name }],
    });
    return response.data;
  } catch (error) {
    console.log("Error updating category:", error);
    throw error;
  }
};

export const handleDeleteCategory = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/api/categories/${id}`);
    return response.data;
  } catch (error) {
    console.log("Error deleting category:", error);
    throw error;
  }
};

export const handleUpdateSubCategory = async (
  id: string,
  name: string,
  categoryId?: string,
) => {
  try {
    const response = await axiosInstance.patch(`/api/subCategories/${id}`, {
      name,
      categoryId,
    });
    return response.data;
  } catch (error) {
    console.log("Error updating subcategory:", error);
    throw error;
  }
};

export const handleDeleteSubCategory = async (id: string) => {
  try {
    const response = await axiosInstance.delete(`/api/subCategories/${id}`);
    return response.data;
  } catch (error) {
    console.log("Error deleting subcategory:", error);
    throw error;
  }
};

export const handleGetMyCompanies = async (signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get("/company", { signal });
    return response.data;
  } catch (error) {
    console.log("Error fetching companies:", error);
    throw error;
  }
};

export const handleCreateCompany = async (payload: {
  name: string;
  branch: string;
  logo?: string;
}) => {
  try {
    const response = await axiosInstance.post("/company", payload);
    return response.data;
  } catch (error) {
    console.log("Error creating company:", error);
    throw error;
  }
};

export const handleSwitchCompany = async (companyId: string) => {
  try {
    const response = await axiosInstance.patch("/company/switch", {
      companyId,
    });
    return response.data;
  } catch (error) {
    console.log("Error switching company:", error);
    throw error;
  }
};

export const handleGetAffiliateSettings = async (signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get("/affiliate/settings", { signal });
    return response.data;
  } catch (error) {
    console.log("Error fetching affiliate settings:", error);
    throw error;
  }
};

export const handleUpdateAffiliateSettings = async (payload: any) => {
  try {
    const response = await axiosInstance.put("/affiliate/settings", payload);
    return response.data;
  } catch (error) {
    console.log("Error updating affiliate settings:", error);
    throw error;
  }
};

export const handleGetAffiliateOverview = async (signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get("/affiliate/overview", { signal });
    return response.data;
  } catch (error) {
    console.log("Error fetching affiliate overview:", error);
    throw error;
  }
};

/** Staff sales commission aggregated from final invoices (invoiceBy.staffId). */
export type StaffCommissionInvoice = {
  id: string;
  invoiceCode: string;
  date: string;
  rawDate?: string;
  customerName: string;
  customerPhone?: string;
  category: string;
  invoiceAmount: number;
  commissionRate: number;
  commissionAmount: number;
  paymentMode: string;
  status: "Credited" | "Paid" | "Pending" | string;
};

export type StaffCommissionRow = {
  id: string;
  staffName: string;
  role: string;
  phone: string;
  email: string;
  totalOrders: number;
  totalSales: number;
  rate: number;
  commission: number;
  invoices: StaffCommissionInvoice[];
};

export const handleGetStaffCommission = async (
  fromDate = "",
  toDate = "",
  signal?: AbortSignal,
) => {
  try {
    const response = await axiosInstance.get("/api/commission/commissionList", {
      params: {
        ...(fromDate ? { fromDate } : {}),
        ...(toDate ? { toDate } : {}),
      },
      signal,
    });
    return response.data as {
      success: boolean;
      count?: number;
      data?: StaffCommissionRow[];
      message?: string;
    };
  } catch (error) {
    console.log("Error fetching staff commission:", error);
    throw error;
  }
};

/** Create membership-based staff commission rule → POST /api/commission/set */
export const handleSetCommissionRule = async (payload: {
  membershipType: string;
  commissionType: "flat" | "percentage";
  commissionValue: number;
}) => {
  const response = await axiosInstance.post("/api/commission/set", payload);
  return response.data as {
    success: boolean;
    message?: string;
    commission?: CommissionRule;
  };
};

export type CommissionRule = {
  _id: string;
  membershipType: string;
  commissionType: "flat" | "percentage";
  commissionValue: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

/** List membership commission rules → GET /api/commission/get */
export const handleGetCommissionRules = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/api/commission/get", { signal });
  return response.data as {
    success: boolean;
    message?: string;
    commission?: CommissionRule[];
  };
};

/** Update commission rule → PATCH /api/commission/update */
export const handleUpdateCommissionRule = async (payload: {
  id: string;
  membershipType: string;
  commissionType: "flat" | "percentage";
  commissionValue: number;
  isActive?: boolean;
}) => {
  const response = await axiosInstance.patch("/api/commission/update", payload);
  return response.data as {
    success: boolean;
    message?: string;
    commission?: CommissionRule;
  };
};

/** Delete commission rule → DELETE /api/commission/delete */
export const handleDeleteCommissionRule = async (id: string) => {
  const response = await axiosInstance.delete("/api/commission/delete", {
    data: { id },
  });
  return response.data as {
    success: boolean;
    message?: string;
    commission?: CommissionRule;
  };
};

export const handleGetAffiliateLeaderboard = async (signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get("/affiliate/leaderboard", {
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching affiliate leaderboard:", error);
    throw error;
  }
};

export const handleGetAffiliateWalletSummary = async (signal?: AbortSignal) => {
  try {
    const response = await axiosInstance.get("/affiliate/wallet-summary", {
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching wallet summary:", error);
    throw error;
  }
};

export const handleGetAffiliatesList = async (
  params?: Record<string, string>,
  signal?: AbortSignal,
) => {
  try {
    const response = await axiosInstance.get("/affiliate/list", {
      params,
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching affiliates list:", error);
    throw error;
  }
};

export const handleGetAffiliateById = async (
  id: string,
  signal?: AbortSignal,
) => {
  try {
    const response = await axiosInstance.get(`/affiliate/affiliates/${id}`, {
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching affiliate detail:", error);
    throw error;
  }
};

export const handleGetPayoutsList = async (
  params?: Record<string, string>,
  signal?: AbortSignal,
) => {
  try {
    const response = await axiosInstance.get("/affiliate/payouts", {
      params,
      signal,
    });
    return response.data;
  } catch (error) {
    console.log("Error fetching payouts list:", error);
    throw error;
  }
};

export const handleCreateManualPayout = async (payload: any) => {
  try {
    const response = await axiosInstance.post(
      "/affiliate/payouts/manual",
      payload,
    );
    return response.data;
  } catch (error) {
    console.log("Error creating manual payout:", error);
    throw error;
  }
};

export const handleUpdatePayoutStatus = async (id: string, payload: any) => {
  try {
    const response = await axiosInstance.put(
      `/affiliate/payouts/${id}`,
      payload,
    );
    return response.data;
  } catch (error) {
    console.log("Error updating payout status:", error);
    throw error;
  }
};

/* ——— Access Control (RBAC Step 10) ——— */

export type AccessRole = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  permissions?: string[];
  permissionCount?: number;
  isSystem?: boolean;
  isActive?: boolean;
};

export type AccessStaffRow = {
  _id: string;
  m_staff_id?: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  legacyRole?: string;
  pinEnabled?: boolean;
  pinSet?: boolean;
  /** true when encrypted PIN exists and View PIN can reveal it */
  pinViewable?: boolean;
  role?: {
    id: string;
    name: string;
    slug: string;
    isSystem?: boolean;
    permissionCount?: number;
  } | null;
  permissionCount?: number;
  createdAt?: string;
};

export const handleGetAccessRoles = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/access/roles", { signal });
  return response.data;
};

export const handleGetAccessStaff = async (
  search = "",
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/access/staff", {
    params: search ? { search } : undefined,
    signal,
  });
  return response.data;
};

export const handleAssignStaffRole = async (
  staffId: string,
  roleId: string | null,
) => {
  const response = await axiosInstance.patch(`/access/staff/${staffId}/role`, {
    roleId,
  });
  return response.data;
};

export const handleUpdateAccessRole = async (
  roleId: string,
  payload: { name?: string; description?: string; permissions?: string[] },
) => {
  const response = await axiosInstance.patch(
    `/access/roles/${roleId}`,
    payload,
  );
  return response.data;
};

export const handleCreateAccessStaff = async (payload: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  roleId?: string | null;
}) => {
  const response = await axiosInstance.post("/access/staff", payload);
  return response.data;
};

export const handleUpdateAccessStaff = async (
  staffId: string,
  payload: {
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    roleId?: string | null;
  },
) => {
  const response = await axiosInstance.patch(
    `/access/staff/${staffId}`,
    payload,
  );
  return response.data;
};

export const handleDeleteAccessStaff = async (staffId: string) => {
  const response = await axiosInstance.delete(`/access/staff/${staffId}`);
  return response.data;
};

export type DashboardPeriod =
  | "today"
  | "yesterday"
  | "this_week"
  | "this_month"
  | "last_month"
  | "custom"
  | "lifetime";

export type DashboardSummaryData = {
  revenue: {
    total: number;
    store: number;
    space: number;
    services: number;
    food: number;
    membership: number;
  };
  membership: {
    total: number;
    breakdown: Array<{ code: string; count: number }>;
  };
  network: {
    total: number;
    customers: number;
    vendors: number;
    csp: number;
  };
  purchaseExpense: {
    total: number;
    purchase: number;
    expense: number;
  };
};

export const handleGetDashboardSummary = async (
  params: {
    period?: DashboardPeriod;
    fromDate?: string;
    toDate?: string;
  } = {},
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/dashboard/summary", {
    params: {
      period: params.period ?? "today",
      ...(params.fromDate ? { fromDate: params.fromDate } : {}),
      ...(params.toDate ? { toDate: params.toDate } : {}),
    },
    signal,
  });
  return response.data as {
    success: boolean;
    period?: string;
    fromDate?: string | null;
    toDate?: string | null;
    data?: DashboardSummaryData;
    message?: string;
  };
};

export const handleBulkCreateSubscriptions = async (payload: {
  subscriptions: any[];
}) => {
  try {
    const response = await axiosInstance.post("/subscriptions/bulk", payload);
    return response.data;
  } catch (error) {
    console.error("Error bulk uploading subscriptions:", error);
    throw error;
  }
};

export type CreateAnnouncementPayload = {
  templateName: string;
  audienceType: "all" | "selected" | "exhibition" | "leads";
  selectedCustomerIds?: string[];
  selectedExhibitionPassIds?: string[];
  selectedLeadIds?: string[];
  whatsappTemplateName: string;
  languageCode?: string;
  templateParams?: string[];
  /** Public HTTPS image URL — required for Meta IMAGE-header templates */
  headerImageLink?: string;
};

export const handleGetAnnouncements = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/api/announcement", { signal });
  return response.data;
};

export const handleCreateAnnouncement = async (
  payload: CreateAnnouncementPayload,
) => {
  const response = await axiosInstance.post("/api/announcement", payload);
  return response.data;
};

export type ExhibitionLead = {
  _id: string;
  fullName: string;
  phone: string;
  event?: string;
  status?: string;
  checkedInAt?: string | null;
  createdAt?: string;
};

export const handleGetExhibitionLeads = async (
  signal?: AbortSignal,
): Promise<{ success: boolean; leads: ExhibitionLead[] }> => {
  const response = await axiosInstance.get(
    "/api/announcement/exhibition-leads",
    { signal },
  );
  return response.data;
};

export type AnnouncementLead = {
  _id: string;
  name: string;
  phone: string;
  status?: string;
  source?: string;
  createdAt?: string;
};

export const handleGetAnnouncementLeads = async (
  signal?: AbortSignal,
): Promise<{ success: boolean; leads: AnnouncementLead[] }> => {
  const response = await axiosInstance.get("/api/announcement/leads", {
    signal,
  });
  return response.data;
};

// ==================== Leads API ====================

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Interested"
  | "Contact Tomorrow"
  | "Contact in 2 Days"
  | "Come for Visit"
  | "Shared Quotation"
  | "Negotiation"
  | "Follow Up (Custom)"
  | "Converted"
  | "Lost"
  | "Not Interested"
  | "Need to message";

export type LeadTimelineEvent = {
  type?: "created" | "status";
  title?: string;
  status?: string;
  note?: string;
  followUpAt?: string | null;
  reminderTime?: string;
  at?: string;
  by?: {
    m_staff_id?: string | null;
    m_staff_name?: string | null;
    m_staff_email?: string | null;
  };
};

export type LeadSources =
  | "Instagram"
  | "WhatsApp"
  | "Walk-in"
  | "Reference"
  | "Member"
  | "Events"
  | "Website"
  | "Customer Portal"
  | "Other";

export type LeadPurpose =
  | "Events"
  | "Supplies"
  | "Space Booking (Exhibition)"
  | "Space Booking (Corporate Booking)"
  | "Framing"
  | "Private Booking"
  | "Birthday Party"
  | "Membership"
  | "Volunteering"
  | "CSP"
  | "Customer Art Work"
  | "Co-Working"
  | "Handmade Gift"
  | "Hiring"
  | "Atives"
  | "Woorkshop"
  | "Exhibition"
  | "Space"
  | "Store"
  | "Other";

export type LeadLabel = {
  _id: string;
  name: string;
  color: string;
};

export type LeadItem = {
  _id: string;
  leadId?: string;
  leadNumber?: number;
  leadPrefix?: string;
  name: string;
  phone?: string;
  email?: string;
  status: LeadStatus;
  source?: string;
  purpose?: string;
  enquiryType?: "" | "Space" | "Store";
  enquiryItem?: string;
  deadline?: string;
  reasonNote?: string;
  url?: string;
  attachments?: LeadAttachment[];
  date?: string;
  createdBy?: {
    m_staff_id?: string;
    m_staff_name?: string;
    m_staff_email?: string;
  };
  assignedTo?: {
    m_staff_id?: string;
    m_staff_name?: string;
    m_staff_email?: string;
  };
  createdAt?: string;
  updatedAt?: string;
  timeline?: LeadTimelineEvent[];
  labels?: LeadLabel[];
  labelIds?: string[];
  /** Present when a customer with this phone holds a membership. */
  membership?: LeadMembership | null;
};

export type LeadAttachment = {
  url: string;
  name?: string;
  mimeType?: string;
  size?: number;
};

export type LeadPayload = {
  name: string;
  phone?: string;
  email?: string;
  status?: LeadStatus;
  source?: string;
  purpose?: string;
  reasonNote?: string;
  url?: string;
  deadline?: string;
  attachments?: LeadAttachment[];
  attachmentFiles?: File[];
  createdBy?: {
    m_staff_id?: string;
    m_staff_name?: string;
    m_staff_email?: string;
  };
  assignedTo?: {
    m_staff_id?: string;
    m_staff_name?: string;
    m_staff_email?: string;
  } | null;
  labelIds?: string[];
};

export function leadPayloadToFormData(
  payload: Partial<LeadPayload>,
  files?: File[],
) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null || key === "attachmentFiles")
      continue;
    if (key === "assignedTo" || key === "createdBy" || key === "attachments" || key === "labelIds") {
      fd.append(key, JSON.stringify(value));
      continue;
    }
    fd.append(key, String(value));
  }
  if (files && files.length > 0) {
    files.forEach((file) => {
      fd.append("attachments", file);
    });
  }
  return fd;
}

export type GetLeadsParams = {
  fromDate?: string;
  toDate?: string;
  purpose?: string;
  status?: string;
  source?: string;
  assignedTo?: string;
  search?: string;
  leadId?: string;
  labels?: string;
};

export const handleGetLeads = async (
  params?: GetLeadsParams,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/api/lead", {
    params: {
      ...(params?.fromDate ? { fromDate: params.fromDate } : {}),
      ...(params?.toDate ? { toDate: params.toDate } : {}),
      ...(params?.purpose && params.purpose !== "all"
        ? { purpose: params.purpose }
        : {}),
      ...(params?.status && params.status !== "all"
        ? { status: params.status }
        : {}),
      ...(params?.source && params.source !== "all"
        ? { source: params.source }
        : {}),
      ...(params?.assignedTo && params.assignedTo !== "all"
        ? { assignedTo: params.assignedTo }
        : {}),
      ...(params?.search ? { search: params.search } : {}),
      ...(params?.leadId ? { leadId: params.leadId } : {}),
      ...(params?.labels ? { labels: params.labels } : {}),
    },
    signal,
  });
  return response.data;
};

export type LeadMembership = {
  label: string;
  planId: string;
  customerId: string;
  customerName?: string;
};

export const handleGetLeadLabels = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/api/lead/labels", { signal });
  return response.data as { success: boolean; labels: LeadLabel[] };
};

export const handleCreateLeadLabel = async (payload: { name: string; color: string }) => {
  const response = await axiosInstance.post("/api/lead/labels", payload);
  return response.data as { success: boolean; label: LeadLabel };
};

export const handleUpdateLeadLabel = async (
  id: string,
  payload: { name?: string; color?: string },
) => {
  const response = await axiosInstance.patch(`/api/lead/labels/${id}`, payload);
  return response.data as { success: boolean; label: LeadLabel };
};

export const handleDeleteLeadLabel = async (id: string) => {
  const response = await axiosInstance.delete(`/api/lead/labels/${id}`);
  return response.data;
};

export const handleGetLeadMembership = async (
  phone: string,
  signal?: AbortSignal,
): Promise<LeadMembership | null> => {
  const response = await axiosInstance.get("/api/lead/membership", {
    params: { phone },
    signal,
  });
  return response.data?.data ?? null;
};

export const handleGetLeadById = async (id: string, signal?: AbortSignal) => {
  const response = await axiosInstance.get(`/api/lead/${id}`, { signal });
  return response.data;
};

export const handleCreateLead = async (payload: LeadPayload | FormData) => {
  let body: LeadPayload | FormData = payload;
  let isFormData = payload instanceof FormData;

  if (!isFormData && (payload as LeadPayload).attachmentFiles?.length) {
    body = leadPayloadToFormData(
      payload as LeadPayload,
      (payload as LeadPayload).attachmentFiles,
    );
    isFormData = true;
  }

  const response = await axiosInstance.post("/api/lead", body, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return response.data;
};

export const handleUpdateLead = async (
  id: string,
  payload: Partial<LeadPayload> | FormData,
) => {
  let body: Partial<LeadPayload> | FormData = payload;
  let isFormData = payload instanceof FormData;

  if (!isFormData && (payload as LeadPayload).attachmentFiles?.length) {
    body = leadPayloadToFormData(
      payload as LeadPayload,
      (payload as LeadPayload).attachmentFiles,
    );
    isFormData = true;
  }

  const response = await axiosInstance.patch(`/api/lead/${id}`, body, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return response.data;
};

export const handleAddLeadTimeline = async (
  id: string,
  payload: {
    status: LeadStatus;
    note?: string;
    followUpAt?: string;
    reminderTime?: string;
  },
) => {
  const response = await axiosInstance.post(
    `/api/lead/${id}/timeline`,
    payload,
  );
  return response.data as {
    success: boolean;
    message?: string;
    data?: LeadItem;
  };
};

export const handleDeleteLead = async (id: string) => {
  const response = await axiosInstance.delete(`/api/lead/${id}`);
  return response.data;
};

export type ActivityChange = {
  field: string;
  oldValue: unknown;
  newValue: unknown;
};

export type ActivityItem = {
  _id: string;
  userId?: string | null;
  userName?: string;
  userEmail?: string;
  actorType?: "Admin" | "Staff" | "Customer" | "POS" | "System" | string;
  userRole?: string;
  action: string;
  module: string;
  description?: string;
  resourceId?: string;
  resourceName?: string;
  relatedName?: string;
  amount?: number | null;
  transactionType?: string;
  source?: string;
  resourceType?: string;
  method?: string;
  endpoint?: string;
  status?: "success" | "failure" | string;
  ipAddress?: string;
  requestId?: string;
  companyId?: string;
  changes?: ActivityChange[];
  metadata?: Record<string, unknown>;
  createdAt: string;
};

export type ActivityQuery = {
  page?: number;
  limit?: number;
  search?: string;
  module?: string;
  action?: string;
  userId?: string;
  status?: "" | "success" | "failure";
  source?: string;
  transactionType?: string;
  from?: string;
  to?: string;
  sort?: "newest" | "oldest";
};

const activityParams = (query: ActivityQuery, includePage: boolean) => {
  const params: Record<string, string | number> = {};
  if (includePage) {
    if (query.page) params.page = query.page;
    if (query.limit) params.limit = query.limit;
  }
  if (query.search) params.search = query.search;
  if (query.module) params.module = query.module;
  if (query.action) params.action = query.action;
  if (query.userId) params.userId = query.userId;
  if (query.status) params.status = query.status;
  if (query.source) params.source = query.source;
  if (query.transactionType) params.transactionType = query.transactionType;
  if (query.from) params.from = query.from;
  if (query.to) params.to = query.to;
  if (includePage && query.sort) params.sort = query.sort;
  return params;
};

export const handleGetActivityTimeline = async (
  query: ActivityQuery,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/api/activities/timeline", {
    signal,
    params: activityParams(query, true),
  });
  return response.data as {
    success: boolean;
    items: ActivityItem[];
    groups: { date: string; label: string; items: ActivityItem[] }[];
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

export const handleGetActivityStats = async (
  query: ActivityQuery,
  signal?: AbortSignal,
) => {
  const response = await axiosInstance.get("/api/activities/stats", {
    signal,
    params: activityParams(query, false),
  });
  return response.data as {
    success: boolean;
    stats: {
      total: number;
      today: number;
      activeUsers: number;
      created: number;
      updated: number;
      payments: number;
    };
  };
};

export const handleGetActivityUsers = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/api/activities/users", { signal });
  return response.data as {
    success: boolean;
    users: { _id: string; userName?: string; userEmail?: string }[];
  };
};

export const handleGetActivityModules = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/api/activities/modules", { signal });
  return response.data as { success: boolean; modules: string[] };
};

export type DriveFileKind = "image" | "video" | "sheet" | "doc" | "link";

export type DriveFileRecord = {
  _id: string;
  name: string;
  originalName: string;
  key: string;
  mimeType: string;
  size: number;
  kind: DriveFileKind;
  segment: string;
  tags?: string[];
  status: "pending" | "ready";
  uploadedBy?: { userId?: string | null; name?: string | null };
  viewUrl?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type DriveUploadUrlPayload = {
  fileName: string;
  mimeType: string;
  size: number;
  segment: string;
  tags?: string[];
  title?: string;
};

export const handleListDriveFiles = async (signal?: AbortSignal) => {
  const response = await axiosInstance.get("/api/drive", { signal });
  return response.data as { success: boolean; files: DriveFileRecord[] };
};

export const handleGetDriveFile = async (id: string) => {
  const response = await axiosInstance.get(`/api/drive/${id}`);
  return response.data as {
    success: boolean;
    message?: string;
    data: DriveFileRecord;
  };
};

export const handleCreateDriveUploadUrl = async (payload: DriveUploadUrlPayload) => {
  const response = await axiosInstance.post("/api/drive/upload-url", payload);
  return response.data as {
    success: boolean;
    fileId: string;
    key: string;
    uploadUrl: string;
    headers: { "Content-Type": string };
    message?: string;
  };
};

export const handleCompleteDriveUpload = async (id: string) => {
  const response = await axiosInstance.post(`/api/drive/${id}/complete`);
  return response.data as {
    success: boolean;
    file: DriveFileRecord;
    message?: string;
  };
};

export const handleDeleteDriveFile = async (id: string) => {
  const response = await axiosInstance.delete(`/api/drive/${id}`);
  return response.data as { success: boolean; message?: string };
};

/** PUT the file bytes straight to S3. Do not send this through axiosInstance. */
export const uploadFileToS3 = async (
  uploadUrl: string,
  file: File,
  contentType: string,
) => {
  let response: Response;
  try {
    response = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": contentType },
      body: file,
      credentials: "omit",
    });
  } catch {
    throw new Error(
      "Could not reach S3 from this site. Check the bucket CORS origins.",
    );
  }
  if (!response.ok) {
    throw new Error(`S3 upload failed (${response.status})`);
  }
};

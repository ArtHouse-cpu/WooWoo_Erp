import { createBrowserRouter, Navigate } from "react-router-dom";
import AuthRoute from "@/routes/AuthRoute";
import GuestRoute from "@/routes/GuestRoute";
import PermissionRoute from "@/routes/PermissionRoute";
import { LoginScreen, OtpScreen, SignUpScreen } from "@/features/auth";
import { HomeScreen } from "@/features/home";
import { NotfoundScreen } from "@/features/common";
import PublicGiftCard from "@/features/GiftCard/Pages/PublicGiftCard";
import {
  CreateNewMembershipScreen,
  CreateNewProductScreen,
  MembershipScreen,
  ProductScreen,
  ServiceScreen,
  ItemsListScreen,
} from "@/features/catalogue";
import {
  ManagePlanScreen,
  MembersAndPartnersScreen,
} from "@/features/membership";
import {
  CustomerScreen,
  CspScreen,
  HapScreen,
  CvpScreen,
  GuestScreen,
  PartnerScreen,
  VendorScreen,
  LeadScreen,
} from "@/features/network";
import {
  CreatePurchaseReturnScreen,
  CreatePurchaseScreen,
  DebitNoteScreen,
  InventoryScreen,
  InventoryTimelineScreen,
  PurchaseOrderScreen,
} from "@/features/purchase";
import {
  CreateInvoiceScreen,
  CreatePosScreen,
  CreateSalesReturnScreen,
  CreditNoteScreen,
  InvoiceScreen,
  PaymentScreen,
  PosScreen,
  QuotationScreen,
  CouponsScreen,
} from "@/features/sales";
import OffersAndDiscountsScreen from "@/features/marketing/offers-and-discounts/OffersAndDiscountsScreen";
import CreateQuotationScreen from "@/features/sales/pages/CreateQuotationScreen";
import CreateSubscriptionScreen from "@/features/sales/pages/CreateSubscriptionScreen";
import SubscriptionScreen from "@/features/sales/pages/SubscriptionScreen";
import PurchaseScreen from "@/features/purchase/pages/PurchaseScreen";
import CreatePurchaseOrderScreen from "@/features/purchase/pages/CreatePurchaseOrderScreen";
import { WalletScreen } from "@/features/wallet";
import { AffiliateSectionScreen } from "@/features/affiliate";
import { AccessScreen } from "@/features/access/components/pages";
import CreateSpacesScreen from "@/features/catalogue/pages/CreateSpacesScreen";
import CreateFoodScreen from "@/features/catalogue/pages/CreateFoodScreen";
import { FoodBill } from "@/features/foodbill";
import AnnouncementScreen from "@/features/announcement/announcementScreen";
import NotifyScreen from "@/features/notify/NotifyScreen";
import ExpenseScreen from "@/features/expenses/ExpenseScreen";
import StaffCommissionScreen from "@/features/commission/StaffCommissionScreen";
import SpaceBooking from "@/features/spacebook/SpaceBooking";
import AllBookings from "@/features/allbookings/AllBookings";
import GiftCard from "@/features/GiftCard/Pages/GiftCard";
import InventorypaymentsScreen from "@/features/purchase/pages/InventorypaymentsScreen";
import ExhibitionTable from "@/features/exhibition-table/ExhibitionTable";
import ExhibitorTable from "@/features/exhibitor/ExhibitorTable";
import BookingOverView from "@/features/BookingOverview/BookingOverView";
import ActivityTimelineScreen from "@/features/purchase/pages/ActivityTimelineScreen";
import InsightsAnalyticsScreen from "@/features/purchase/pages/InsightsAnalyticsScreen";
import DriveScreen from "@/features/drive/DriveScreen";
import {
  EventsDashboardPage,
  OrdersPage,
  AttendeesPage,
  CheckInPage,
  DiscountsPage,
  AnalyticsPage,
  EventSettingsPage,
} from "@/features/events";


const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, "") || undefined;

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthRoute />,
    children: [
      {
        element: <PermissionRoute />,
        children: [
          { index: true, element: <HomeScreen /> },
          { path: "products", element: <ProductScreen /> },
          { path: "items-list", element: <ItemsListScreen /> },
          { path: "services", element: <ServiceScreen /> },
          { path: "membership", element: <MembershipScreen /> },
          { path: "create-new-product", element: <CreateNewProductScreen /> },
          {
            path: "create-new-membership",
            element: <CreateNewMembershipScreen />,
          },
          { path: "vendors", element: <VendorScreen /> },
          { path: "customers", element: <CustomerScreen /> },
          { path: "csp", element: <CspScreen /> },
          { path: "hap", element: <HapScreen /> },
          { path: "cvp", element: <CvpScreen /> },
          { path: "leads", element: <LeadScreen /> },
          { path: "partners", element: <PartnerScreen /> },
          { path: "guests", element: <GuestScreen /> },
          { path: "purchase", element: <PurchaseScreen /> },
          { path: "purchase-orders", element: <PurchaseOrderScreen /> },
          { path: "create-purchase", element: <CreatePurchaseScreen /> },
          {
            path: "create-purchase-order",
            element: <CreatePurchaseOrderScreen />,
          },
          {
            path: "create-purchase-return",
            element: <CreatePurchaseReturnScreen />,
          },
          { path: "activity-timeline", element: <ActivityTimelineScreen/> },
          { path: "inventory", element: <InventoryScreen /> },
          { path: "inventory-timeline", element: <InventoryTimelineScreen /> },
          { path: "inventory-payments", element: <InventorypaymentsScreen /> },
          { path: "insights-analytics", element: <InsightsAnalyticsScreen/> },

          { path: "debit-notes", element: <DebitNoteScreen /> },
          { path: "pos", element: <PosScreen /> },
          { path: "subscriptions", element: <SubscriptionScreen /> },
          { path: "invoices", element: <InvoiceScreen /> },
          { path: "payments", element: <PaymentScreen /> },
          { path: "wallet", element: <WalletScreen /> },
          { path: "events", element: <EventsDashboardPage /> },
          { path: "events/orders", element: <OrdersPage /> },
          { path: "events/attendees", element: <AttendeesPage /> },
          { path: "events/check-in", element: <CheckInPage /> },
          { path: "events/discounts", element: <DiscountsPage /> },
          { path: "events/analytics", element: <AnalyticsPage /> },
          { path: "events/settings", element: <EventSettingsPage /> },
          { path: "exhibitiontable", element: <ExhibitionTable/> },
          { path: "exhibition", element: <ExhibitionTable/> },
          { path: "exhibitor", element: <ExhibitorTable/> },
          { path: "giftcard", element: <GiftCard /> },
          { path: "quotations", element: <QuotationScreen /> },
          { path: "create-quotation", element: <CreateQuotationScreen /> },
          { path: "creditnotes", element: <CreditNoteScreen /> },
          { path: "create-pos", element: <CreatePosScreen /> },
          { path: "create-invoice", element: <CreateInvoiceScreen /> },
          { path: "create-sales-return", element: <CreateSalesReturnScreen /> },
          {
            path: "create-subscription",
            element: <CreateSubscriptionScreen />,
          },
          { path: "manage-plans", element: <ManagePlanScreen /> },
          {
            path: "members-and-partners",
            element: <MembersAndPartnersScreen />,
          },
          { path: "Vendor list", element: <VendorScreen /> },
          { path: "coupons", element: <CouponsScreen /> },
          { path: "offers-and-discounts", element: <OffersAndDiscountsScreen /> },
          { path: "set-offers", element: <Navigate to="/offers-and-discounts" replace /> },
          { path: "buy-one-get-one", element: <Navigate to="/offers-and-discounts?tab=food" replace /> },
          { path: "affiliate-program", element: <AffiliateSectionScreen /> },
          { path: "access", element: <AccessScreen /> },
          { path: "spaces", element: <CreateSpacesScreen /> },
          { path: "foods", element: <CreateFoodScreen /> },
          { path: "foodBill", element: <FoodBill /> },
          { path: "announcements", element: <AnnouncementScreen /> },
          { path: "notify", element: <NotifyScreen /> },
          { path: "expenses", element: <ExpenseScreen /> },
          { path: "staffCommission", element: <StaffCommissionScreen /> },
          { path: "spaceBooking", element: <SpaceBooking /> },
          { path: "allBookings", element: <AllBookings /> },
          { path: "bookingOverView", element: <BookingOverView /> },
          { path: "drive", element: <DriveScreen /> },
        ],
      },
    ],
  },
  {
    path: "/login",
    element: (
      <GuestRoute>
        <LoginScreen />
      </GuestRoute>
    ),
  },
  {
    path: "/signup",
    element: (
      <GuestRoute>
        <SignUpScreen />
      </GuestRoute>
    ),
  },
  {
    path: "/otp",
    element: <OtpScreen />,
  },
  { path: "*", element: <NotfoundScreen /> },
  { path: "/g/:token", element: <PublicGiftCard /> },
], routerBasename ? { basename: routerBasename } : undefined);

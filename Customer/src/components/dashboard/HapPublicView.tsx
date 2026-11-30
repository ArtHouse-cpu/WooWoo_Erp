import { useState, useEffect } from "react";
import {
  IndianRupee,
  TrendingUp,
  Calendar,
  Play,
  X,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  UserPlus,
  Users,
  Gift,
  Activity,
  UtensilsCrossed,
  CheckCircle2,
  ShieldCheck,
  Zap,
  ArrowRight,
  Calculator,
  Crown,
  ShoppingCart,
  Utensils,
  Coins,
  SlidersHorizontal,
  Edit3,
  RotateCcw,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export type HapPublicViewProps = {
  asPage?: boolean;
  isJoined?: boolean;
  hapApplication?: any;
  onStartJoin?: () => void;
  onOpenDashboard?: () => void;
  illustrationComponent?: () => React.ReactNode;
};

type HapSubTab = "about" | "commissions" | "faqs";

interface CommissionCardData {
  key: string;
  label: string;
  value: string;
  icon: typeof UserPlus;
  border: string;
  cornerBlobTop: string;
  cornerBlobBottom: string;
  glowBg: string;
  squircleBg: string;
  squircleBorder: string;
  iconColor: string;
  sparkColor: string;
  pillBg: string;
  pillBorder: string;
  valueColor: string;
  oneLiner: string;
}

const COMMISSION_CARDS: CommissionCardData[] = [
  {
    key: "invite",
    label: "Signup Bonus",
    value: "₹10",
    icon: UserPlus,
    border: "border-purple-200",
    cornerBlobTop: "bg-purple-100/60",
    cornerBlobBottom: "bg-purple-100/70",
    glowBg: "bg-purple-400/20",
    squircleBg: "bg-gradient-to-b from-purple-100 to-purple-50",
    squircleBorder: "border-purple-200",
    iconColor: "text-purple-600",
    sparkColor: "text-purple-500",
    pillBg: "bg-purple-100/80",
    pillBorder: "border-purple-200/60",
    valueColor: "text-purple-700",
    oneLiner: "Instant bonus on friend registration",
  },
  {
    key: "membership",
    label: "Membership",
    value: "10%",
    icon: Users,
    border: "border-indigo-200",
    cornerBlobTop: "bg-indigo-100/60",
    cornerBlobBottom: "bg-indigo-100/70",
    glowBg: "bg-indigo-400/20",
    squircleBg: "bg-gradient-to-b from-indigo-100 to-indigo-50",
    squircleBorder: "border-indigo-200",
    iconColor: "text-indigo-600",
    sparkColor: "text-indigo-500",
    pillBg: "bg-indigo-100/80",
    pillBorder: "border-indigo-200/60",
    valueColor: "text-indigo-700",
    oneLiner: "Earn 10% on all memberships",
  },
  {
    key: "product",
    label: "Store Supplies",
    value: "2%",
    icon: Gift,
    border: "border-emerald-200",
    cornerBlobTop: "bg-emerald-100/60",
    cornerBlobBottom: "bg-emerald-100/70",
    glowBg: "bg-emerald-400/20",
    squircleBg: "bg-gradient-to-b from-emerald-100 to-emerald-50",
    squircleBorder: "border-emerald-200",
    iconColor: "text-emerald-600",
    sparkColor: "text-emerald-500",
    pillBg: "bg-emerald-100/80",
    pillBorder: "border-emerald-200/60",
    valueColor: "text-emerald-700",
    oneLiner: "Earn 2% on art supplies",
  },
  {
    key: "space",
    label: "Space Booking",
    value: "10%",
    icon: Calendar,
    border: "border-orange-200",
    cornerBlobTop: "bg-orange-100/60",
    cornerBlobBottom: "bg-orange-100/70",
    glowBg: "bg-orange-400/20",
    squircleBg: "bg-gradient-to-b from-orange-100 to-orange-50",
    squircleBorder: "border-orange-200",
    iconColor: "text-orange-600",
    sparkColor: "text-orange-500",
    pillBg: "bg-orange-100/80",
    pillBorder: "border-orange-200/60",
    valueColor: "text-orange-700",
    oneLiner: "Earn 10% on space bookings",
  },
  {
    key: "service",
    label: "Services",
    value: "5%",
    icon: Activity,
    border: "border-sky-200",
    cornerBlobTop: "bg-sky-100/60",
    cornerBlobBottom: "bg-sky-100/70",
    glowBg: "bg-sky-400/20",
    squircleBg: "bg-gradient-to-b from-sky-100 to-sky-50",
    squircleBorder: "border-sky-200",
    iconColor: "text-sky-600",
    sparkColor: "text-sky-500",
    pillBg: "bg-sky-100/80",
    pillBorder: "border-sky-200/60",
    valueColor: "text-sky-700",
    oneLiner: "Earn 5% on art services",
  },
  {
    key: "food",
    label: "Food Orders",
    value: "5%",
    icon: UtensilsCrossed,
    border: "border-rose-200",
    cornerBlobTop: "bg-rose-100/60",
    cornerBlobBottom: "bg-rose-100/70",
    glowBg: "bg-rose-400/20",
    squircleBg: "bg-gradient-to-b from-rose-100 to-rose-50",
    squircleBorder: "border-rose-200",
    iconColor: "text-rose-600",
    sparkColor: "text-rose-500",
    pillBg: "bg-rose-100/80",
    pillBorder: "border-rose-200/60",
    valueColor: "text-rose-700",
    oneLiner: "Earn 5% on cafe orders",
  },
];

interface VideoItem {
  id: string;
  title: string;
  duration: string;
  tag: string;
  description: string;
  image: string;
  videoSrc?: string;
}

const HAP_VIDEOS: VideoItem[] = [
  {
    id: "hap-v1",
    title: "Invite Friends & Earn Instant Rewards",
    duration: "0:45 min",
    tag: "REELS",
    description: "Share your invite link on WhatsApp to earn instantly.",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "hap-v2",
    title: "Monetize What You Already Have",
    duration: "1:10 min",
    tag: "CREATORS",
    description: "Creator tips on recommending Woo Woo spaces.",
    image:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "hap-v3",
    title: "Real-time Tracking & Weekly Payouts",
    duration: "0:55 min",
    tag: "PAYOUTS",
    description: "Commissions hit your bank every single Monday.",
    image:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "hap-v4",
    title: "Earn Up To 20% on Space Bookings",
    duration: "1:25 min",
    tag: "STUDIO",
    description: "Recommend workshop desks and private creative spaces.",
    image:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "hap-v5",
    title: "Art Cafe Dining & Store Supplies",
    duration: "0:40 min",
    tag: "COMMUNITY",
    description: "Earn commission on food orders and art supplies.",
    image:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80",
  },
];

interface FaqItem {
  question: string;
  answer: string;
}

const HAP_FAQS: FaqItem[] = [
  {
    question: "What is the House Affiliate Program (HAP)?",
    answer:
      "HAP is Woo Woo Art House's official affiliate partnership program. It allows creators, artists, art students, and community champions to earn unlimited commissions by recommending our art spaces, events, store supplies, food, and memberships.",
  },
  {
    question: "Is there any joining fee or upfront investment?",
    answer:
      "Zero investment! Joining HAP is 100% free forever. There are no registration charges, subscription costs, or hidden deductions.",
  },
  {
    question: "How do I share and track my referrals?",
    answer:
      "Once approved, you receive an exclusive referral link and unique invite code. When friends or followers click your link or register with your code, all their purchases and bookings are automatically credited to your affiliate wallet in real time.",
  },
  {
    question: "How much commission can I earn?",
    answer:
      "You earn up to 20% on space bookings and memberships, 5% on cafe food and art services, 2% on store supplies, plus an instant ₹10 signup bonus for every friend who creates an account. There is no upper limit on your earnings!",
  },
  {
    question: "When and how do I receive my commission payouts?",
    answer:
      "Affiliate payouts are processed on a weekly basis every Monday. Once your approved earnings reach the minimum withdrawal threshold of ₹2,000, funds are transferred directly into your bank account or via UPI.",
  },
  {
    question: "Do I need a large social media following to join?",
    answer:
      "Not at all! Anyone with a genuine network—whether you are an art student sharing with classmates, a creator, a tutor, or an enthusiast—can join and monetize their connections.",
  },
];

export function HapPublicView({
  asPage = false,
  isJoined = false,
  hapApplication,
  onOpenDashboard,
  illustrationComponent,
}: HapPublicViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<HapSubTab>("about");
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  // Earning Calculator Modal State
  const [showCalculatorModal, setShowCalculatorModal] = useState<boolean>(false);
  const [calcInputMode, setCalcInputMode] = useState<"presets" | "custom">("presets");
  const [calcSignups, setCalcSignups] = useState<number>(25);
  const [calcMembership, setCalcMembership] = useState<number>(50000);
  const [calcSupplies, setCalcSupplies] = useState<number>(100000);
  const [calcFood, setCalcFood] = useState<number>(25000);
  const [calcSpace, setCalcSpace] = useState<number>(75000);

  const resetCalculator = () => {
    setCalcSignups(25);
    setCalcMembership(50000);
    setCalcSupplies(100000);
    setCalcFood(25000);
    setCalcSpace(75000);
  };

  // Total Payout Calculation (matching commission model)
  // Signup: ₹10/signup, Membership: 10%, Supplies: 2%, Food: 5%, Space: 10%
  const totalPayout = Math.round(
    calcSignups * 10 +
    calcMembership * 0.10 +
    calcSupplies * 0.02 +
    calcFood * 0.05 +
    calcSpace * 0.10
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowCalculatorModal(false);
    };
    if (showCalculatorModal) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showCalculatorModal]);

  return (
    <div className="space-y-4 text-left">
      {/* 0. Member banner if already joined */}
      {isJoined && (
        <div
          className={`mx-4 sm:mx-5 rounded-2xl border border-purple-200 bg-purple-50/70 p-3 flex items-center justify-between gap-3 ${
            asPage ? "md:mx-6" : ""
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#7C3AED] text-white shrink-0">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-black text-slate-900 leading-tight truncate">
                You are an approved HAP Affiliate
              </p>
              <p className="text-[10px] font-semibold text-slate-500 truncate">
                Track clicks, commissions &amp; weekly payouts
              </p>
            </div>
          </div>
          {onOpenDashboard && (
            <button
              type="button"
              onClick={onOpenDashboard}
              className="py-1.5 px-3 rounded-xl bg-[#7C3AED] text-white text-[11px] font-extrabold hover:bg-[#6D28D9] transition shrink-0 cursor-pointer shadow-xs"
            >
              Open Dashboard
            </button>
          )}
        </div>
      )}

      {/* 1. Status Notice if under review or rejected */}
      {hapApplication?.status === "under_review" || hapApplication?.status === "rejected" ? (
        <div
          className={`mx-4 sm:mx-5 rounded-2xl border px-3.5 py-3 text-left ${
            hapApplication.status === "rejected"
              ? "border-rose-200 bg-rose-50"
              : "border-amber-200 bg-amber-50"
          }`}
        >
          <span className="inline-flex rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-slate-700">
            {hapApplication.status === "rejected" ? "Rejected" : "Waiting for approval"}
          </span>
          <p className="mt-2 text-[12px] font-semibold leading-relaxed text-slate-700">
            {hapApplication.status === "rejected"
              ? hapApplication.rejectionReason?.trim() ||
                "No reason was provided. You can reach out to our team."
              : "Your HAP application is currently under review. Payouts and full dashboard activate upon approval."}
          </p>
        </div>
      ) : null}

      {/* 2. Top 3 Highlight Cards (Zero Investment, 20% Commission, Weekly Payout) */}
      <div className={`grid grid-cols-3 gap-2 sm:gap-3 px-4 sm:px-5 ${asPage ? "md:gap-4 md:px-6" : ""}`}>
        {/* Card 1: Zero Investment */}
        <div className="flex flex-col items-center justify-center p-2.5 sm:p-3.5 rounded-2xl bg-[#F5F3FF] border border-[#EDE9FE] text-center min-w-0 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#EDE9FE] text-[#7C3AED] mb-2 shrink-0">
            <IndianRupee className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.5} />
          </div>
          <div className="w-full text-center text-[10.5px] sm:text-[13px] font-black text-slate-900 leading-tight whitespace-nowrap tracking-tight">
            Zero Investment
          </div>
          <div className="mt-1 text-[7.5px] sm:text-[9px] font-bold text-slate-500 leading-tight">
            Start free with no joining fee
          </div>
        </div>

        {/* Card 2: 20% Commission (upto) */}
        <div className="flex flex-col items-center justify-center p-2.5 sm:p-3.5 rounded-2xl bg-[#F0FDF4] border border-[#DCFCE7] text-center min-w-0 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#DCFCE7] text-[#16A34A] mb-2 shrink-0">
            <TrendingUp className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.5} />
          </div>
          <div className="w-full text-center text-[10px] sm:text-[12.5px] font-black text-slate-900 leading-tight whitespace-nowrap tracking-tight">
            20% Commission
          </div>
          <div className="mt-1 text-[7.5px] sm:text-[9px] font-bold text-slate-500 leading-tight">
            Earn up to 20% on bookings
          </div>
        </div>

        {/* Card 3: Weekly Payout */}
        <div className="flex flex-col items-center justify-center p-2.5 sm:p-3.5 rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] text-center min-w-0 shadow-2xs hover:shadow-xs transition-shadow">
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB] mb-2 shrink-0">
            <Calendar className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.5} />
          </div>
          <div className="w-full text-center text-[10.5px] sm:text-[13px] font-black text-slate-900 leading-tight whitespace-nowrap tracking-tight">
            Weekly Payout
          </div>
          <div className="mt-1 text-[7.5px] sm:text-[9px] font-bold text-slate-500 leading-tight">
            Get paid directly every single week
          </div>
        </div>
      </div>

      {/* 3. Internal Tabs: About | Commissions cards | FAQs */}
      <div className={`px-4 sm:px-5 ${asPage ? "md:px-6" : ""}`}>
        <div className="flex items-center p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80 gap-1">
          <button
            type="button"
            onClick={() => setActiveSubTab("about")}
            className={`flex-1 py-2 px-2.5 rounded-xl text-center text-[11.5px] sm:text-[13px] font-extrabold transition-all cursor-pointer ${
              activeSubTab === "about"
                ? "bg-[#7C3AED] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("commissions")}
            className={`flex-1 py-2 px-2.5 rounded-xl text-center text-[11.5px] sm:text-[13px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === "commissions"
                ? "bg-[#7C3AED] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            Commissions 
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("faqs")}
            className={`flex-1 py-2 px-2.5 rounded-xl text-center text-[11.5px] sm:text-[13px] font-extrabold transition-all cursor-pointer ${
              activeSubTab === "faqs"
                ? "bg-[#7C3AED] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
            }`}
          >
            FAQs
          </button>
        </div>
      </div>

      {/* 4. Tab Content Rendering */}
      {/* ================= TAB 1: ABOUT ================= */}
      {activeSubTab === "about" && (
        <div className="space-y-4">
          {/* Main Program Card as requested */}
          <div
            className={`mx-4 sm:mx-5 p-4 sm:p-5 rounded-[24px] border bg-[#FAFBFD] relative overflow-hidden text-left shadow-2xs border-slate-100 ${
              asPage ? "md:mx-6 md:p-6" : ""
            }`}
          >
            <div className="flex justify-between items-start gap-4 mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center text-[12px] font-black h-6 w-6 rounded-lg leading-none bg-[#7C3AED] text-white">
                    02
                  </span>
                  <h4 className="text-[16px] sm:text-[18px] font-black text-slate-900 leading-none">
                    House Affiliate Program
                  </h4>
                </div>
                <p className="mt-3.5 text-[12px] sm:text-[13px] font-bold text-slate-600 leading-relaxed max-w-[85%]">
                  Invite, engage &amp; earn! Promote WOO WOO Art House and earn unlimited commission on every activity.
                </p>
              </div>

              {illustrationComponent ? illustrationComponent() : null}
            </div>

            {/* Features Strip: Zero Investment | Earn Unlimited | Monetize Network */}
            <div className="border-t border-slate-100 pt-3.5 flex justify-between items-center gap-1 sm:gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0 justify-center">
                <div className="h-7 w-7 rounded-full bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
                  <IndianRupee className="h-3.5 w-3.5" strokeWidth={2.4} />
                </div>
                <span className="text-[10px] sm:text-[12px] font-black text-slate-800 leading-tight">
                  Zero Investment
                </span>
              </div>

              <div className="h-5 w-[1px] bg-slate-200 shrink-0" />

              <div className="flex items-center gap-2 flex-1 min-w-0 justify-center">
                <div className="h-7 w-7 rounded-full bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
                  <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.4} />
                </div>
                <span className="text-[10px] sm:text-[12px] font-black text-slate-800 leading-tight">
                  Earn Unlimited
                </span>
              </div>

              <div className="h-5 w-[1px] bg-slate-200 shrink-0" />

              <div className="flex items-center gap-2 flex-1 min-w-0 justify-center">
                <div className="h-7 w-7 rounded-full bg-[#7C3AED] text-white flex items-center justify-center shrink-0">
                  <Users className="h-3.5 w-3.5" strokeWidth={2.4} />
                </div>
                <span className="text-[10px] sm:text-[12px] font-black text-slate-800 leading-tight">
                  Monetize Network
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: COMMISSIONS CARDS ================= */}
      {activeSubTab === "commissions" && (
        <section className={`px-4 sm:px-5 ${asPage ? "md:px-6" : ""}`}>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h4 className="text-[14px] sm:text-[16px] font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>Commission Rates</span>
                <HelpCircle className="h-4 w-4 text-slate-400" />
              </h4>
            
            </div>
            <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[10px] font-extrabold text-[#7C3AED] border border-purple-200/70">
              6 Ways to Earn
            </span>
          </div>

          {/* Commission Cards in colorful 3-column ratio with mockup styling */}
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
            {COMMISSION_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.key}
                  className={`relative overflow-hidden rounded-2xl sm:rounded-[24px] border ${card.border} bg-white p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-between shadow-2xs hover:shadow-xs transition-all group min-w-0`}
                >
                  {/* Decorative Corner Bleed Circles */}
                  <div className={`absolute -top-6 -left-6 w-16 h-16 sm:w-20 sm:h-20 rounded-full ${card.cornerBlobTop} pointer-events-none`} />
                  <div className={`absolute -bottom-6 -right-6 w-16 h-16 sm:w-20 sm:h-20 rounded-full ${card.cornerBlobBottom} pointer-events-none`} />

                  {/* Centered Squircle with Icon & Radiating Spark Rays */}
                  <div className="relative mb-1 sm:mb-1.5 z-10">
                    {/* Soft diffuse glow behind squircle */}
                    <div className={`absolute inset-0 rounded-xl sm:rounded-2xl ${card.glowBg} blur-sm scale-95 pointer-events-none`} />

                    <div className={`relative w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl ${card.squircleBg} border ${card.squircleBorder} flex items-center justify-center ${card.iconColor} shadow-xs`}>
                      <Icon className="h-4.5 w-4.5 sm:h-5.5 sm:w-5.5" strokeWidth={2.3} />

                      {/* Radiating 3-ray spark at top-right */}
                      <svg
                        className={`absolute -top-1 -right-1.5 w-3.5 h-3.5 sm:w-4 sm:h-4 ${card.sparkColor} pointer-events-none`}
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                      >
                        <line x1="6" y1="14" x2="8" y2="6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                        <line x1="9" y1="13" x2="16" y2="7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                        <line x1="10" y1="15" x2="17" y2="15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>

                  {/* Card Title */}
                  <h5 className="text-[11px] sm:text-[13px] font-black text-[#0F172A] tracking-tight leading-tight mt-1 mb-0.5 truncate w-full z-10">
                    {card.label}
                  </h5>

                  {/* Highlighted Value Pill Capsule */}
                  <div className={`my-1 sm:my-1.5 inline-flex items-center justify-center rounded-full ${card.pillBg} px-3 py-0.5 sm:px-4 sm:py-1 border ${card.pillBorder} shadow-2xs z-10 max-w-full`}>
                    <span className={`text-[15px] sm:text-[18px] font-black tracking-tight ${card.valueColor} leading-none`}>
                      {card.value}
                    </span>
                  </div>

                  {/* Brief Description Text */}
                  <p className="text-[8.5px] sm:text-[10px] font-semibold text-[#64748B] leading-tight text-center z-10 line-clamp-2">
                    {card.oneLiner}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Calculate My Earning Button */}
          <div className="mt-3 sm:mt-3.5">
            <button
              type="button"
              onClick={() => setShowCalculatorModal(true)}
              className="w-full flex items-center justify-between p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-purple-600 to-indigo-600 text-white shadow-sm hover:shadow-md active:scale-[0.99] transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shrink-0 shadow-2xs">
                  <Calculator className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                </div>
                <div className="text-left">
                  <span className="block text-[13px] sm:text-[14px] font-black tracking-tight leading-tight">
                    Calculate My Earning
                  </span>
                  <span className="block text-[10px] sm:text-[11px] font-medium text-purple-100/90 leading-tight">
                    Simulate your referrals &amp; bank payouts in real time
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold text-white shrink-0">
                <span>Try Calculator</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          </div>

          {/* Transparent Commission Policy Highlights */}
          <div className="mt-3.5 rounded-2xl border border-slate-100 bg-[#FAFBFD] p-3.5 sm:p-4 text-left">
            <h5 className="text-[12.5px] font-black text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
              <span>Affiliate Payout &amp; Commission Guidelines</span>
            </h5>
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-medium text-slate-600">
              <div className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Weekly Payouts:</strong> Released every Monday for balances reaching ₹2,000 threshold.
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Direct Transfer:</strong> Instant transfers via verified UPI or NEFT/IMPS Bank account.
                </span>
              </div>
              <div className="flex items-start gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Real-Time Attribution:</strong> Real-time tracking of visits, signups &amp; purchases.
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= TAB 3: FAQS ================= */}
      {activeSubTab === "faqs" && (
        <section className={`px-4 sm:px-5 ${asPage ? "md:px-6" : ""}`}>
          <div className="mb-3">
            <h4 className="text-[15px] sm:text-[16px] font-black text-slate-900 tracking-tight">
              Frequently Asked Questions (FAQs)
            </h4>
            
          </div>

          <div className="space-y-2">
            {HAP_FAQS.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 p-3.5 sm:p-4 text-left transition hover:bg-slate-50 cursor-pointer"
                  >
                    <span className="text-[12.5px] sm:text-[13.5px] font-extrabold text-slate-900">
                      {faq.question}
                    </span>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="border-t border-slate-100 px-3.5 pb-3.5 pt-2 sm:px-4 sm:pb-4 text-[11.5px] sm:text-[12.5px] font-medium text-slate-600 leading-relaxed">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. How It Works (Diagram matching Commission Cards size ratio with Connecting Arrows) */}
      <section className={`px-4 sm:px-5 ${asPage ? "md:px-6" : ""}`}>
        <div className="mb-2.5 flex items-center justify-between">
          <div>
            <h4 className="text-[13.5px] sm:text-[15px] font-black text-slate-900 tracking-tight">
              How It Works
            </h4>
            {/* <p className="text-[10.5px] sm:text-[11.5px] font-medium text-slate-500">
              Earn unlimited income in 3 simple steps
            </p> */}
          </div>
          <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[10px] font-extrabold text-[#7C3AED] border border-purple-200/70">
            Simple 3-Step Process
          </span>
        </div>

        {/* Side-Scrollable Row matching Commission Cards size ratio with Clearly Visible Connecting Arrows */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 overflow-x-auto scrollbar-none pb-2 pt-1 px-1 snap-x snap-mandatory">
          {/* Step 1 Card */}
          <div className="relative overflow-hidden rounded-2xl sm:rounded-[24px] border border-purple-200 bg-white p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-start shadow-2xs hover:shadow-xs transition-all group shrink-0 snap-start w-[140px] min-[390px]:w-[150px] sm:w-[175px] md:w-[190px] min-h-[160px] sm:min-h-[185px]">
            {/* Soft decorative background circles */}
            <div className="absolute -top-6 -left-6 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-purple-100/55 pointer-events-none" />
            <div className="absolute -bottom-6 -right-6 w-18 h-18 sm:w-22 sm:h-22 rounded-full bg-purple-100/65 pointer-events-none" />

            {/* Top-left step badge */}
            <div className="w-full flex items-start justify-start z-10">
              <span className="flex items-center justify-center rounded-full bg-[#7C3AED] px-2 py-0.5 text-[8.5px] sm:text-[10px] font-black text-white shadow-2xs leading-none">
                01
              </span>
            </div>

            {/* 3D Megaphone Graphic (increased by size 2) */}
            <div className="relative my-1 sm:my-1.5 h-14 sm:h-16 w-20 sm:w-24 flex items-center justify-center z-10">
              <div className="absolute bottom-0 inset-x-2 h-2.5 sm:h-3 bg-purple-900/10 rounded-full blur-xs" />
              <svg viewBox="0 0 100 80" className="w-16 h-12 sm:w-20 sm:h-15 drop-shadow-sm" aria-hidden="true">
                <defs>
                  <linearGradient id="coneGradSm" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="60%" stopColor="#EDE9FE" />
                    <stop offset="100%" stopColor="#DDD6FE" />
                  </linearGradient>
                  <linearGradient id="purpleBodySm" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#6D28D9" />
                  </linearGradient>
                  <linearGradient id="purpleDarkSm" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6D28D9" />
                    <stop offset="100%" stopColor="#4C1D95" />
                  </linearGradient>
                </defs>

                <path d="M42 42 L36 60 Q34 66 40 68 L44 69 Q49 70 51 64 L53 47 Z" fill="url(#purpleDarkSm)" />
                <rect x="22" y="27" width="18" height="24" rx="9" fill="url(#purpleBodySm)" transform="rotate(-18 31 39)" />
                <path d="M34 26 L68 14 Q74 27 72 44 L38 46 Z" fill="url(#coneGradSm)" />
                <ellipse cx="69" cy="29" rx="6" ry="16" fill="url(#purpleBodySm)" transform="rotate(18 69 29)" />
                <ellipse cx="68" cy="29" rx="3.5" ry="12" fill="#5B21B6" transform="rotate(18 68 29)" />

                <line x1="77" y1="16" x2="84" y2="10" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
                <line x1="82" y1="26" x2="90" y2="24" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
                <line x1="79" y1="37" x2="86" y2="40" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>

            {/* Title & Subtitle (Just below the inner icon) */}
            <div className="z-10 w-full mt-1 sm:mt-1.5">
              <h5 className="text-[11.5px] sm:text-[13px] font-black text-[#0F172A] tracking-tight leading-tight mb-0.5 truncate w-full">
                1. Promote &amp; Refer
              </h5>
              <p className="text-[9px] sm:text-[10px] font-semibold text-[#64748B] leading-tight text-center">
                Share your unique link.
              </p>
            </div>
          </div>

          {/* Clearly Visible Connecting Arrow 1 */}
          <div className="shrink-0 flex items-center justify-center px-1">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F3E8FF] border border-purple-200/90 flex items-center justify-center text-[#7C3AED] shadow-2xs">
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.8]" />
            </div>
          </div>

          {/* Card 2: 2. Earn */}
          <div className="relative overflow-hidden rounded-2xl sm:rounded-[24px] border border-emerald-200 bg-white p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-start shadow-2xs hover:shadow-xs transition-all group shrink-0 snap-start w-[140px] min-[390px]:w-[150px] sm:w-[175px] md:w-[190px] min-h-[160px] sm:min-h-[185px]">
            {/* Soft decorative background circles */}
            <div className="absolute -top-6 -left-6 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-100/55 pointer-events-none" />
            <div className="absolute -bottom-6 -right-6 w-18 h-18 sm:w-22 sm:h-22 rounded-full bg-emerald-100/65 pointer-events-none" />

            {/* Top-left step badge */}
            <div className="w-full flex items-start justify-start z-10">
              <span className="flex items-center justify-center rounded-full bg-[#10B981] px-2 py-0.5 text-[8.5px] sm:text-[10px] font-black text-white shadow-2xs leading-none">
                02
              </span>
            </div>

            {/* 3D Stack of Golden Coins Graphic (increased by size 2) */}
            <div className="relative my-1 sm:my-1.5 h-14 sm:h-16 w-20 sm:w-24 flex items-center justify-center z-10">
              <div className="absolute bottom-0 inset-x-2 h-2.5 sm:h-3 bg-amber-950/10 rounded-full blur-xs" />
              <svg viewBox="0 0 100 80" className="w-16 h-12 sm:w-20 sm:h-15 drop-shadow-sm" aria-hidden="true">
                <defs>
                  <linearGradient id="goldLightSm" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FEF08A" />
                    <stop offset="50%" stopColor="#FBBF24" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                  <linearGradient id="goldEdgeSm" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                </defs>

                <path d="M30 46 L30 52 Q44 60 58 52 L58 46 Q44 54 30 46 Z" fill="url(#goldEdgeSm)" />
                <ellipse cx="44" cy="46" rx="14" ry="5.5" fill="url(#goldLightSm)" />

                <path d="M30 38 L30 44 Q44 52 58 44 L58 38 Q44 46 30 38 Z" fill="url(#goldEdgeSm)" />
                <ellipse cx="44" cy="38" rx="14" ry="5.5" fill="url(#goldLightSm)" />

                <path d="M30 30 L30 36 Q44 44 58 36 L58 30 Q44 38 30 30 Z" fill="url(#goldEdgeSm)" />
                <ellipse cx="44" cy="30" rx="14" ry="5.5" fill="url(#goldLightSm)" />

                <path d="M48 37 L51 35 A16 16 0 0 1 73 59 L70 61 A16 16 0 0 1 48 37 Z" fill="url(#goldEdgeSm)" />
                <circle cx="59" cy="48" r="15" fill="url(#goldLightSm)" stroke="#D97706" strokeWidth="1" />
                <circle cx="59" cy="48" r="12.5" fill="none" stroke="#FDE68A" strokeWidth="0.8" opacity="0.8" />
                <path
                  d="M59 40.5 L61.5 45.5 L67 46.2 L63 50.1 L64 55.5 L59 52.8 L54 55.5 L55 50.1 L51 46.2 L56.5 45.5 Z"
                  fill="#D97706"
                  opacity="0.9"
                />

                <line x1="72" y1="18" x2="70" y2="12" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
                <line x1="78" y1="20" x2="84" y2="16" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>

            {/* Title & Subtitle (Just below the inner icon) */}
            <div className="z-10 w-full mt-1 sm:mt-1.5">
              <h5 className="text-[11.5px] sm:text-[13px] font-black text-[#0F172A] tracking-tight leading-tight mb-0.5 truncate w-full">
                2. Earn
              </h5>
              <p className="text-[9px] sm:text-[10px] font-semibold text-[#64748B] leading-tight text-center">
                Get commission on referrals.
              </p>
            </div>
          </div>

          {/* Clearly Visible Connecting Arrow 2 */}
          <div className="shrink-0 flex items-center justify-center px-1">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F3E8FF] border border-purple-200/90 flex items-center justify-center text-[#7C3AED] shadow-2xs">
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.8]" />
            </div>
          </div>

          {/* Card 3: 3. Get Paid */}
          <div className="relative overflow-hidden rounded-2xl sm:rounded-[24px] border border-blue-200 bg-white p-2.5 sm:p-3.5 flex flex-col items-center text-center justify-start shadow-2xs hover:shadow-xs transition-all group shrink-0 snap-start w-[140px] min-[390px]:w-[150px] sm:w-[175px] md:w-[190px] min-h-[160px] sm:min-h-[185px]">
            {/* Soft decorative background circles */}
            <div className="absolute -top-6 -left-6 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-100/55 pointer-events-none" />
            <div className="absolute -bottom-6 -right-6 w-18 h-18 sm:w-22 sm:h-22 rounded-full bg-blue-100/65 pointer-events-none" />

            {/* Top-left step badge */}
            <div className="w-full flex items-start justify-start z-10">
              <span className="flex items-center justify-center rounded-full bg-[#2563EB] px-2 py-0.5 text-[8.5px] sm:text-[10px] font-black text-white shadow-2xs leading-none">
                03
              </span>
            </div>

            {/* 3D Blue Wallet Graphic (increased by size 2) */}
            <div className="relative my-1 sm:my-1.5 h-14 sm:h-16 w-20 sm:w-24 flex items-center justify-center z-10">
              <div className="absolute bottom-0 inset-x-2 h-2.5 sm:h-3 bg-blue-950/10 rounded-full blur-xs" />
              <svg viewBox="0 0 100 80" className="w-16 h-12 sm:w-20 sm:h-15 drop-shadow-sm" aria-hidden="true">
                <defs>
                  <linearGradient id="walletGradSm" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="70%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#1D4ED8" />
                  </linearGradient>
                  <linearGradient id="walletTabSm" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#1E40AF" />
                  </linearGradient>
                  <linearGradient id="goldCoinWalletSm" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FEF08A" />
                    <stop offset="60%" stopColor="#F59E0B" />
                    <stop offset="100%" stopColor="#D97706" />
                  </linearGradient>
                </defs>

                <circle cx="56" cy="27" r="14" fill="url(#goldCoinWalletSm)" />
                <path
                  d="M56 20 L57.5 24 L61.5 24.5 L58.5 27.5 L59.5 31.5 L56 29.5 L52.5 31.5 L53.5 27.5 L50.5 24.5 L54.5 24 Z"
                  fill="#D97706"
                  opacity="0.9"
                />

                <rect x="25" y="32" width="50" height="34" rx="10" fill="url(#walletGradSm)" />
                <path d="M28 36 Q50 39 72 36" stroke="#93C5FD" strokeWidth="1.5" fill="none" opacity="0.6" />

                <path d="M62 42 H76 Q81 42 81 47 Q81 52 76 52 H62 Z" fill="url(#walletTabSm)" />
                <circle cx="74" cy="47" r="3" fill="#FBBF24" />
                <circle cx="74" cy="47" r="1.5" fill="#D97706" />

                <line x1="77" y1="18" x2="81" y2="13" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
                <line x1="83" y1="26" x2="89" y2="23" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>

            {/* Title & Subtitle (Just below the inner icon) */}
            <div className="z-10 w-full mt-1 sm:mt-1.5">
              <h5 className="text-[11.5px] sm:text-[13px] font-black text-[#0F172A] tracking-tight leading-tight mb-0.5 truncate w-full">
                3. Get Paid
              </h5>
              <p className="text-[9px] sm:text-[10px] font-semibold text-[#64748B] leading-tight text-center">
                Payouts direct to account.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Videos & Walkthroughs Section (Side Scrollable Instagram Portrait Reels) */}
      <section className={`px-4 sm:px-5 ${asPage ? "md:px-6" : ""}`}>
        <div className="mb-2.5 flex items-center justify-between">
          <div>
            <h4 className="text-[13.5px] sm:text-[15px] font-black text-slate-900 tracking-tight">
              Videos &amp; Walkthroughs
            </h4>
            {/* <p className="text-[10.5px] sm:text-[11.5px] font-medium text-slate-500">
              Watch quick reels on maximizing your affiliate income
            </p> */}
          </div>
          <span className="flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-[10px] font-extrabold text-[#7C3AED] border border-purple-200/70">
            <Play className="h-2.5 w-2.5 fill-[#7C3AED] text-[#7C3AED]" />
            <span>Watch Reels</span>
          </span>
        </div>

        {/* Side Scrollable Portrait Reel Cards */}
        <div className="flex gap-3 overflow-x-auto scrollbar-none pb-2 pt-1 px-0.5 snap-x snap-mandatory">
          {HAP_VIDEOS.map((video) => (
            <div
              key={video.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedVideo(video)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setSelectedVideo(video);
              }}
              className="w-[130px] min-[380px]:w-[145px] sm:w-[170px] aspect-[9/16] shrink-0 snap-start relative overflow-hidden rounded-[20px] bg-slate-950 shadow-md hover:shadow-xl transition-all cursor-pointer group border border-slate-200/70 select-none text-left"
            >
              {/* Portrait Background Image */}
              <img
                src={video.image}
                alt={video.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
              />

              {/* Instagram-style Gradient Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/45 pointer-events-none" />

              {/* Top Meta Tags */}
              <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none z-10">
                <span className="rounded-md bg-white/20 backdrop-blur-md px-1.5 py-0.5 text-[8px] font-black text-white tracking-wider uppercase border border-white/25">
                  {video.tag}
                </span>
                <span className="rounded-md bg-black/50 backdrop-blur-md px-1.5 py-0.5 text-[8px] font-bold text-white tracking-wider">
                  {video.duration}
                </span>
              </div>

              {/* Center Translucent Glass Play Button */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/25 border border-white/45 text-white shadow-xl backdrop-blur-md group-hover:scale-110 group-active:scale-95 transition-transform">
                  <Play className="h-4 w-4 sm:h-5 sm:w-5 fill-white ml-0.5 text-white" />
                </div>
              </div>

              {/* Bottom Caption Overlay */}
              <div className="absolute bottom-0 inset-x-0 p-2.5 sm:p-3 pointer-events-none z-10">
                <h5 className="text-[11.5px] sm:text-[13px] font-black text-white leading-tight drop-shadow-md line-clamp-2">
                  {video.title}
                </h5>
                <p className="mt-1 text-[9.5px] sm:text-[10.5px] font-medium text-white/80 line-clamp-1 leading-snug drop-shadow-xs">
                  {video.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Video Modal Player */}
      <AnimatePresence>
        {selectedVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg rounded-3xl bg-white overflow-hidden shadow-2xl text-left border border-slate-100"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b border-slate-100">
                <div className="min-w-0 pr-3">
                  <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[9px] font-extrabold text-[#7C3AED]">
                    {selectedVideo.tag} · {selectedVideo.duration}
                  </span>
                  <h4 className="mt-1 truncate text-sm sm:text-base font-black text-slate-900">
                    {selectedVideo.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedVideo(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Video Player Area */}
              <div className="relative aspect-video w-full bg-slate-900 flex items-center justify-center overflow-hidden">
                <img
                  src={selectedVideo.image}
                  alt={selectedVideo.title}
                  className="h-full w-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#7C3AED] text-white shadow-lg animate-pulse">
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Playing Video Preview</p>
                      <p className="text-[10px] text-white/70">
                        Woo Woo Art House Affiliate Community Series
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Video Description */}
              <div className="p-4 bg-slate-50">
                <p className="text-xs font-medium text-slate-600 leading-relaxed">
                  {selectedVideo.description}
                </p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Zap className="h-3 w-3 text-amber-500" />
                    Join HAP to unlock exclusive affiliate webinars
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedVideo(null)}
                    className="py-1 px-3 rounded-lg bg-[#7C3AED] text-white font-extrabold text-xs"
                  >
                    Got it
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= BOTTOM SHEET: MY EARNING CALCULATOR MODAL ================= */}
      <AnimatePresence>
        {showCalculatorModal && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-xs p-0 sm:p-4"
            onClick={() => setShowCalculatorModal(false)}
          >
            <motion.div
              initial={{ y: "100%", opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] bg-white p-5 sm:p-6 shadow-2xl border border-slate-100 max-h-[92vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Handle Bar (Top Center) */}
              <div className="w-12 h-1.5 rounded-full bg-slate-300 mx-auto -mt-1 mb-4" />

              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] border border-purple-200/90 flex items-center justify-center text-[#7C3AED] shadow-2xs shrink-0">
                    <Calculator className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <div>
                    <h3 className="text-[17px] sm:text-[18px] font-black text-slate-900 tracking-tight leading-tight">
                      My Earning Calculator
                    </h3>
                    <p className="text-[11.5px] sm:text-[12px] font-medium text-slate-500 leading-snug mt-0.5">
                      Estimate your earnings from referrals and their activities —{" "}
                      <span className="font-extrabold text-[#7C3AED]">forever.</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCalculatorModal(false)}
                  className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition shrink-0 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>

              {/* Mode Switcher: Presets vs Direct Input */}
              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="flex-1 flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setCalcInputMode("presets")}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-[12px] font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      calcInputMode === "presets"
                        ? "bg-white text-slate-900 shadow-2xs border border-slate-200/50"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>Quick Presets</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalcInputMode("custom")}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-[12px] font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      calcInputMode === "custom"
                        ? "bg-white text-[#7C3AED] shadow-2xs border border-purple-200/50"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Type Custom Value</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={resetCalculator}
                  title="Reset to default values"
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition flex items-center gap-1 text-[11px] font-bold shrink-0 cursor-pointer border border-slate-200/80"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </div>

              {/* Calculator Rows */}
              <div className="mt-4 space-y-1 divide-y divide-slate-100/90">
                {/* 1. Signup */}
                <div className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#FAF5FF] border border-purple-100 flex items-center justify-center text-[#7C3AED] shadow-2xs shrink-0">
                      <UserPlus className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div>
                      <h4 className="text-[14.5px] font-bold text-slate-900 leading-tight">
                        Signup
                      </h4>
                      <p className="text-[11.5px] font-semibold text-slate-400 leading-tight mt-0.5">
                        ₹10 per signup
                      </p>
                    </div>
                  </div>

                  {calcInputMode === "presets" ? (
                    <div className="relative">
                      <select
                        value={[10, 25, 50, 100, 250, 500, 1000].includes(calcSignups) ? calcSignups : "custom"}
                        onChange={(e) => {
                          if (e.target.value === "custom_mode") {
                            setCalcInputMode("custom");
                          } else {
                            setCalcSignups(Number(e.target.value));
                          }
                        }}
                        className="appearance-none cursor-pointer rounded-2xl border border-slate-300 bg-white px-4 py-2 pr-9 font-bold text-[14px] text-slate-800 shadow-2xs hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-200 transition min-w-[130px] text-left"
                      >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                        <option value={250}>250</option>
                        <option value={500}>500</option>
                        <option value={1000}>1,000</option>
                        {![10, 25, 50, 100, 250, 500, 1000].includes(calcSignups) && (
                          <option value="custom">Custom: {calcSignups}</option>
                        )}
                        <option value="custom_mode">✏️ Type custom...</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700 stroke-[2.5]" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={0}
                        value={calcSignups === 0 ? "" : calcSignups}
                        onChange={(e) => setCalcSignups(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="0"
                        className="w-24 sm:w-28 text-right font-black text-[14px] text-slate-900 bg-white border border-slate-300 rounded-2xl px-3.5 py-2 focus:border-[#7C3AED] focus:ring-2 focus:ring-purple-200 outline-none shadow-2xs"
                      />
                      <span className="text-[11.5px] font-extrabold text-slate-500">signups</span>
                    </div>
                  )}
                </div>

                {/* 2. Membership */}
                <div className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#FFFBEB] border border-amber-100 flex items-center justify-center text-amber-500 shadow-2xs shrink-0">
                      <Crown className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div>
                      <h4 className="text-[14.5px] font-bold text-slate-900 leading-tight">
                        Membership
                      </h4>
                      <p className="text-[11.5px] font-semibold text-slate-400 leading-tight mt-0.5">
                        10% commission
                      </p>
                    </div>
                  </div>

                  {calcInputMode === "presets" ? (
                    <div className="relative">
                      <select
                        value={[10000, 25000, 50000, 100000, 200000, 500000].includes(calcMembership) ? calcMembership : "custom"}
                        onChange={(e) => {
                          if (e.target.value === "custom_mode") {
                            setCalcInputMode("custom");
                          } else {
                            setCalcMembership(Number(e.target.value));
                          }
                        }}
                        className="appearance-none cursor-pointer rounded-2xl border border-slate-300 bg-white px-4 py-2 pr-9 font-bold text-[14px] text-slate-800 shadow-2xs hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-200 transition min-w-[130px] text-left"
                      >
                        <option value={10000}>₹10,000</option>
                        <option value={25000}>₹25,000</option>
                        <option value={50000}>₹50,000</option>
                        <option value={100000}>₹1,00,000</option>
                        <option value={200000}>₹2,00,000</option>
                        <option value={500000}>₹5,00,000</option>
                        {![10000, 25000, 50000, 100000, 200000, 500000].includes(calcMembership) && (
                          <option value="custom">Custom: ₹{calcMembership.toLocaleString("en-IN")}</option>
                        )}
                        <option value="custom_mode">✏️ Type custom...</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700 stroke-[2.5]" />
                    </div>
                  ) : (
                    <div className="flex items-center bg-white border border-slate-300 rounded-2xl px-3.5 py-2 focus-within:border-[#7C3AED] focus-within:ring-2 focus-within:ring-purple-200 shadow-2xs">
                      <span className="text-slate-400 font-black text-[13.5px] mr-1">₹</span>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={calcMembership === 0 ? "" : calcMembership}
                        onChange={(e) => setCalcMembership(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="0"
                        className="w-24 sm:w-28 text-right font-black text-[14px] text-slate-900 bg-transparent outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* 3. Supplies */}
                <div className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#F5F3FF] border border-indigo-100 flex items-center justify-center text-[#6366F1] shadow-2xs shrink-0">
                      <ShoppingCart className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div>
                      <h4 className="text-[14.5px] font-bold text-slate-900 leading-tight">
                        Supplies
                      </h4>
                      <p className="text-[11.5px] font-semibold text-slate-400 leading-tight mt-0.5">
                        2% commission
                      </p>
                    </div>
                  </div>

                  {calcInputMode === "presets" ? (
                    <div className="relative">
                      <select
                        value={[25000, 50000, 100000, 200000, 500000].includes(calcSupplies) ? calcSupplies : "custom"}
                        onChange={(e) => {
                          if (e.target.value === "custom_mode") {
                            setCalcInputMode("custom");
                          } else {
                            setCalcSupplies(Number(e.target.value));
                          }
                        }}
                        className="appearance-none cursor-pointer rounded-2xl border border-slate-300 bg-white px-4 py-2 pr-9 font-bold text-[14px] text-slate-800 shadow-2xs hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-200 transition min-w-[130px] text-left"
                      >
                        <option value={25000}>₹25,000</option>
                        <option value={50000}>₹50,000</option>
                        <option value={100000}>₹1,00,000</option>
                        <option value={200000}>₹2,00,000</option>
                        <option value={500000}>₹5,00,000</option>
                        {![25000, 50000, 100000, 200000, 500000].includes(calcSupplies) && (
                          <option value="custom">Custom: ₹{calcSupplies.toLocaleString("en-IN")}</option>
                        )}
                        <option value="custom_mode">✏️ Type custom...</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700 stroke-[2.5]" />
                    </div>
                  ) : (
                    <div className="flex items-center bg-white border border-slate-300 rounded-2xl px-3.5 py-2 focus-within:border-[#7C3AED] focus-within:ring-2 focus-within:ring-purple-200 shadow-2xs">
                      <span className="text-slate-400 font-black text-[13.5px] mr-1">₹</span>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={calcSupplies === 0 ? "" : calcSupplies}
                        onChange={(e) => setCalcSupplies(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="0"
                        className="w-24 sm:w-28 text-right font-black text-[14px] text-slate-900 bg-transparent outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* 4. Food */}
                <div className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#FFF1F2] border border-rose-100 flex items-center justify-center text-[#F43F5E] shadow-2xs shrink-0">
                      <Utensils className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div>
                      <h4 className="text-[14.5px] font-bold text-slate-900 leading-tight">
                        Food
                      </h4>
                      <p className="text-[11.5px] font-semibold text-slate-400 leading-tight mt-0.5">
                        5% commission
                      </p>
                    </div>
                  </div>

                  {calcInputMode === "presets" ? (
                    <div className="relative">
                      <select
                        value={[10000, 25000, 50000, 100000, 200000].includes(calcFood) ? calcFood : "custom"}
                        onChange={(e) => {
                          if (e.target.value === "custom_mode") {
                            setCalcInputMode("custom");
                          } else {
                            setCalcFood(Number(e.target.value));
                          }
                        }}
                        className="appearance-none cursor-pointer rounded-2xl border border-slate-300 bg-white px-4 py-2 pr-9 font-bold text-[14px] text-slate-800 shadow-2xs hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-200 transition min-w-[130px] text-left"
                      >
                        <option value={10000}>₹10,000</option>
                        <option value={25000}>₹25,000</option>
                        <option value={50000}>₹50,000</option>
                        <option value={100000}>₹1,00,000</option>
                        <option value={200000}>₹2,00,000</option>
                        {![10000, 25000, 50000, 100000, 200000].includes(calcFood) && (
                          <option value="custom">Custom: ₹{calcFood.toLocaleString("en-IN")}</option>
                        )}
                        <option value="custom_mode">✏️ Type custom...</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700 stroke-[2.5]" />
                    </div>
                  ) : (
                    <div className="flex items-center bg-white border border-slate-300 rounded-2xl px-3.5 py-2 focus-within:border-[#7C3AED] focus-within:ring-2 focus-within:ring-purple-200 shadow-2xs">
                      <span className="text-slate-400 font-black text-[13.5px] mr-1">₹</span>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={calcFood === 0 ? "" : calcFood}
                        onChange={(e) => setCalcFood(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="0"
                        className="w-24 sm:w-28 text-right font-black text-[14px] text-slate-900 bg-transparent outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* 5. Space */}
                <div className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#F0F9FF] border border-sky-100 flex items-center justify-center text-[#0284C7] shadow-2xs shrink-0">
                      <Calendar className="w-5 h-5 stroke-[2.2]" />
                    </div>
                    <div>
                      <h4 className="text-[14.5px] font-bold text-slate-900 leading-tight">
                        Space
                      </h4>
                      <p className="text-[11.5px] font-semibold text-slate-400 leading-tight mt-0.5">
                        10% commission
                      </p>
                    </div>
                  </div>

                  {calcInputMode === "presets" ? (
                    <div className="relative">
                      <select
                        value={[15000, 25000, 50000, 75000, 100000, 200000].includes(calcSpace) ? calcSpace : "custom"}
                        onChange={(e) => {
                          if (e.target.value === "custom_mode") {
                            setCalcInputMode("custom");
                          } else {
                            setCalcSpace(Number(e.target.value));
                          }
                        }}
                        className="appearance-none cursor-pointer rounded-2xl border border-slate-300 bg-white px-4 py-2 pr-9 font-bold text-[14px] text-slate-800 shadow-2xs hover:border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-200 transition min-w-[130px] text-left"
                      >
                        <option value={15000}>₹15,000</option>
                        <option value={25000}>₹25,000</option>
                        <option value={50000}>₹50,000</option>
                        <option value={75000}>₹75,000</option>
                        <option value={100000}>₹1,00,000</option>
                        <option value={200000}>₹2,00,000</option>
                        {![15000, 25000, 50000, 75000, 100000, 200000].includes(calcSpace) && (
                          <option value="custom">Custom: ₹{calcSpace.toLocaleString("en-IN")}</option>
                        )}
                        <option value="custom_mode">✏️ Type custom...</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700 stroke-[2.5]" />
                    </div>
                  ) : (
                    <div className="flex items-center bg-white border border-slate-300 rounded-2xl px-3.5 py-2 focus-within:border-[#7C3AED] focus-within:ring-2 focus-within:ring-purple-200 shadow-2xs">
                      <span className="text-slate-400 font-black text-[13.5px] mr-1">₹</span>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={calcSpace === 0 ? "" : calcSpace}
                        onChange={(e) => setCalcSpace(Math.max(0, Number(e.target.value) || 0))}
                        placeholder="0"
                        className="w-24 sm:w-28 text-right font-black text-[14px] text-slate-900 bg-transparent outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Summary Banner */}
              <div className="mt-6 rounded-2xl bg-[#FAF5FF] border border-purple-100 p-4 flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-2xs shrink-0">
                    <Coins className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <div className="h-7 w-[1px] bg-purple-200/80 shrink-0" />
                  <span className="text-[14px] sm:text-[15px] font-black text-slate-900 leading-tight">
                    Payout to Bank Account
                  </span>
                </div>

                <span className="text-[20px] sm:text-[23px] font-black text-[#7C3AED] tracking-tight leading-none">
                  ₹{totalPayout.toLocaleString("en-IN")}
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

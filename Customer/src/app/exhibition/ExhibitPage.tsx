import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  Clock3,
  ChevronDown,
  FilePenLine,
  Armchair,
  Gamepad2,
  Gift,
  Laptop,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Palette,
  Printer,
  Scissors,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Users,
  Utensils,
  Droplets,
} from "lucide-react";
import exhibitTeam from "@/assets/exhibition/exhibit-team.jpg";
import exhibitStall from "@/assets/exhibition/exhibit-stall.jpg";
import exhibitGroupStanding from "@/assets/exhibition/exhibit-group-standing.jpg";
import exhibitGroupSeated from "@/assets/exhibition/exhibit-group-seated.jpg";
import exhibitGroupStanding2 from "@/assets/exhibition/exhibit-group-standing-2.jpg";
import exhibitTeam2 from "@/assets/exhibition/exhibit-team-2.jpg";
import ExhibitRegistrationClosedModal from "../../components/exhibition/ExhibitRegistrationClosedModal";
import ExhibitTermsModal from "../../components/exhibition/ExhibitTermsModal";

const HELP_WHATSAPP_URL = `https://wa.me/918073988123?text=${encodeURIComponent(
  "Hi, I need help with stall registration for the 4th Creative Exhibition.",
)}`;
const VENUE_MAP_URL = "https://maps.app.goo.gl/7Z5iKWZMPX9X9WxE9";

const stats = [
  { value: "3", label: "Exhibitions", icon: CalendarDays },
  { value: "40+", label: "Exhibitors", icon: Store },
  { value: "06+", label: "Categories", icon: ShoppingBag },
  { value: "2K+", label: "Visitors", icon: Users },
  { value: "₹10L+", label: "Value Generated", icon: Gift },
];

const categories = [
  { label: "Art", icon: Palette },
  { label: "Fashion", icon: Shirt },
  { label: "Craft", icon: Scissors },
  { label: "Community Creations", icon: Users },
  { label: "Games", icon: Gamepad2 },
  { label: "Supplies", icon: ShoppingBag },
  { label: "Lifestyle", icon: Armchair },
  { label: "Others", icon: MoreHorizontal },
];

const inclusions = [
  { label: "5 × 2 ft Stall", detail: "(2 Chairs)", icon: Store },
  {
    label: "4 Times Food ",
    detail: "(2 each day ,Coupon will be provided)",
    icon: Utensils,
  },
  { label: "4 Water Bottles", detail: "(2 each day)", icon: Droplets },
  { label: "Free Branding", detail: "(Prints, Visiting Card)", icon: Printer },
  { label: "Surprise Gift", detail: "", icon: Gift },
];

const steps = [
  {
    title: "1. Apply",
    text: "Fill in your details and pay ₹499",
    icon: FilePenLine,
  },
  {
    title: "2. Details Submission",
    text: "Submit your Prosite, Instagram,",
    highlight: "or portfolio URL",
    icon: Laptop,
  },
  {
    title: "3. Selection",
    text: "Our team reviews your portfolio and confirms your selection",
    icon: CircleCheck,
  },
  {
    title: "4. Stall Confirmation",
    text: "Complete stall booking after selection",
    icon: Store,
  },
];

const faqs = [
  {
    q: "What is Atives?",
    a: "Atives is the creator platform where artists, makers, and brands publish their work.",
  },
  {
    q: "What is Atives Prosite?",
    a: "An Atives Prosite is your public portfolio page. Share the link so our team can review your work.",
  },
  {
    q: "Is an Atives Prosite URL mandatory for selection?",
    a: "No. You can share an Atives Prosite URL, or an Instagram, website, or portfolio URL.",
  },
  {
    q: "What is the ₹499 application fee for?",
    a: "₹499 is the stall application fee. It is adjusted in your stall booking if you are selected.",
  },
  {
    q: "Is the fee refundable?",
    a: "Yes. If you are not selected, the ₹499 application fee is 100% refundable.",
  },
  {
    q: "How will I know if I’m selected?",
    a: "Our team will contact you after reviewing your application and portfolio.",
  },
  {
    q: "What are the stall details and inclusions?",
    a: "A selected stall is 5 × 2 ft with 2 chairs, 2 times food, 4 water bottles, free branding prints, and a surprise gift.",
  },
];

const testimonials = [
  {
    image: exhibitStall,
    role: "Art Exhibitor",
    quote: "“Amazing footfall and a super supportive team!”",
  },
  {
    image: exhibitGroupStanding,
    role: "Craft Exhibitor",
    quote: "“Great exposure, connects and sales!”",
  },
  {
    image: exhibitGroupSeated,
    role: "Fashion Exhibitor",
    quote: "“The vibe, audience and overall experience was fantastic!”",
  },
];

export default function ExhibitPage() {
  const [applyOpen, setApplyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const gallery = useMemo(
    () => [
      { src: exhibitTeam, alt: "Exhibitors together at the WooWoo exhibition", wide: true },
      { src: exhibitStall, alt: "An exhibitor at an art stall" },
      { src: exhibitGroupStanding, alt: "Exhibitors standing together at the stall" },
      { src: exhibitGroupSeated, alt: "Exhibitors seated at the exhibition" },
      { src: exhibitGroupStanding2, alt: "The exhibition team with exhibitors" },
      { src: exhibitTeam2, alt: "Exhibitors gathered under the exhibition canopy" },
    ],
    [],
  );

  return (
    <div className="min-h-screen bg-[#f6f1ff] text-[#2e1065]">
      <header className="sticky top-0 z-30 border-b border-violet-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[480px] items-center justify-between px-4 py-3">
          <Link
            to="/exhibition"
            aria-label="Back to exhibition"
            className="grid h-9 w-9 place-items-center rounded-full text-[#4c1d95]"
          >
            <ArrowLeft size={22} />
          </Link>
          <h1 className="text-[17px] font-extrabold tracking-tight text-[#3b0764]">
            Register to Exhibit
          </h1>
          <a
            href={HELP_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-[12px] font-bold text-emerald-600"
          >
            <MessageCircle size={14} />
            Help
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-[480px] px-4 pb-60 pt-3">
        <section className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#5b21b6] via-[#6d28d9] to-[#7c3aed] px-5 py-6 text-white shadow-[0_16px_30px_rgba(91,33,182,0.28)]">
          <span className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-white/10" />
          <span className="absolute -bottom-10 right-8 h-24 w-24 rounded-full bg-[#c4b5fd]/30" />
          <p className="relative font-serif text-[34px] font-black italic leading-none text-[#f5c518]">
            4<sup className="text-[0.45em] not-italic">th</sup>
          </p>
          <p className="relative mt-1 font-serif text-[32px] font-black leading-none">
            Creative
          </p>
          <p className="relative text-[30px] font-extrabold leading-none text-[#fbbf24]">
            Exhibition
          </p>
          <p className="relative mt-3 text-[11px] font-bold tracking-[0.14em] text-white/90">
            ART • FASHION • CRAFT • COMMUNITY
          </p>
        </section>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="flex items-start gap-2 rounded-2xl bg-white px-3 py-2.5 shadow-sm">
            <CalendarDays
              size={16}
              className="mt-0.5 shrink-0 text-[#7c3aed]"
            />
            <span className="min-w-0">
              <span className="block text-[12px] font-extrabold leading-tight">
                23rd &amp; 24th Jan ’27
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-[#6d28d9]">
                <Clock3 size={11} />
                12 noon to 9 pm
              </span>
            </span>
          </div>

          <a
            href={VENUE_MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open WooWoo Art House, Smriti Nagar, Bhilai on Google Maps"
            className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 shadow-sm transition-all duration-200 hover:shadow-md"
          >
            <MapPin
              size={19}
              className="shrink-0 text-[#7c3aed]"
              aria-hidden="true"
            />

            <span className="min-w-0 flex-1">
              <span className="block text-[12px] font-extrabold leading-tight text-gray-900">
                WooWoo Art House
              </span>

              <span className="mt-0.5 block text-[10px] font-semibold leading-tight text-[#6d28d9]">
                Smriti Nagar, Bhilai
              </span>
            </span>

            <ArrowRight
              size={17}
              className="shrink-0 text-[#7c3aed] transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
        </div>

        <section className="mt-3 rounded-[22px] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-extrabold text-[#3b0764]">
              Our Exhibition Journey
            </h2>
            <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-bold text-[#6d28d9]">
              Since 2024
            </span>
          </div>
          <div className="mt-3 grid grid-cols-5 gap-1">
            {stats.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="text-center">
                  <span className="mx-auto grid h-8 w-8 place-items-center rounded-xl bg-violet-50 text-[#7c3aed]">
                    <Icon size={15} />
                  </span>
                  <p className="mt-1 text-[13px] font-black text-[#3b0764]">
                    {item.value}
                  </p>
                  <p className="text-[9px] font-semibold leading-tight text-slate-500">
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-3 flex items-center justify-center gap-2 rounded-full bg-violet-100 px-4 py-2.5 text-[13px] font-extrabold text-[#5b21b6]">
          <Store size={16} />
          Only 10 Stalls Available
        </div>

        <section className="mt-4">
          <div className="flex items-end justify-between">
            <h2 className="text-[16px] font-extrabold text-[#3b0764]">
              Exhibit Categories
            </h2>
          </div>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {categories.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setApplyOpen(true)}
                  className="rounded-2xl bg-white px-1 py-2 text-center shadow-sm"
                >
                  <Icon size={18} className="mx-auto text-[#7c3aed]" />
                  <span className="mt-1 block text-[9px] font-bold leading-tight text-[#4c1d95]">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-4 rounded-[22px] bg-white p-3 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-2 px-1">
            <h2 className="text-[16px] font-extrabold text-[#3b0764]">
              Stall Pricings
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e11d8a] px-2.5 py-1 text-[10px] font-black text-white">
              <Sparkles size={11} />
              Flat ₹2,500 OFF
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 pt-1">
            <StallPriceCard price="₹6,499" member="Non Premium" prosite="+ No Prosite" />
            <StallPriceCard price="₹4,999" member="Non Premium" prosite="+ Prosite" />
            <StallPriceCard price="₹3,999" member="Premium" prosite="+ Prosite" recommended />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 px-1">
            <p className="text-[10px] font-semibold leading-snug text-slate-500">
              <span className="font-extrabold text-[#4c1d95]">Premium Membership:</span> Exclusive benefits, priority access and special member perks.
            </p>
            <p className="text-[10px] font-semibold leading-snug text-slate-500">
              <span className="font-extrabold text-[#4c1d95]">Atives Prosite URL:</span> A unified portfolio for creatives to showcase work, products and services.
            </p>
          </div>
        </section>

        <section className="mt-4 rounded-[22px] bg-white p-4 shadow-sm">
          <h2 className="text-[16px] font-extrabold text-[#3b0764]">
            What’s Included
          </h2>
          <div className="mt-3 grid grid-cols-5 gap-1">
            {inclusions.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="text-center">
                  <Icon size={18} className="mx-auto text-[#7c3aed]" />
                  <p className="mt-1 text-[9px] font-extrabold leading-tight text-[#3b0764]">
                    {item.label}
                  </p>
                  {item.detail ? (
                    <p className="text-[8px] font-semibold leading-tight text-slate-400">
                      {item.detail}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-5 rounded-[22px] bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[18px] font-black text-[#3b0764]">Gallery</h2>
              <p className="text-[12px] font-semibold text-slate-500">
                Highlights from Our Previous Exhibitions
              </p>
            </div>
            <button
              type="button"
              onClick={() => setGalleryOpen((open) => !open)}
              className="text-[12px] font-bold text-[#7c3aed]"
            >
              {galleryOpen ? "Show less" : "View All ›"}
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <img
              src={gallery[0].src}
              alt={gallery[0].alt}
              className="h-[168px] w-full rounded-2xl object-cover"
            />
            <div className="grid grid-cols-2 gap-2">
              {gallery.slice(1, 5).map((item) => (
                <div key={item.alt} className="relative">
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="h-[80px] w-full rounded-xl object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
          {galleryOpen ? (
            <div className="mt-2 grid grid-cols-2 gap-2">
              {gallery.map((item) => (
                <img
                  key={`all-${item.alt}`}
                  src={item.src}
                  alt={item.alt}
                  className="h-28 w-full rounded-xl object-cover"
                />
              ))}
            </div>
          ) : null}
        </section>

        <section className="mt-4 rounded-[22px] bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[18px] font-black text-[#3b0764]">
                Happy Exhibitors
              </h2>
              <p className="text-[12px] font-semibold text-slate-500">
                What Our Exhibitors Say
              </p>
            </div>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {testimonials.map((item) => (
              <article
                key={item.role}
                className="w-[148px] shrink-0 rounded-2xl bg-[#faf7ff] p-2"
              >
                <img
                  src={item.image}
                  alt={item.role}
                  className="h-28 w-full rounded-xl object-cover"
                />
                <p className="mt-2 text-center text-[10px] font-extrabold text-[#6d28d9]">
                  {item.role}
                </p>
                <p className="mt-1 text-center text-[11px] font-semibold leading-snug text-[#3b0764]">
                  {item.quote}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-4 rounded-[22px] bg-white px-3 py-4 shadow-sm">
          <h2 className="px-1 text-[18px] font-black text-[#3b0764]">
            Stall Registration Process
          </h2>
          <p className="px-1 text-[12px] font-semibold text-slate-500">
            Get selected and confirm your stall in 4 simple steps.
          </p>
          <ol className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-start">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="contents">
                  <div className="min-w-0 px-0.5 text-center">
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#f3e8ff] text-[#6d28d9]">
                      <Icon size={22} strokeWidth={1.8} />
                    </span>
                    <p className="mt-2 text-[11px] font-extrabold leading-tight text-[#3b0764]">
                      {step.title}
                    </p>
                    <p className="mt-1 text-[9px] font-medium leading-snug text-slate-500">
                      {step.text}
                      {step.highlight ? (
                        <span className="mt-0.5 block whitespace-nowrap font-extrabold text-[#6d28d9]">
                          {step.highlight}
                        </span>
                      ) : null}
                    </p>
                  </div>
                  {index < steps.length - 1 ? (
                    <ChevronRight
                      size={12}
                      className="mt-[18px] shrink-0 text-[#6d28d9]"
                      aria-hidden="true"
                    />
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mt-4 rounded-[22px] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[18px] font-black text-[#3b0764]">FAQs</h2>
            <button
              type="button"
              onClick={() => setTermsOpen(true)}
              className="text-[12px] font-bold text-[#7c3aed] cursor-pointer underline"
            >
              Terms
            </button>
          </div>
          <div className="mt-2 divide-y divide-violet-100">
            {faqs.map((item, index) => {
              const open = openFaq === index;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : index)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left"
                  >
                    <span className="text-[13px] font-extrabold text-[#4c1d95]">
                      {item.q}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-[#7c3aed] transition ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  {open ? (
                    <p className="pb-3 text-[12px] leading-relaxed text-slate-600">
                      {item.a}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {applyOpen || termsOpen ? null : (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
          <div className="pointer-events-auto mx-auto max-w-[480px] bg-gradient-to-t from-[#f6f1ff] via-[#f6f1ff] to-transparent px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-5">
            <ApplyButton onClick={() => setApplyOpen(true)} />
            <p className="mt-2 flex items-start gap-1.5 px-1 text-[12px] font-semibold leading-snug text-[#6d28d9]">
              <Check size={14} className="mt-0.5 shrink-0" strokeWidth={2.6} />
              <span>
                ₹499 will be adjusted in your stall booking if selected, OR 100% refundable if not selected.
              </span>
            </p>
            <div className="mt-2.5 flex items-center justify-center gap-2">
              <div className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-[#e11d48] bg-white px-2.5 py-1.5">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#e11d48] text-[#e11d48]">
                  <Clock3 size={12} strokeWidth={2.4} />
                </span>
                <p className="truncate text-[11px] font-extrabold leading-none text-[#3b0764]">
                  Application closesed!{" "}
                  {/* <span className="text-[#e11d48]">6 Hours</span> */}
                </p>
              </div>
              <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e11d48] px-2.5 py-1.5 text-white">
                <Store size={14} strokeWidth={2.2} />
                <p className="text-[11px] font-extrabold leading-none">
                  No <span className="text-[#facc15]">Stalls Left</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <ExhibitRegistrationClosedModal open={applyOpen} onClose={() => setApplyOpen(false)} />
        {/* <ExhibitApplyModal open={applyOpen} onClose={() => setApplyOpen(false)} /> */}
      <ExhibitTermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </div>
  );
}

function StallPriceCard({
  price,
  member,
  prosite,
  recommended = false,
}: {
  price: string;
  member: string;
  prosite: string;
  recommended?: boolean;
}) {
  return (
    <div
      className={`relative rounded-[18px] px-2 pb-3 pt-4 text-center shadow-sm ${
        recommended
          ? "bg-gradient-to-br from-[#6d28d9] to-[#4c1d95] text-white"
          : "border border-violet-200 bg-white text-[#3b0764]"
      }`}
    >
      {recommended ? (
        <span className="absolute -top-2 left-1/2 inline-flex -translate-x-1/2 items-center gap-0.5 whitespace-nowrap rounded-full bg-[#fbbf24] px-1.5 py-0.5 text-[8px] font-black text-[#3b0764]">
          <Star size={8} fill="currentColor" />
          Recommended
        </span>
      ) : null}
      <p className="text-[18px] font-black">{price}</p>
      <div className="mt-1.5 flex items-center justify-center gap-1">
        <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-black ${recommended ? "bg-white text-[#6d28d9]" : "bg-[#6d28d9] text-white"}`}>
          2 Days
        </span>
        <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-black ${recommended ? "bg-white/20 text-white" : "bg-violet-100 text-[#6d28d9]"}`}>
          Stall
        </span>
      </div>
      <Store size={16} className={`mx-auto mt-2 ${recommended ? "text-white" : "text-[#7c3aed]"}`} />
      <p className="mt-2 text-[10px] font-extrabold leading-tight">{member}</p>
      <p className={`text-[10px] font-bold leading-tight ${recommended ? "text-white/85" : "text-[#6d28d9]"}`}>
        {prosite}
      </p>
    </div>
  );
}

function ApplyButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#4c1d95] py-3.5 text-[16px] font-extrabold text-white shadow-[0_12px_24px_rgba(76,29,149,0.28)]"
    >
      Apply Now (₹499)
      <ArrowRight size={18} />
    </button>
  );
}

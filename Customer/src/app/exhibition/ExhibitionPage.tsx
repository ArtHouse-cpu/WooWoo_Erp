import {
  Armchair,
  CalendarDays,
  ChevronRight,
  Gamepad2,
  Heart,
  Menu,
  MessageCircle,
  Music,
  Palette,
  QrCode,
  ShoppingBag,
  Sparkles,
  Store,
  Ticket,
  TrendingUp,
  Users,
  Utensils,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { toast } from "sonner";
import logo from "@/assets/woo_woo_art_house_logo_full.png";
import venueNight from "@/assets/exhibition/venue-hero.jpg";
import journeyGallery from "@/assets/exhibition/journey-gallery.jpg";
import journeyCrowd from "@/assets/exhibition/journey-crowd.jpg";
import journeyPottery from "@/assets/exhibition/journey-pottery.jpg";
import visitArt from "@/assets/exhibition/visit-art.jpg";
import visitLifestyle from "@/assets/exhibition/visit-lifestyle.jpg";
import visitWorkshop from "@/assets/exhibition/visit-workshop.jpg";
import visitFood from "@/assets/exhibition/visit-food.jpg";
import visitGames from "@/assets/exhibition/visit-games.jpg";
import visitMusic from "@/assets/exhibition/visit-music.jpg";
import visitSupplies from "@/assets/exhibition/visit-supplies.jpg";
import EntryPassFormModal from "../../components/exhibition/EntryPassFormModal";
import EntryPassPreviewModal from "../../components/exhibition/EntryPassPreviewModal";
import {
  loadSavedPasses,
  savePasses,
  type EntryPass,
  type PassPerson,
} from "../../components/exhibition/entryPass";
import { registerExhibitionPasses } from "../../services/exhibition.service";
import { getErrorMessage } from "../../services/axios";

const HELP_WHATSAPP_URL = `https://wa.me/918073988123?text=${encodeURIComponent(
  "Hi, I need help with the free entry pass for the 4th Creative Exhibition.",
)}`;

const journeyStats: {
  icon: LucideIcon;
  value: string;
  label: string;
  tone: "orange" | "purple";
}[] = [
  { icon: CalendarDays, value: "3", label: "Exhibitions since 2023", tone: "orange" },
  { icon: Users, value: "40+", label: "Exhibitors served", tone: "purple" },
  { icon: Heart, value: "2,000+", label: "Lovely visitors", tone: "purple" },
  {
    icon: TrendingUp,
    value: "₹5 Lakh+",
    label: "Value generated (Leads & Sales)",
    tone: "orange",
  },
];

const visitExperiences: {
  label: string;
  image: string;
  icon: LucideIcon;
  tone: "orange" | "purple";
}[] = [
  { label: "Art", image: visitArt, icon: Palette, tone: "purple" },
  { label: "Lifestyle", image: visitLifestyle, icon: Armchair, tone: "orange" },
  { label: "Live Workshops", image: visitWorkshop, icon: Sparkles, tone: "purple" },
  { label: "Food", image: visitFood, icon: Utensils, tone: "orange" },
  { label: "Games", image: visitGames, icon: Gamepad2, tone: "purple" },
  { label: "Music", image: visitMusic, icon: Music, tone: "orange" },
  { label: "Supplies", image: visitSupplies, icon: ShoppingBag, tone: "purple" },
];

const categories: { label: string; icon: ReactNode }[] = [
  { label: "Art", icon: <Palette strokeWidth={1.6} /> },
  { label: "Lifestyle", icon: <Armchair strokeWidth={1.6} /> },
  { label: "Games", icon: <Gamepad2 strokeWidth={1.6} /> },
  { label: "Activities", icon: <Users strokeWidth={1.6} /> },
  { label: "Food", icon: <Utensils strokeWidth={1.6} /> },
  { label: "Supplies", icon: <ShoppingBag strokeWidth={1.6} /> },
];

const Exhibition = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [passFormOpen, setPassFormOpen] = useState(false);
  const [previewPasses, setPreviewPasses] = useState<EntryPass[]>([]);
  const [savedPasses, setSavedPasses] = useState<EntryPass[]>(loadSavedPasses);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const openPassForm = () => {
    setMenuOpen(false);
    setPreviewPasses([]);
    setPassFormOpen(true);
  };

  const handleGeneratePasses = async (people: PassPerson[]) => {
    try {
      const passes = await registerExhibitionPasses(people);
      const allPasses = [...passes, ...savedPasses];
      savePasses(allPasses);
      setSavedPasses(allPasses);
      setPassFormOpen(false);
      setPreviewPasses(passes);
      toast.success(
        passes.length > 1 ? `${passes.length} entry passes generated` : "Entry pass generated",
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not generate your pass. Please try again."));
      throw error;
    }
  };

  return (
    <>
      <div className="relative min-h-screen overflow-hidden bg-[#f6f1e8] text-[#1c1917] print:hidden">
        <PaintSplash className="left-0 top-[42%] hidden h-40 w-40 -translate-x-1/2 bg-[#ffb703] md:block" />
        <PaintSplash className="right-0 top-[48%] hidden h-44 w-36 translate-x-1/2 bg-[#7c4dff] md:block" />
        <PaintSplash className="bottom-16 left-0 hidden h-28 w-28 -translate-x-1/2 bg-[#ff8a1e] md:block" />

        <header className="relative z-50 mx-auto flex max-w-[480px] items-center justify-between px-5 py-4">
          <a href="#top" className="flex items-center">
            <img
              src={logo}
              alt="Woo Woo Art House"
              className="h-12 w-auto object-contain sm:h-14"
            />
          </a>

          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Menu"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="rounded-lg p-2 text-[#1c1917] transition hover:bg-white/70"
            >
              <Menu size={26} strokeWidth={2.25} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-[#eee5db] bg-white p-1.5 shadow-xl"
              >
                <a
                  role="menuitem"
                  href={HELP_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1c1917] hover:bg-green-50"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#25D366] text-white">
                    <MessageCircle size={16} />
                  </span>
                  Help on WhatsApp
                </a>

                <Link
                  role="menuitem"
                  to="/exhibit"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#1c1917] hover:bg-violet-50"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#6d4aff] text-white">
                    <Store size={16} />
                  </span>
                  Register to exhibit
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={openPassForm}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#1c1917] hover:bg-orange-50"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-orange-500 text-white">
                    <Ticket size={16} />
                  </span>
                  Get free entry pass
                </button>

                {savedPasses.length > 0 && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setPreviewPasses(savedPasses);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#1c1917] hover:bg-orange-50"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-[#1c1917] text-white">
                      <QrCode size={16} />
                    </span>
                    View your passes
                    <span className="ml-auto rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">
                      {savedPasses.length}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        </header>

        <main id="top" className="relative z-10 mx-auto max-w-[480px] px-4 pb-32">
          <div className="relative overflow-hidden rounded-t-[28px]">
            <img
              src={venueNight}
              alt="Woo Woo Art House at night during the creative exhibition"
              className="block h-auto w-full"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#f6f1e8] to-transparent"
            />
          </div>

          <div className="relative -mt-10 px-1 text-center">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-6 top-0 h-28 bg-gradient-to-b from-transparent via-[#f6f1e8]/80 to-[#f6f1e8]"
            />

            <div className="relative">
              <p className="relative inline-block">
                <span
                  aria-hidden
                  className="absolute -inset-x-4 -inset-y-1 -rotate-6 rounded-[40%] bg-[#f5c518]"
                  style={{ clipPath: "polygon(4% 22%, 96% 8%, 100% 72%, 8% 92%)" }}
                />
                <span className="relative font-serif text-[42px] font-bold italic leading-none tracking-tight text-[#1a1a1a]">
                  4
                  <sup className="ml-0.5 text-[0.45em] font-bold not-italic">th</sup>
                </span>
              </p>

              <h1 className="mt-1">
                <span className="block font-serif text-[58px] font-black leading-[0.88] tracking-[-0.03em] text-[#161616] sm:text-[68px]">
                  Creative
                </span>
                <span className="relative mt-1 block text-[54px] font-extrabold leading-[0.9] tracking-[-0.035em] text-[#f15a22] sm:text-[64px]">
                  Exhibition
                  <span
                    aria-hidden
                    className="absolute -right-1 top-1 text-[22px] text-[#f5c518] sm:text-2xl"
                  >
                    ✦
                  </span>
                </span>
              </h1>

              <p className="mt-3 text-[13px] font-extrabold tracking-[0.14em] text-[#1c1917] sm:text-sm">
                ART • FASHION • CRAFT • COMMUNITY
              </p>

              <div className="mx-auto mt-4 inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2 shadow-[0_8px_24px_rgba(80,50,20,0.08)]">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#fff4e8] text-[#f15a22]">
                  <CalendarDays size={18} />
                </span>
                <span className="text-[18px] font-extrabold tracking-tight text-[#1c1917] sm:text-[20px]">
                  23<sup className="text-[0.6em]">rd</sup>
                  {" & "}
                  24<sup className="text-[0.6em]">th</sup>
                  {" Jan'27"}
                </span>
              </div>

              <p className="mx-auto mt-4 max-w-[340px] text-[14px] leading-relaxed text-[#78716c]">
                Explore unique creations, meet amazing artists, enjoy great food and experience a
                weekend full of creativity.
              </p>
            </div>
          </div>

          <ul className="mt-7 grid grid-cols-6 border-y border-[#e7ddd2] py-4">
            {categories.map((item, index) => (
              <li
                key={item.label}
                className={`flex flex-col items-center gap-1.5 px-0.5 text-center ${
                  index < categories.length - 1 ? "border-r border-[#e7ddd2]" : ""
                }`}
              >
                <span className="grid h-7 w-7 place-items-center text-[#1c1917] [&>svg]:h-[22px] [&>svg]:w-[22px]">
                  {item.icon}
                </span>
                <span className="text-[10px] font-semibold leading-none text-[#44403c] sm:text-[11px]">
                  {item.label}
                </span>
              </li>
            ))}
          </ul>

          {savedPasses.length > 0 && (
            <button
              type="button"
              onClick={() => setPreviewPasses(savedPasses)}
              className="mt-4 w-full text-center text-sm font-semibold text-[#f15a22] underline-offset-4 hover:underline"
            >
              View your passes ({savedPasses.length})
            </button>
          )}

          <ExhibitionJourney />
          <VisitExhibition />
          <CreativeCommunity />
        </main>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 print:hidden">
        <div className="pointer-events-auto mx-auto grid max-w-[480px] grid-cols-2 gap-3 bg-gradient-to-t from-[#f6f1e8] via-[#f6f1e8] to-transparent px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-6">
          <Link
            to="/exhibit"
            className="group flex items-center gap-1.5 rounded-[22px] bg-gradient-to-br from-[#7c5cff] to-[#5b35e8] px-2.5 py-3 text-white shadow-[0_12px_24px_rgba(91,53,232,0.28)] transition hover:brightness-105 active:scale-[0.99]"
          >
            <Store className="h-6 w-6 shrink-0" strokeWidth={1.75} />
            <span className="min-w-0 flex-1 text-left leading-tight">
              <span className="block whitespace-nowrap text-[13px] font-extrabold sm:text-[15px]">Register Now</span>
              {/* <span className="mt-0.5 block text-[10px] font-medium leading-tight text-white/85">
                Only 10 Stalls 
              </span> */}
              <span className="mt-0.5 block text-[10px] font-medium leading-tight text-red-400">
                Registration closed! 
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
          </Link>

          <button
            type="button"
            onClick={openPassForm}
            className="group flex items-center gap-1.5 rounded-[22px] bg-gradient-to-br from-[#ff8a1e] to-[#ff5a00] px-2.5 py-3 text-left text-white shadow-[0_12px_24px_rgba(255,90,0,0.28)] transition hover:brightness-105 active:scale-[0.99]"
          >
            <Ticket className="h-6 w-6 shrink-0" strokeWidth={1.75} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block whitespace-nowrap text-[13px] font-extrabold sm:text-[15px]">Entry Pass</span>
              <span className="mt-0.5 block text-[10px] font-semibold text-white/90">
               FREE for first 100
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      <EntryPassFormModal
        open={passFormOpen}
        onClose={() => setPassFormOpen(false)}
        onGenerate={handleGeneratePasses}
      />

      <EntryPassPreviewModal
        open={previewPasses.length > 0}
        passes={previewPasses}
        onClose={() => setPreviewPasses([])}
        onNewRequest={openPassForm}
      />
    </>
  );
};

const SectionEyebrow = ({ children }: { children: string }) => (
  <p className="flex items-center gap-3 text-[11px] font-extrabold tracking-[0.16em] text-[#1c1917]">
    {children}
    <span className="h-[3px] w-10 rounded-full bg-[#f15a22]" />
  </p>
);

const toneClass = (tone: "orange" | "purple") =>
  tone === "orange" ? "bg-[#fff1e8] text-[#f15a22]" : "bg-[#f3e8ff] text-[#7c3aed]";

const ExhibitionJourney = () => (
  <section className="mt-10 px-1">
    <SectionEyebrow>OUR EXHIBITION JOURNEY</SectionEyebrow>
    <h2 className="mt-3 text-[32px] font-black leading-[1.05] tracking-[-0.03em] text-[#161616]">
      A Growing Celebration
      <span className="block text-[#f15a22]">of Creativity</span>
    </h2>
    <p className="mt-3 max-w-[360px] text-[14px] leading-relaxed text-[#78716c]">
      From our first edition in 2023 to a thriving creative platform today.
    </p>

    <div className="mt-5 grid grid-cols-2 gap-3">
      {journeyStats.map((stat) => {
        const Icon = stat.icon;
        return (
          <article
            key={stat.label}
            className="rounded-[22px] border border-[#f3ebe3] bg-white px-3.5 py-3.5 shadow-[0_8px_20px_rgba(80,50,20,0.04)]"
          >
            <span className={`grid h-9 w-9 place-items-center rounded-full ${toneClass(stat.tone)}`}>
              <Icon size={18} strokeWidth={2.2} />
            </span>
            <p className="mt-2 text-[26px] font-black leading-none tracking-tight text-[#f15a22]">
              {stat.value}
            </p>
            <p className="mt-1 text-[12px] font-semibold leading-snug text-[#57534e]">{stat.label}</p>
          </article>
        );
      })}
    </div>

    <div className="mt-4 grid grid-cols-[1.15fr_0.85fr] gap-2">
      <img
        src={journeyGallery}
        alt="A visitor looking at colourful framed art"
        className="h-full min-h-[210px] w-full rounded-[22px] object-cover"
      />
      <div className="grid gap-2">
        <img
          src={journeyCrowd}
          alt="Visitors gathered in the exhibition hall"
          className="h-[104px] w-full rounded-[18px] object-cover"
        />
        <img
          src={journeyPottery}
          alt="Hand-painted ceramic cups on display"
          className="h-[104px] w-full rounded-[18px] object-cover"
        />
      </div>
    </div>
  </section>
);

const VisitCard = ({
  item,
}: {
  item: (typeof visitExperiences)[number];
}) => {
  const Icon = item.icon;
  return (
    <article className="relative pb-3">
      <img
        src={item.image}
        alt=""
        className="aspect-[4/5] w-full rounded-[18px] object-cover shadow-[0_8px_16px_rgba(80,50,20,0.08)]"
      />
      <div className="absolute inset-x-0 bottom-0 flex justify-center px-0.5">
        <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-white px-1.5 py-1 text-[10px] font-extrabold leading-[1.05] text-[#1c1917] shadow-[0_6px_16px_rgba(40,20,10,0.12)] sm:px-2 sm:text-[11px]">
          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${toneClass(item.tone)}`}>
            <Icon size={12} strokeWidth={2.4} />
          </span>
          <span className="text-left">{item.label}</span>
        </span>
      </div>
    </article>
  );
};

const VisitExhibition = () => (
  <section className="relative mt-12 px-1">
    <span
      aria-hidden
      className="pointer-events-none absolute -right-10 -top-8 h-28 w-28 rounded-full bg-[#7c4dff]/25 blur-2xl"
    />
    <SectionEyebrow>VISIT THE EXHIBITION</SectionEyebrow>
    <h2 className="relative mt-3 text-[32px] font-black leading-[1.02] tracking-[-0.03em] text-[#161616]">
      Visit, Admire &amp; Experience
      <span className="relative mt-0.5 block text-[#f15a22]">
        Creativity
        <svg
          aria-hidden
          viewBox="0 0 28 28"
          className="absolute -right-1 -top-3 h-7 w-7 text-[#7c3aed] sm:-right-2"
        >
          <path d="M8 22 L11 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M15 20 L17 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M22 18 L23 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </span>
    </h2>
    <p className="mt-3 max-w-[360px] text-[14px] leading-relaxed text-[#78716c]">
      A vibrant space to explore art, meet creators, learn, shop, eat, play and unwind.
    </p>

    <div className="mt-5 grid grid-cols-3 gap-2.5">
      {visitExperiences.slice(0, 3).map((item) => (
        <VisitCard key={item.label} item={item} />
      ))}
    </div>
    <div className="mt-2 grid grid-cols-4 gap-2">
      {visitExperiences.slice(3).map((item) => (
        <VisitCard key={item.label} item={item} />
      ))}
    </div>
  </section>
);

const CreativeCommunity = () => (
  <section className="relative mt-12 overflow-hidden px-1 pb-2 text-center">
    <p className="mx-auto inline-block -rotate-2 rounded-md bg-[#f5c518] px-3 py-1 text-[15px] font-black tracking-tight text-[#1c1917] shadow-sm">
      Join the
    </p>
    <h2 className="mt-2 font-serif text-[52px] font-black leading-[0.88] tracking-[-0.04em] text-[#161616] sm:text-[60px]">
      Creative
    </h2>
    <p className="relative text-[46px] font-black leading-[0.9] tracking-[-0.04em] text-[#f15a22] sm:text-[54px]">
      Community
      <svg
        aria-hidden
        viewBox="0 0 28 28"
        className="absolute -right-1 top-1 inline h-6 w-6 text-[#7c3aed] sm:right-2"
      >
        <path d="M8 22 L11 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M15 20 L17 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M22 18 L23 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    </p>
    <p className="mt-3 text-[12px] font-extrabold tracking-[0.14em] text-[#1c1917]">
      ART • FASHION • CRAFT • COMMUNITY
    </p>

    <ul className="mt-6 grid grid-cols-3">
      {[
        { icon: Users, label: "Meet Creators", tone: "purple" as const },
        { icon: ShoppingBag, label: "Discover Unique Work", tone: "orange" as const },
        { icon: Sparkles, label: "Be a Part of the Movement", tone: "purple" as const },
      ].map((item, index) => {
        const Icon = item.icon;
        return (
          <li
            key={item.label}
            className={`px-1 ${index < 2 ? "border-r border-[#e7ddd2]" : ""}`}
          >
            <span className={`mx-auto grid h-11 w-11 place-items-center rounded-full ${toneClass(item.tone)}`}>
              <Icon size={20} strokeWidth={2.1} />
            </span>
            <p className="mx-auto mt-2 max-w-[92px] text-[12px] font-extrabold leading-tight text-[#1c1917]">
              {item.label}
            </p>
          </li>
        );
      })}
    </ul>

    <p className="mt-8 text-[20px] font-black tracking-tight text-[#161616] sm:text-[22px]">
      Let’s Celebrate Creativity,{" "}
      <span className="relative inline-block text-[#f15a22]">
        Together.
        <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-[#f15a22]" />
      </span>
    </p>

    <div className="relative -mx-5 mt-8">
      <svg viewBox="0 0 480 150" className="block h-[132px] w-full" preserveAspectRatio="none" aria-hidden>
        <path
          d="M0 62 C 70 18, 130 98, 210 58 C 280 24, 340 88, 480 36 L 480 150 L 0 150 Z"
          fill="#ff7a1a"
        />
        <path
          d="M0 92 C 80 48, 150 128, 240 86 C 320 50, 390 112, 480 70 L 480 150 L 0 150 Z"
          fill="#6d28d9"
        />
      </svg>
      <p className="absolute inset-x-0 bottom-5 text-[16px] font-extrabold tracking-tight text-white sm:text-[18px]">
        House of Creatives
        <span className="mx-2 font-light text-white/80">|</span>
        <span className="font-bold">Since 2021</span>
      </p>
    </div>
  </section>
);

const PaintSplash = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={`pointer-events-none absolute rounded-full opacity-80 blur-2xl ${className}`}
  />
);

export default Exhibition;

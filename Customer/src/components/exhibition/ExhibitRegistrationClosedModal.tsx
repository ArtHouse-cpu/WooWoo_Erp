import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ClipboardCheck, X } from "lucide-react";
import { useNavigate } from "react-router-dom";



type Props = {
  open: boolean;
  onClose: () => void;
};

export default function ExhibitRegistrationClosedModal({
  open,
  onClose,
}: Props) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="registration-closed"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="registration-closed-title"
          aria-describedby="registration-closed-message"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-[#2e1065]/45 backdrop-blur-[2px]" />
          <motion.div
            className="relative w-full max-w-[420px] rounded-[28px] bg-white px-5 py-6 text-center shadow-2xl sm:px-7 sm:py-7"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-violet-50 text-[#6d28d9]"
              aria-label="Close"
            >
              <X size={16} />
            </button>

            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet-100 text-[#6d28d9]">
              <ClipboardCheck size={28} strokeWidth={2.2} />
            </div>
            <h2
              id="registration-closed-title"
              className="mt-4 text-[22px] font-black text-[#3b0764] sm:text-[24px]"
            >
              Registration Closed
            </h2>
            <p
              id="registration-closed-message"
              className="mt-3 text-[14px] leading-relaxed text-slate-600"
            >
              Thank you for your interest! Unfortunately, registrations are
              currently closed.
            </p>
            <p className="mt-3 rounded-2xl bg-violet-50 px-3 py-3 text-[13px] leading-relaxed text-[#4c1d95]">
              If you have already registered, don’t worry! Our team will contact
              you soon with further updates and instructions.
            </p>
          <div className="mt-5 flex w-full gap-3">
  <button
    type="button"
    onClick={onClose}
    className="flex flex-[3] items-center justify-center rounded-full bg-gradient-to-r from-[#6d28d9] to-[#4c1d95] py-3.5 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(76,29,149,0.22)] transition hover:opacity-90 cursor-pointer"
  >
    Got It
  </button>

  <button
    type="button"
    onClick={() => {
      onClose();
      navigate("/exhibition");
    }}
    className="flex flex-[7] items-center justify-center rounded-full bg-gradient-to-r from-[#f97316] to-[#ea580c] py-3.5 text-sm font-extrabold text-white shadow-[0_12px_24px_rgba(234,88,12,0.22)] transition hover:opacity-90 cursor-pointer"
  >
    Get Entry Pass
  </button>
</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

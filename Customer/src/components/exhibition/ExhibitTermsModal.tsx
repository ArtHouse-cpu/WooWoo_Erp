import { X } from "lucide-react";

const TERMS_PDF_URL = "/WOOWOO_4th_Creative_Exhibition_Website_Guidelines.pdf";

const sections = [
  {
    title: "Application Fee – ₹499",
    items: [
      "If not selected: 100% refundable.",
      "If selected: adjusted towards the stall cost and non-refundable.",
    ],
  },
  {
    title: "1. Exhibitor Guidelines",
    items: [
      "All exhibitors must complete the application and submit the required details, including their Prosite URL.",
      "Application submission does not guarantee selection or stall confirmation.",
      "Stall allocation is subject to approval and availability.",
      "Exhibitors must display or sell only products and services mentioned in their approved application.",
      "Exhibitors must follow the setup, reporting and dismantling timings shared by the organising team.",
      "Exhibitors are responsible for their own products, inventory, staff, packaging and payment arrangements.",
      "Stalls must be kept clean, organised and operational throughout the exhibition.",
      "Exhibitors must not transfer, share or sublet their stalls without prior approval.",
      "Exhibitors must maintain professional behaviour towards visitors, fellow exhibitors and event staff.",
      "Any damage to venue property or exhibition infrastructure caused by an exhibitor will be their responsibility.",
    ],
  },
  {
    title: "2. Application Fee & Payment Policy",
    items: [
      "An application fee of ₹499 is applicable at the time of registration.",
      "If an applicant is not selected, the ₹499 application fee will be refunded in full.",
      "If an applicant is selected, the ₹499 application fee will be adjusted towards the stall cost and will be non-refundable, even if the exhibitor later withdraws or chooses not to participate.",
      "Selected exhibitors must pay the remaining stall amount within the communicated deadline.",
      "Stall confirmation is subject to completion of the required payment.",
      "Failure to complete payment within the deadline may result in cancellation of stall allocation.",
      "Withdrawal or non-participation after selection does not qualify for a refund of the ₹499 application fee.",
    ],
  },
  {
    title: "3. Visitor Guidelines",
    items: [
      "Visitors must follow the event timings and entry instructions.",
      "Children must be accompanied by parents or guardians.",
      "Visitors are requested to maintain decorum and respect exhibitors, staff and other visitors.",
      "Visitors must not damage stalls, products, displays or venue property.",
      "All purchases and transactions are directly between visitors and exhibitors.",
      "Visitors are advised to verify product quality and pricing before making purchases.",
      "Photography and videography must respect the privacy and consent of exhibitors and other visitors.",
      "Any inappropriate behaviour, harassment or misconduct may result in removal from the venue.",
    ],
  },
  {
    title: "4. Safety & Security",
    items: [
      "Participants must follow all safety instructions issued by the organising team.",
      "Dangerous, illegal or prohibited items are not allowed.",
      "Exhibitors are responsible for the safety of their products, cash, equipment and personal belongings.",
      "Visitors and exhibitors should report any emergency, suspicious activity or safety concern to the event team.",
      "Electrical equipment and installations must be used only with prior approval.",
    ],
  },
  {
    title: "5. Cancellation & Event Changes",
    items: [
      "The organising team reserves the right to modify event schedules, stall layouts or operational arrangements when required.",
      "WOOWOO Art House reserves the right to postpone, reschedule or cancel the exhibition due to unforeseen circumstances, emergencies or other unavoidable situations.",
      "Any applicable refund or adjustment arrangements in such circumstances will be communicated by the organising team, subject to applicable law.",
      "Any cancellation or withdrawal request by an exhibitor must be communicated directly to the organising team.",
    ],
  },
  {
    title: "6. General Terms & Disclaimers",
    items: [
      "WOOWOO Art House does not guarantee any specific sales, revenue, customer footfall or business growth for exhibitors.",
      "Exhibitors are solely responsible for the quality, authenticity, pricing and legality of their products and services.",
      "WOOWOO Art House is not responsible for individual transactions, product warranties, exchanges or disputes between buyers and exhibitors.",
      "Participants are responsible for their personal belongings, inventory and valuables.",
      "Exhibitors must ensure that their products, artwork and displayed materials do not violate any third-party intellectual property rights.",
      "The organising team may deny participation or entry in case of violation of event guidelines.",
      "The organising team may capture photographs and videos during the exhibition for promotional, marketing and documentation purposes.",
      "Registration information will be used for application processing, event coordination and official communication.",
      "All participants must comply with applicable laws and venue rules.",
    ],
  },
  {
    title: "7. Agreement & Acceptance",
    items: [
      "By submitting an application, exhibitors confirm that they have read and agreed to the applicable guidelines, terms and conditions.",
      "By entering the exhibition premises, visitors agree to follow the visitor guidelines and venue instructions.",
      "The decisions of the WOOWOO Art House organising team regarding event management, selection and stall allocation will be final, subject to applicable law.",
    ],
  },
];

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function ExhibitTermsModal({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-[480px] flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exhibit-terms-title"
      >
        <div className="flex items-start justify-between gap-3 border-b border-violet-100 px-4 py-4">
          <div>
            <h2 id="exhibit-terms-title" className="text-[18px] font-black text-[#3b0764]">
              Guidelines & Terms
            </h2>
            <p className="mt-0.5 text-[12px] font-semibold text-slate-500">
              4th Creative Exhibition · 23rd & 24th January 2027 · Bhilai
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-violet-50 text-[#6d28d9]"
            aria-label="Close terms"
          >
            <X size={16} />
          </button>
        </div>

        <div className="overflow-y-auto px-4 py-4">
          <p className="text-[12px] leading-relaxed text-slate-600">
            Please read the following guidelines and terms before applying as an exhibitor or attending as a visitor.
          </p>
          {sections.map((section) => (
            <section key={section.title} className="mt-4">
              <h3 className="text-[13px] font-extrabold text-[#4c1d95]">{section.title}</h3>
              <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-[12px] leading-relaxed text-slate-600">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          <p className="mt-4 text-[12px] font-semibold leading-relaxed text-[#3b0764]">
            Let’s celebrate creativity, support independent creators and build a vibrant creative community!
          </p>
        </div>

        <div className="border-t border-violet-100 px-4 py-3">
          <a
            href={TERMS_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#6d28d9] to-[#4c1d95] py-3 text-[14px] font-extrabold text-white"
          >
            Open terms PDF
          </a>
        </div>
      </div>
    </div>
  );
}

import {useState} from 'react';
import {X, MessageCircle, ChevronLeft, ChevronRight} from 'lucide-react';
import {motion, AnimatePresence} from 'framer-motion';
import {
  type ActivityItem,
  getActivityWhatsAppUrl,
} from '../../../data/activitiesData';
import {recordPortalEnquiry} from '../../../services/enquiry.service';

type Props = {
  activity: ActivityItem | null;
  onClose: () => void;
};

export default function ActivityDetailsModal({activity, onClose}: Props) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  if (!activity) return null;

  const handleQuery = () => {
    recordPortalEnquiry({
      enquiryType: 'Service',
      itemName: `Activity: ${activity.name}`,
      description: `Customer queried ${activity.name} (₹${activity.pricePerHead}/head).`,
    });

    const url = getActivityWhatsAppUrl(activity, 1);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const nextImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImgIdx(prev => (prev + 1) % activity.images.length);
  };

  const prevImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImgIdx(prev => (prev - 1 + activity.images.length) % activity.images.length);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        />

        {/* Modal Box */}
        <motion.div
          initial={{y: '100%'}}
          animate={{y: 0}}
          exit={{y: '100%'}}
          transition={{type: 'spring', damping: 26, stiffness: 240}}
          className="relative z-10 flex max-h-[92dvh] h-auto w-full max-w-lg flex-col rounded-t-[32px] sm:rounded-[28px] bg-white shadow-2xl overflow-hidden border-t sm:border border-slate-100"
        >
          {/* Mobile Top Drag indicator */}
          <div className="flex sm:hidden shrink-0 justify-center py-2.5">
            <div className="h-1.5 w-12 rounded-full bg-[#E5E7EB]" />
          </div>

          {/* Header */}
          <div className="relative shrink-0 px-5 py-3.5 flex items-center justify-between border-b border-slate-100 bg-white">
            <h2 className="text-base font-black text-slate-900 leading-none">
              Activity Details
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
              aria-label="Close"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {/* Images */}
            <div className="relative overflow-hidden rounded-2xl bg-slate-900 aspect-[16/10]">
              <img
                src={activity.images[activeImgIdx]}
                alt={`${activity.name} photo ${activeImgIdx + 1}`}
                className="h-full w-full object-cover"
              />

              {activity.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImg}
                    className="absolute left-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs hover:bg-black/60 transition cursor-pointer"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextImg}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs hover:bg-black/60 transition cursor-pointer"
                    aria-label="Next"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 bg-black/30 backdrop-blur-xs px-2 py-0.5 rounded-full">
                    {activity.images.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImgIdx(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          activeImgIdx === idx ? 'w-3.5 bg-white' : 'w-1.5 bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Name and Price */}
            <div className="flex items-start justify-between gap-3 pt-1">
              <h3 className="text-xl font-black text-slate-900 leading-snug">
                {activity.name}
              </h3>
              <div className="text-right shrink-0">
                <span className="text-2xl font-black text-[#EA580C] leading-none">
                  ₹{activity.pricePerHead}
                </span>
                <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  / per head
                </span>
              </div>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="sticky bottom-0 bg-white border-t border-slate-100 p-4 z-10 flex justify-end">
            <button
              type="button"
              onClick={handleQuery}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#D97706] text-white text-sm font-extrabold flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Query Now</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

import {useState} from 'react';
import {X, MessageCircle, ChevronLeft, ChevronRight} from 'lucide-react';
import {motion, AnimatePresence} from 'framer-motion';
import {
  ACTIVITIES_LIST,
  type ActivityItem,
  getActivityWhatsAppUrl,
} from '../../data/activitiesData';
import {recordPortalEnquiry} from '../../services/enquiry.service';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  selectedActivityId?: string;
};

function ActivityCard({activity}: {activity: ActivityItem}) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);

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
    <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200 bg-white shadow-2xs hover:border-[#EA580C]/40 transition">
      {/* Images Carousel */}
      <div className="relative w-full sm:w-56 aspect-[16/10] sm:aspect-auto sm:h-auto shrink-0 overflow-hidden rounded-lg sm:rounded-xl bg-slate-100">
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
              className="absolute left-1.5 top-1/2 -translate-y-1/2 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs hover:bg-black/60 transition"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              onClick={nextImg}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs hover:bg-black/60 transition"
              aria-label="Next image"
            >
              <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <div className="absolute bottom-1.5 sm:bottom-2 left-1/2 -translate-x-1/2 flex gap-1 bg-black/30 backdrop-blur-xs px-2 py-0.5 rounded-full">
              {activity.images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`h-1 sm:h-1.5 rounded-full transition-all ${
                    activeImgIdx === idx ? 'w-3 sm:w-3.5 bg-white' : 'w-1 sm:w-1.5 bg-white/50'
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Details: Name, Price/perhead */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Name & Price */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-3">
            <h3 className="text-xs sm:text-base lg:text-lg font-black text-slate-900 leading-tight line-clamp-2">
              {activity.name}
            </h3>
            <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-start gap-1 shrink-0">
              <span className="text-sm sm:text-lg font-black text-[#EA580C] leading-none">
                ₹{activity.pricePerHead}
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                / head
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-3 sm:mt-4 pt-2 sm:pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={handleQuery}
            className="w-full sm:w-auto px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl bg-[#EA580C] hover:bg-[#D97706] text-white text-[11px] sm:text-sm font-extrabold flex items-center justify-center gap-1 sm:gap-1.5 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Query Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ActivitiesCatalogueModal({
  isOpen,
  onClose,
  selectedActivityId,
}: Props) {
  if (!isOpen) return null;

  const activities = selectedActivityId
    ? [...ACTIVITIES_LIST].sort((a, b) =>
        a.id === selectedActivityId ? -1 : b.id === selectedActivityId ? 1 : 0
      )
    : ACTIVITIES_LIST;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        />

        {/* Modal Window */}
        <motion.div
          initial={{y: '100%'}}
          animate={{y: 0}}
          exit={{y: '100%'}}
          transition={{type: 'spring', damping: 26, stiffness: 240}}
          className="relative z-10 flex max-h-[92dvh] h-full sm:h-[85vh] w-full max-w-3xl flex-col rounded-t-[32px] sm:rounded-[28px] bg-white shadow-2xl overflow-hidden border-t sm:border border-slate-100"
        >
          {/* Mobile Top Drag Indicator */}
          <div className="flex sm:hidden shrink-0 justify-center py-2.5">
            <div className="h-1.5 w-12 rounded-full bg-[#E5E7EB]" />
          </div>

          {/* Clean Modal Header */}
          <div className="relative shrink-0 px-5 py-3.5 flex items-center justify-between border-b border-slate-100 bg-white">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-black text-slate-900 leading-none">
                Activities
              </h2>
              <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                {activities.length}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
              aria-label="Close"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Scrollable Catalogue List of All Activities */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-5 grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-4">
            {activities.map(activity => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

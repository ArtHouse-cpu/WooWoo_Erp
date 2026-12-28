import {useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {
  ChevronLeft,
  Search,
  MessageCircle,
  ChevronRight,
  LayoutGrid,
  Grid2X2,
} from 'lucide-react';
import {
  ACTIVITIES_LIST,
  type ActivityItem,
  getActivityWhatsAppUrl,
} from '../../data/activitiesData';
import {recordPortalEnquiry} from '../../services/enquiry.service';
import {useAuthStore} from '../../store/authStore';

function ActivityCatalogueCard({activity}: {activity: ActivityItem}) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const handleQuery = () => {
    recordPortalEnquiry({
      enquiryType: 'Service',
      itemName: `Activity: ${activity.name}`,
      description: `Customer enquired about ${activity.name} activity (₹${activity.pricePerHead}/head).`,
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
    <div className="flex flex-col rounded-xl sm:rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-2xs hover:shadow-md hover:border-orange-200 transition duration-200">
      {/* Images Carousel */}
      <div className="relative aspect-[16/10] sm:aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={activity.images[activeImgIdx]}
          alt={`${activity.name} photo ${activeImgIdx + 1}`}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
        />

        {activity.images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevImg}
              className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs hover:bg-black/60 transition cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              onClick={nextImg}
              className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs hover:bg-black/60 transition cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <div className="absolute bottom-1.5 sm:bottom-2 left-1/2 -translate-x-1/2 flex gap-1 bg-black/35 backdrop-blur-xs px-2 py-0.5 rounded-full">
              {activity.images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`h-1 sm:h-1.5 rounded-full transition-all ${
                    activeImgIdx === idx ? 'w-3 sm:w-4 bg-white' : 'w-1 sm:w-1.5 bg-white/50'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Details: Name, Price, Query Button */}
      <div className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-3">
          <h3 className="text-xs sm:text-base lg:text-lg font-black text-slate-900 leading-tight line-clamp-2">
            {activity.name}
          </h3>
          <div className="flex sm:flex-col items-baseline sm:items-end justify-between sm:justify-start gap-1 shrink-0">
            <span className="text-sm sm:text-lg lg:text-xl font-black text-[#EA580C] leading-none">
              ₹{activity.pricePerHead}
            </span>
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              / head
            </span>
          </div>
        </div>

        {/* Query Now Button */}
        <div className="mt-3 sm:mt-5 pt-2 sm:pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={handleQuery}
            className="w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-lg sm:rounded-xl bg-[#EA580C] hover:bg-[#D97706] text-white text-[11px] sm:text-sm font-extrabold flex items-center justify-center gap-1 sm:gap-1.5 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Query Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ActivitiesPage() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore(s => s.isAuthenticated);
  const [search, setSearch] = useState('');
  const [columns, setColumns] = useState<2 | 3>(3);

  const filteredActivities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ACTIVITIES_LIST;
    return ACTIVITIES_LIST.filter(act =>
      act.name.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="min-h-screen bg-[#FBFBFE] text-slate-900 pb-20">
      {/* Sticky Header with Title on Top and Search Bar Below */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur-md px-4 py-3 sm:px-6 lg:px-8 xl:px-10">
        <div className="w-full space-y-3">
          {/* Top Row: Back button, Activities Title, and 2-2 / 3-3 Column Switcher */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (window.history.length > 1) {
                    navigate(-1);
                  } else {
                    navigate(isAuthenticated ? '/home' : '/services/activities');
                  }
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                aria-label="Back"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-none">
                  Activities
                </h1>
                <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full">
                  {filteredActivities.length} items
                </span>
              </div>
            </div>

            {/* 2-2 vs 3-3 in one row toggle for web view */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/60">
              <button
                type="button"
                onClick={() => setColumns(2)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  columns === 2
                    ? 'bg-white text-slate-900 shadow-2xs font-black'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="2 in a row"
              >
                <Grid2X2 className="h-3.5 w-3.5 text-[#EA580C]" />
                <span>2 in a row</span>
              </button>
              <button
                type="button"
                onClick={() => setColumns(3)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  columns === 3
                    ? 'bg-white text-slate-900 shadow-2xs font-black'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="3 in a row"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-[#EA580C]" />
                <span>3 in a row</span>
              </button>
            </div>
          </div>

          {/* Below it: Full Screen Length Search Bar */}
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search activities by name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-10 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-800 outline-none transition focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/10 shadow-2xs placeholder:text-slate-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Full Screen Length Catalogue Grid */}
      <main className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 pt-4 sm:pt-6">
        {filteredActivities.length > 0 ? (
          <div
            className={`grid gap-3 sm:gap-5 lg:gap-6 ${
              columns === 3
                ? 'grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-2 lg:grid-cols-2'
            }`}
          >
            {filteredActivities.map(activity => (
              <ActivityCatalogueCard key={activity.id} activity={activity} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center max-w-md mx-auto">
            <h3 className="text-sm font-black text-slate-800">No activities found</h3>
            <p className="mt-1 text-xs text-slate-500">
              No activity matches &ldquo;{search}&rdquo;. Try another search term.
            </p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-3 inline-block rounded-xl bg-slate-100 px-4 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

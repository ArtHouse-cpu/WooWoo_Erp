import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {useNavigate} from 'react-router-dom';
import {useForm} from 'react-hook-form';
import {z} from 'zod';
import {zodResolver} from '@hookform/resolvers/zod';
import {
  Calendar,
  ChevronLeft,
  Crown,
  Gift,

  LogOut,
  Mail,
  Phone,
  User,
  X,
} from 'lucide-react';
import {toast} from 'sonner';
import Swal from 'sweetalert2';
import {authApi} from '../../services/auth.service';
import {getErrorMessage} from '../../services/axios';
import {useAuthStore} from '../../store/authStore';
import {useIsDesktop} from '../../hooks/useIsDesktop';

const schema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Enter a valid email').or(z.literal('')).optional(),
  dob: z.string().optional(),
  gender: z.enum(['male', 'female', 'other', '']).optional(),
});

type FormValues = z.infer<typeof schema>;

const genders = [
  {
    value: 'male' as const,
    label: 'Male',
    icon: (
      <svg viewBox="0 0 32 32" className="mb-1.5 h-9 w-9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 17c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5z" />
        <path d="M9 27c0-3.87 3.13-7 7-7s7 3.13 7 7" />
        <path d="M11 12a1.5 1.5 0 0 0-1.5 1.5M21 12a1.5 1.5 0 0 1 1.5 1.5" />
        <path d="M11 7.5c1-1 2.5-1.5 5-1.5s4 .5 5 1.5" />
      </svg>
    ),
  },
  {
    value: 'female' as const,
    label: 'Female',
    icon: (
      <svg viewBox="0 0 32 32" className="mb-1.5 h-9 w-9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 17c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5z" />
        <path d="M9 27c0-3.87 3.13-7 7-7s7 3.13 7 7" />
        <path d="M11 7c-2 2-3 5-3 8v3a2 2 0 0 0 2 2h0" />
        <path d="M21 7c2 2 3 5 3 8v3a2 2 0 0 1-2 2h0" />
      </svg>
    ),
  },
  {
    value: 'other' as const,
    label: 'Others',
    icon: (
      <svg viewBox="0 0 32 32" className="mb-1.5 h-9 w-9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 17c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5z" />
        <path d="M9 27c0-3.87 3.13-7 7-7s7 3.13 7 7" />
        <path d="M11 9c0-1.5 1.5-3 5-3s5 1.5 5 3c0 .5-.5 1-1 1-1.5 0-2.5-1-4-1s-2.5 1-4 1c-.5 0-1-.5-1-1z" />
      </svg>
    ),
  },
];

const genderStyleConfig = {
  male: {
    active: 'border-[#EA580C] bg-[#FFF8F2] text-[#EA580C] shadow-xs ring-2 ring-[#EA580C]/20',
    inactive: 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700 shadow-2xs',
    iconActive: 'text-[#EA580C]',
    iconInactive: 'text-slate-400',
  },
  female: {
    active: 'border-[#EA580C] bg-[#FFF8F2] text-[#EA580C] shadow-xs ring-2 ring-[#EA580C]/20',
    inactive: 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700 shadow-2xs',
    iconActive: 'text-[#EA580C]',
    iconInactive: 'text-slate-400',
  },
  other: {
    active: 'border-[#EA580C] bg-[#FFF8F2] text-[#EA580C] shadow-xs ring-2 ring-[#EA580C]/20',
    inactive: 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700 shadow-2xs',
    iconActive: 'text-[#EA580C]',
    iconInactive: 'text-slate-400',
  },
};

const toDateInput = (value?: string | null) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toISOString().slice(0, 10);
};

const fieldClass =
  'rounded-[14px] border border-slate-200 bg-white py-3.5 shadow-2xs transition-all duration-200 focus-within:border-[#EA580C] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#EA580C]/15 hover:border-slate-300';

export default function ProfilePage({
  asModal = false,
  onClose,
}: {
  asModal?: boolean;
  onClose?: () => void;
} = {}) {
  const navigate = useNavigate();
  const {customer, setCustomer, logout} = useAuthStore();
  const [loading, setLoading] = useState(false);
  const isDesktop = useIsDesktop();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: customer?.name || '',
      email: customer?.email || '',
      dob: toDateInput(customer?.dob),
      gender: (customer?.gender as FormValues['gender']) || '',
    },
  });

  const gender = form.watch('gender');

  useEffect(() => {
    if (!customer || form.formState.isDirty) return;
    form.reset({
      name: customer.name || '',
      email: customer.email || '',
      dob: toDateInput(customer.dob),
      gender: (customer.gender as FormValues['gender']) || '',
    });
  }, [customer, form]);

  useEffect(() => {
    let cancelled = false;
    void authApi
      .me()
      .then(({data}) => {
        if (!cancelled && data.data) setCustomer(data.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [setCustomer]);

  const onSave = form.handleSubmit(async values => {
    setLoading(true);
    try {
      const {data} = await authApi.updateProfile({
        name: values.name,
        email: values.email || undefined,
        dob: values.dob || undefined,
        gender: values.gender || undefined,
      });
      if (data.data) setCustomer(data.data);
      toast.success(data.message || 'Profile updated');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update profile'));
    } finally {
      setLoading(false);
    }
  });

  const onLogout = async () => {
    const result = await Swal.fire({
      title: 'Log out?',
      text: 'Are you sure you want to log out?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, log out',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#9CA3AF',
    });
    if (!result.isConfirmed) return;

    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    logout();
    navigate('/login', {replace: true});
  };

  const initial = (customer?.name || 'C').charAt(0).toUpperCase();

  const rawPhone = String(customer?.mobile || '').trim();
  const formattedPhone = rawPhone
    ? rawPhone.startsWith('+')
      ? rawPhone
      : rawPhone.length === 10
      ? `+91 ${rawPhone}`
      : rawPhone
    : 'Not available';

  const actionButtons = (
    <div className="sticky bottom-0 z-20 shrink-0 border-t border-slate-100 bg-white/95 px-5 py-3.5 shadow-[0_-8px_24px_rgba(0,0,0,0.04)] backdrop-blur-md">
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-[14px] bg-[#EA580C] hover:bg-[#D97706] py-3.5 px-4 text-[15px] font-extrabold text-white shadow-md shadow-orange-500/25 transition-all duration-200 active:scale-[0.99] border-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        ) : null}
        <span>Update Profile</span>
      </button>
    </div>
  );

  const formatJoinedDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const rawMembership = String(
    customer?.membershipType ||
      (customer as any)?.membership ||
      (customer as any)?.membershipPlan?.planId ||
      (customer as any)?.membershipPlan?.displayName ||
      '',
  ).trim();

  const isEliteMember =
    rawMembership.toLowerCase().includes('elite') ||
    String((customer as any)?.membershipPlan?.planId || '').toLowerCase().includes('elite') ||
    String((customer as any)?.membershipPlan?.displayName || '').toLowerCase().includes('elite');

  const isPremiumMember =
    rawMembership.toLowerCase().includes('premium') ||
    String((customer as any)?.membershipPlan?.planId || '').toLowerCase().includes('premium') ||
    String((customer as any)?.membershipPlan?.displayName || '').toLowerCase().includes('premium');

  const membershipLabel =
    rawMembership && rawMembership.toLowerCase() !== 'none'
      ? isEliteMember
        ? 'Elite Member'
        : isPremiumMember
        ? 'Premium Member'
        : `${rawMembership.charAt(0).toUpperCase()}${rawMembership.slice(1)} Member`
      : '';

  const membershipLine = membershipLabel
    ? customer?.membershipEndDate
      ? `${membershipLabel} (${formatJoinedDate(customer.membershipEndDate)})`
      : membershipLabel
    : '';

  const profileIdentity = (
    <div className="mb-6 rounded-[20px] bg-gradient-to-r from-[#FFF0EB] via-[#FFF8F2] to-white border border-orange-200/70 p-4 sm:p-5 shadow-xs relative overflow-hidden">
      <div className="flex items-center gap-3.5 relative z-10">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-tr from-[#EA580C] to-[#F97316] text-[22px] font-black text-white shadow-md shadow-orange-500/25 ring-2 ring-white ring-offset-2 ring-offset-orange-200">
          {customer?.profileImage ? (
            <img src={customer.profileImage} alt="" className="h-full w-full object-cover" />
          ) : (
            initial
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-black text-slate-900 tracking-tight">
            {customer?.name || 'My Profile'}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {customer?.createdAt ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-orange-200/60 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 shadow-2xs">
                Joined {formatJoinedDate(customer.createdAt)}
              </span>
            ) : null}
            {membershipLabel ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold shadow-xs ${
                  customer?.membershipExpired
                    ? 'bg-rose-100 text-rose-700 border border-rose-300'
                    : isEliteMember
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                    : isPremiumMember
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                    : 'bg-gradient-to-r from-[#EA580C] to-[#D97706] text-white'
                }`}
              >
                <Crown className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                <span>{membershipLine}</span>
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );

  const profileFields = (
    <div className="space-y-4">
      {/* 1. Full name */}
      <label className="block min-w-0 space-y-1.5">
        <span className="text-[14px] font-bold text-slate-800">
          Full name <span className="text-rose-500">*</span>
        </span>
        <div className={`flex items-center gap-3 px-4 ${fieldClass}`}>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF0EB] text-[#EA580C]">
            <User className="h-4 w-4" strokeWidth={2} />
          </div>
          <input
            placeholder="Full name"
            className="w-full min-w-0 border-0 bg-transparent text-[15px] font-medium text-slate-900 outline-none placeholder:text-slate-400"
            {...form.register('name')}
          />
        </div>
        {form.formState.errors.name ? (
          <span className="text-xs font-semibold text-rose-500">{form.formState.errors.name.message}</span>
        ) : null}
      </label>

      {/* 2. Phone number field below Full name (non-editable) */}
      <label className="block min-w-0 space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-bold text-slate-800">
            Phone number
          </span>
        
        </div>
        <div className="flex items-center gap-3 rounded-[14px] border border-slate-200 bg-slate-50/90 px-4 py-3.5 shadow-2xs cursor-not-allowed">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-slate-600">
            <Phone className="h-4 w-4" strokeWidth={2} />
          </div>
          <input
            type="text"
            readOnly
            disabled
            value={formattedPhone}
            className="w-full min-w-0 border-0 bg-transparent text-[15px] font-semibold text-slate-700 outline-none cursor-not-allowed select-none"
          />
          {rawPhone ? (
            <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-600 border border-emerald-200/60">
              Verified
            </span>
          ) : null}
        </div>
      </label>

      {/* 3. Email and Birthday (2 cols on desktop, 1 col on mobile) */}
      <div className={`grid gap-4 ${isDesktop && !asModal ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <label className="block min-w-0 space-y-1.5">
          <span className="text-[14px] font-bold text-slate-800">
            Email
          </span>
          <div className={`flex items-center gap-3 px-4 ${fieldClass}`}>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF0EB] text-[#EA580C]">
              <Mail className="h-4 w-4" strokeWidth={2} />
            </div>
            <input
              type="email"
              placeholder="Email address"
              className="w-full min-w-0 border-0 bg-transparent text-[15px] font-medium text-slate-900 outline-none placeholder:text-slate-400"
              {...form.register('email')}
            />
          </div>
          {form.formState.errors.email ? (
            <span className="text-xs font-semibold text-rose-500">{form.formState.errors.email.message}</span>
          ) : null}
        </label>

        <label className="block min-w-0 space-y-1.5">
          <span className="text-[14px] font-bold text-slate-800">Birthday</span>
          <div className={`flex items-center gap-3 px-4 ${fieldClass}`}>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF0EB] text-[#EA580C]">
              <Calendar className="h-4 w-4" strokeWidth={2} />
            </div>
            <input
              type="date"
              className="w-full min-w-0 border-0 bg-transparent text-[15px] font-medium text-slate-900 outline-none"
              {...form.register('dob')}
            />
          </div>
        </label>
      </div>

      {/* Birthday Promo Card in theme warm colors */}
      <div className="flex items-center gap-3 rounded-[14px] bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-200/80 p-3.5 text-[13px] leading-snug text-slate-700 shadow-2xs">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EA580C] text-white shadow-xs">
          <Gift className="h-4 w-4" strokeWidth={2.2} />
        </div>
        <div className="min-w-0 flex-1">
          Add your birthday to unlock{' '}
          <span className="font-extrabold text-[#EA580C]">
            exclusive rewards, cashback &amp; special gifts!
          </span>
        </div>
      </div>

      {/* Gender Selection */}
      <div>
        <p className="mb-2 text-[14px] font-bold text-slate-800">Gender</p>
        <div className="grid grid-cols-3 gap-2.5">
          {genders.map(item => {
            const config = genderStyleConfig[item.value];
            const isSelected = gender === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => form.setValue('gender', item.value, {shouldDirty: true})}
                className={`flex flex-col items-center justify-center rounded-[16px] border px-2 py-3.5 transition-all duration-200 cursor-pointer ${
                  isSelected ? config.active : config.inactive
                }`}
              >
                <div className={`transition-colors duration-200 ${isSelected ? config.iconActive : config.iconInactive}`}>
                  {item.icon}
                </div>
                <span className={`text-[13px] ${isSelected ? 'font-bold' : 'font-semibold'}`}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  if (asModal) {
    return createPortal(
      <div
        className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-6"
        onClick={onClose}
      >
        <form
          onSubmit={onSave}
          onClick={event => event.stopPropagation()}
          className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-white border border-slate-200 shadow-2xl sm:rounded-[28px]"
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900">
                My Profile
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                aria-label="Close profile"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            {profileIdentity}
            {profileFields}
          </div>
          {actionButtons}
        </form>
      </div>,
      document.body,
    );
  }

  if (!isDesktop) {
    return (
      <form onSubmit={onSave} className="flex min-h-dvh flex-col bg-[#FBFBFE]">
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
              aria-label="Go back"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
            </button>
            <h2 className="text-base font-black text-slate-900">
              My Profile
            </h2>
            <button
              type="button"
              onClick={onLogout}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-rose-200 bg-rose-50 text-rose-600 shadow-2xs hover:bg-rose-100 transition cursor-pointer"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut className="h-4 w-4 text-rose-600" strokeWidth={2.2} />
            </button>
          </div>
          {profileIdentity}
          {profileFields}
        </div>
        {actionButtons}
      </form>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBFBFE] px-4 py-8 sm:px-8">
      <form onSubmit={onSave} className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-2xl flex-col">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-xs">
          <div className="min-h-0 flex-1 overflow-y-auto p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 transition cursor-pointer"
                aria-label="Go back"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
              </button>
              <h2 className="text-lg font-black text-slate-900">
                My Profile
              </h2>
              <button
                type="button"
                onClick={onLogout}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-rose-200 bg-rose-50 text-rose-600 shadow-2xs hover:bg-rose-100 transition cursor-pointer"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut className="h-4 w-4 text-rose-600" strokeWidth={2.2} />
              </button>
            </div>
            {profileIdentity}
            {profileFields}
          </div>
          {actionButtons}
        </div>
      </form>
    </div>
  );
}

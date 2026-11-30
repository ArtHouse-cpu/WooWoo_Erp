import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {useNavigate} from 'react-router-dom';
import {useForm} from 'react-hook-form';
import {z} from 'zod';
import {zodResolver} from '@hookform/resolvers/zod';
import {Calendar, ChevronLeft, Crown, Gift, LogOut, Mail, User, X} from 'lucide-react';
import {toast} from 'sonner';
import Swal from 'sweetalert2';
import {Button} from '../../components/ui/Button';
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
      <svg viewBox="0 0 32 32" className="mb-1.5 h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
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
      <svg viewBox="0 0 32 32" className="mb-1.5 h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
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
      <svg viewBox="0 0 32 32" className="mb-1.5 h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 17c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5z" />
        <path d="M9 27c0-3.87 3.13-7 7-7s7 3.13 7 7" />
        <path d="M11 9c0-1.5 1.5-3 5-3s5 1.5 5 3c0 .5-.5 1-1 1-1.5 0-2.5-1-4-1s-2.5 1-4 1c-.5 0-1-.5-1-1z" />
      </svg>
    ),
  },
];

const genderStyleConfig = {
  male: {
    active: 'border-sky-500 bg-gradient-to-b from-sky-100 via-sky-50 to-white text-sky-800 shadow-[0_4px_16px_rgba(14,165,233,0.22)] ring-2 ring-sky-400/50',
    inactive: 'border-sky-100/80 bg-white/90 hover:border-sky-300 hover:bg-sky-50/50 text-slate-700 shadow-xs',
    iconActive: 'text-sky-600',
    iconInactive: 'text-sky-400',
  },
  female: {
    active: 'border-rose-500 bg-gradient-to-b from-rose-100 via-rose-50 to-white text-rose-800 shadow-[0_4px_16px_rgba(244,63,94,0.22)] ring-2 ring-rose-400/50',
    inactive: 'border-rose-100/80 bg-white/90 hover:border-rose-300 hover:bg-rose-50/50 text-slate-700 shadow-xs',
    iconActive: 'text-rose-600',
    iconInactive: 'text-rose-400',
  },
  other: {
    active: 'border-purple-500 bg-gradient-to-b from-purple-100 via-purple-50 to-white text-purple-800 shadow-[0_4px_16px_rgba(168,85,247,0.22)] ring-2 ring-purple-400/50',
    inactive: 'border-purple-100/80 bg-white/90 hover:border-purple-300 hover:bg-purple-50/50 text-slate-700 shadow-xs',
    iconActive: 'text-purple-600',
    iconInactive: 'text-purple-400',
  },
};

const toDateInput = (value?: string | null) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toISOString().slice(0, 10);
};

const fieldClass =
  'rounded-[14px] border-violet-200/80 bg-white/95 py-3.5 shadow-[0_2px_8px_rgba(124,58,237,0.03)] transition-all duration-200 focus-within:border-violet-500 focus-within:bg-white focus-within:shadow-[0_0_0_3.5px_rgba(139,92,246,0.18)] hover:border-violet-300';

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

  const actionButtons = (
    <div className="sticky bottom-0 z-20 shrink-0 border-t border-violet-100/80 bg-white/95 px-5 py-3.5 shadow-[0_-10px_30px_rgba(124,58,237,0.08)] backdrop-blur-md">
      <Button
        type="submit"
        loading={loading}
        className="w-full rounded-[14px] bg-gradient-to-r from-violet-600 via-indigo-600 to-fuchsia-600 py-[15px] text-[15px] font-bold text-white shadow-[0_6px_22px_rgba(124,58,237,0.35)] transition-all duration-200 hover:opacity-95 hover:shadow-[0_8px_28px_rgba(124,58,237,0.45)] active:scale-[0.99] border-0"
      >
        Update Profile
      </Button>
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
    <div className="mb-6 rounded-[20px] bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-indigo-500/10 border border-violet-200/60 p-4 sm:p-5 shadow-[0_4px_20px_rgba(124,58,237,0.05)] relative overflow-hidden">
      <div className="flex items-center gap-3.5 relative z-10">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-tr from-violet-600 via-indigo-600 to-fuchsia-500 text-[22px] font-black text-white shadow-[0_4px_16px_rgba(124,58,237,0.35)] ring-2 ring-white ring-offset-2 ring-offset-violet-300">
          {customer?.profileImage ? (
            <img src={customer.profileImage} alt="" className="h-full w-full object-cover" />
          ) : (
            initial
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-black text-slate-900 tracking-tight">
            {customer?.name || 'My profile'}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {customer?.createdAt ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 border border-violet-200/50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 shadow-xs">
                Joined {formatJoinedDate(customer.createdAt)}
              </span>
            ) : null}
            {membershipLabel ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold shadow-xs ${
                  customer?.membershipExpired
                    ? 'bg-rose-100 text-rose-700 border border-rose-300'
                    : isEliteMember
                    ? 'bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 text-white shadow-purple-500/20'
                    : isPremiumMember
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/20'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-500/20'
                }`}
              >
                <Crown className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                <span>{membershipLine}</span>
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {/* Decorative ambient corner glow */}
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-fuchsia-400/20 to-violet-400/20 blur-xl" />
    </div>
  );

  const profileFields = (
    <>
      <div className={`grid gap-3 ${isDesktop && !asModal ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <label className="block min-w-0 space-y-2">
          <span className="text-[14px] font-bold text-slate-800">
            Full name <span className="text-rose-500">*</span>
          </span>
          <div className={`flex items-center gap-3 border bg-white px-4 ${fieldClass}`}>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-100/80 text-violet-600">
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

        <label className="block min-w-0 space-y-2">
          <span className="text-[14px] font-bold text-slate-800">
            Email
          </span>
          <div className={`flex items-center gap-3 border bg-white px-4 ${fieldClass}`}>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100/80 text-indigo-600">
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
      </div>

      <label className="block space-y-2">
        <span className="text-[14px] font-bold text-slate-800">Birthday</span>
        <div className={`flex items-center gap-3 border bg-white px-4 ${fieldClass}`}>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-pink-100/80 text-pink-600">
            <Calendar className="h-4 w-4" strokeWidth={2} />
          </div>
          <input
            type="date"
            className="w-full min-w-0 border-0 bg-transparent text-[15px] font-medium text-slate-900 outline-none"
            {...form.register('dob')}
          />
        </div>
      </label>

      <div className="flex items-center gap-3 rounded-[14px] bg-gradient-to-r from-amber-50 via-rose-50 to-violet-50 border border-amber-200/80 p-3.5 text-[13px] leading-snug text-slate-700 shadow-xs shadow-amber-500/5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-400 via-rose-400 to-pink-500 text-white shadow-xs shadow-rose-500/25">
          <Gift className="h-4 w-4" strokeWidth={2.2} />
        </div>
        <div className="min-w-0 flex-1">
          Add your birthday to unlock{' '}
          <span className="font-extrabold bg-gradient-to-r from-amber-600 via-rose-600 to-violet-600 bg-clip-text text-transparent">
            exclusive rewards, cashback &amp; special gifts!
          </span>
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-[14px] font-bold text-slate-800">Gender</p>
        <div className="grid grid-cols-3 gap-2.5">
          {genders.map(item => {
            const config = genderStyleConfig[item.value];
            const isSelected = gender === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => form.setValue('gender', item.value, {shouldDirty: true})}
                className={`flex flex-col items-center justify-center rounded-[16px] border px-2 py-4 transition-all duration-200 cursor-pointer ${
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
    </>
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
          className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] bg-gradient-to-b from-[#FAF5FF] via-white to-white border border-violet-100/90 shadow-[0_25px_60px_rgba(124,58,237,0.2)] sm:rounded-[28px]"
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold bg-gradient-to-r from-violet-700 to-indigo-700 bg-clip-text text-transparent">
                My profile
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-200/70 bg-white/90 text-violet-600 transition hover:bg-violet-50 hover:border-violet-300 cursor-pointer"
                aria-label="Close profile"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {profileIdentity}
            <div className="space-y-4">{profileFields}</div>
          </div>
          {actionButtons}
        </form>
      </div>,
      document.body,
    );
  }

  if (!isDesktop) {
    return (
      <form onSubmit={onSave} className="flex min-h-dvh flex-col bg-gradient-to-b from-[#FAF5FF] via-[#FFF1F2]/25 to-white">
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-6">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-violet-200/70 bg-white/90 text-violet-700 shadow-[0_2px_8px_rgba(124,58,237,0.06)] transition hover:scale-95 hover:bg-violet-50 hover:border-violet-300 cursor-pointer"
              aria-label="Go back"
            >
              <ChevronLeft className="h-5 w-5 text-violet-700" strokeWidth={2.5} />
            </button>
            <h2 className="text-base font-extrabold bg-gradient-to-r from-violet-700 via-indigo-700 to-fuchsia-700 bg-clip-text text-transparent">
              My Profile
            </h2>
            <button
              type="button"
              onClick={onLogout}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-rose-200/80 bg-gradient-to-b from-rose-50 to-red-50 text-rose-600 shadow-[0_2px_8px_rgba(244,63,94,0.08)] transition hover:scale-95 hover:border-rose-300 hover:from-rose-100 hover:to-red-100 cursor-pointer"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut className="h-4 w-4 text-rose-600" strokeWidth={2.2} />
            </button>
          </div>
          {profileIdentity}
          <div className="space-y-4">{profileFields}</div>
        </div>
        {actionButtons}
      </form>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FAF5FF] via-[#F8FAFC] to-[#EFF6FF] px-4 py-8 sm:px-8 relative overflow-hidden">
      {/* Decorative ambient color accents */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-violet-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-fuchsia-400/12 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-indigo-400/12 blur-3xl" />

      <form onSubmit={onSave} className="relative z-10 mx-auto flex min-h-[calc(100dvh-4rem)] max-w-3xl flex-col">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] border border-violet-100/90 bg-white/95 shadow-[0_20px_60px_rgba(124,58,237,0.08)] backdrop-blur-xl">
          <div className="min-h-0 flex-1 overflow-y-auto p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-violet-200/70 bg-white/90 text-violet-700 shadow-[0_2px_8px_rgba(124,58,237,0.06)] transition hover:scale-95 hover:bg-violet-50 hover:border-violet-300 cursor-pointer"
                aria-label="Go back"
              >
                <ChevronLeft className="h-5 w-5 text-violet-700" strokeWidth={2.5} />
              </button>
              <h2 className="text-lg font-extrabold bg-gradient-to-r from-violet-700 via-indigo-700 to-fuchsia-700 bg-clip-text text-transparent">
                My Profile
              </h2>
              <button
                type="button"
                onClick={onLogout}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border border-rose-200/80 bg-gradient-to-b from-rose-50 to-red-50 text-rose-600 shadow-[0_2px_8px_rgba(244,63,94,0.08)] transition hover:scale-95 hover:border-rose-300 hover:from-rose-100 hover:to-red-100 cursor-pointer"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut className="h-4 w-4 text-rose-600" strokeWidth={2.2} />
              </button>
            </div>
            {profileIdentity}
            <div className="space-y-4">{profileFields}</div>
          </div>
          {actionButtons}
        </div>
      </form>
    </div>
  );
}

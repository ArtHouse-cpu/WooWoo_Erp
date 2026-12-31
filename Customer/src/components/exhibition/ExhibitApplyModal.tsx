import {useEffect, useState, type ReactNode} from 'react';
import {
  ArrowRight,
  Check,
  Crown,
  Armchair,
  Gamepad2,
  Gem,
  Link2,
  Lock,
  MoreHorizontal,
  Palette,
  Scissors,
  Shirt,
  Star,
  Store,
  User,
  Utensils,
  X,
} from 'lucide-react';
import {
  completeExhibitorApplication,
  createExhibitorOrder,
  verifyExhibitorPayment,
} from '../../services/exhibitor.service';
import {getErrorMessage} from '../../services/axios';
import {loadRazorpayScript, openRazorpayCheckout} from '../../utils/razorpayCheckout';

const HELP_WHATSAPP_URL = `https://wa.me/918073988123?text=${encodeURIComponent(
  'Hi, I need help with my stall application for the 4th Creative Exhibition.',
)}`;
const COMPLETION_TOKEN_KEY = 'exhibitorCompletionToken';
const PENDING_PAYMENT_KEY = 'exhibitorPendingPayment';
const PROSITE_PATTERN = /^(?:https?:\/\/)?(?:www\.)?1atives\.com\/(?:pro|biz)\/[a-z0-9][a-z0-9_-]*\/?$/i;
const PROSITE_FORMAT_MESSAGE = 'Enter a URL like 1atives.com/pro/your-name or 1atives.com/biz/your-name.';

function isPortfolioUrl(value: string) {
  const raw = value.trim();
  if (!raw) return false;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.hostname.includes('.');
  } catch {
    return false;
  }
}

const CATEGORIES = [
  {label: 'Art', icon: Palette},
  {label: 'Craft', icon: Scissors},
  {label: 'Fashion', icon: Shirt},
  {label: 'Accessories', icon: Gem},
  {label: 'Food', icon: Utensils},
  {label: 'Games', icon: Gamepad2},
  {label: 'Lifestyle', icon: Armchair},
  {label: 'Others', icon: MoreHorizontal},
] as const;

export default function ExhibitApplyModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 'pricing' | 'done'>(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [alternativePhone, setAlternativePhone] = useState('');
  const [prositeUrl, setPrositeUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [noProsite, setNoProsite] = useState(false);
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [completionToken, setCompletionToken] = useState('');
  const [pendingPayment, setPendingPayment] = useState<{
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const savedToken = sessionStorage.getItem(COMPLETION_TOKEN_KEY) || '';
    if (savedToken) {
      setCompletionToken(savedToken);
      setStep(2);
      setError('');
      return;
    }
    const savedPayment = sessionStorage.getItem(PENDING_PAYMENT_KEY);
    if (!savedPayment) return;
    try {
      const payment = JSON.parse(savedPayment) as {
        razorpayOrderId: string;
        razorpayPaymentId: string;
        razorpaySignature: string;
      };
      if (!payment.razorpayOrderId || !payment.razorpayPaymentId || !payment.razorpaySignature) return;
      setPendingPayment(payment);
      setStep(1);
      setError('Payment received, but confirmation failed. Tap Confirm payment.');
    } catch {
      sessionStorage.removeItem(PENDING_PAYMENT_KEY);
    }
  }, [open]);

  if (!open) return null;

  const resetAndClose = () => {
    const paidDetailsPending = Boolean(completionToken) && step !== 'done' && step !== 'pricing';
    setStep(paidDetailsPending ? 2 : 1);
    setName('');
    setPhone('');
    setAlternativePhone('');
    setPrositeUrl('');
    setPortfolioUrl('');
    setNoProsite(false);
    setCategory('');
    setError('');
    setSaving(false);
    setCheckoutOpen(false);
    if (!sessionStorage.getItem(PENDING_PAYMENT_KEY)) setPendingPayment(null);
    if (!paidDetailsPending) {
      setCompletionToken('');
      sessionStorage.removeItem(COMPLETION_TOKEN_KEY);
    }
    onClose();
  };

  const confirmPayment = async (payment: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) => {
    setPendingPayment(payment);
    sessionStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(payment));
    const verified = await verifyExhibitorPayment(payment);
    if (!verified.completionToken) {
      throw new Error('Payment received, but step 2 could not be opened. Contact us with your payment id.');
    }
    sessionStorage.setItem(COMPLETION_TOKEN_KEY, verified.completionToken);
    sessionStorage.removeItem(PENDING_PAYMENT_KEY);
    setCompletionToken(verified.completionToken);
    setPendingPayment(null);
    setStep(2);
  };

  const payAndContinue = async () => {
    const digits = phone.replace(/\D/g, '');
    const alternativeDigits = alternativePhone.replace(/\D/g, '');
    if (!name.trim() || !/^[6-9]\d{9}$/.test(digits)) {
      setError('Fill in your name and 10-digit WhatsApp number.');
      return;
    }
    if (alternativeDigits && !/^[6-9]\d{9}$/.test(alternativeDigits)) {
      setError('Enter a valid 10-digit alternative phone number.');
      return;
    }

    setSaving(true);
    setError('');
    let paid = pendingPayment;
    try {
      if (paid) {
        await confirmPayment(paid);
        return;
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error('Could not load Razorpay. Check your internet connection and try again.');
      }

      const order = await createExhibitorOrder({
        name: name.trim(),
        phone: digits,
        alternativePhone: alternativeDigits,
      });

      if (order.mode === 'paid' && order.completionToken) {
        sessionStorage.setItem(COMPLETION_TOKEN_KEY, order.completionToken);
        setCompletionToken(order.completionToken);
        setStep(2);
        return;
      }

      const keyId = order.keyId;
      const orderId = order.orderId;
      const amount = order.amount;
      if (!keyId || !orderId || !amount) {
        throw new Error('Could not start the application payment.');
      }

      setCheckoutOpen(true);
      await new Promise(resolve => window.setTimeout(resolve, 50));
      await new Promise<void>((resolve, reject) => {
        openRazorpayCheckout({
          keyId,
          orderId,
          amount,
          currency: order.currency,
          description: 'Exhibition stall application fee',
          prefill: {
            name: name.trim(),
            contact: digits,
          },
          themeColor: '#6d28d9',
          onSuccess: response => {
            paid = {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            };
            void confirmPayment(paid).then(resolve).catch(reject);
          },
          onDismiss: () => reject(new Error('DISMISSED')),
          onError: description => reject(new Error(description)),
        });
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'DISMISSED') {
        setError('Payment was cancelled. Step 2 opens only after ₹499 is paid.');
      } else if (paid) {
        setError(getErrorMessage(err, 'Payment received, but confirmation failed. Tap Confirm payment.'));
      } else {
        setError(getErrorMessage(err, 'Could not complete the payment. Please try again.'));
      }
    } finally {
      setCheckoutOpen(false);
      setSaving(false);
    }
  };

  const submitDetails = async () => {
    if (!category) {
      setError('Select a category.');
      return;
    }
    if (noProsite) {
      if (!isPortfolioUrl(portfolioUrl)) {
        setError('Add your Instagram, website, or portfolio URL.');
        return;
      }
    } else if (!prositeUrl.trim()) {
      setError('Add your Atives Prosite URL, or tick Don’t have a Prosite.');
      return;
    } else if (!PROSITE_PATTERN.test(prositeUrl.trim())) {
      setError(PROSITE_FORMAT_MESSAGE);
      return;
    }
    if (!completionToken) {
      setError('Pay ₹499 first, then add your portfolio URL and category.');
      setStep(1);
      return;
    }
    setSaving(true);
    setError('');
    try {
      await completeExhibitorApplication({
        completionToken,
        prositeUrl: noProsite ? '' : prositeUrl.trim(),
        portfolioUrl: noProsite ? portfolioUrl.trim() : '',
        category,
      });
      sessionStorage.removeItem(COMPLETION_TOKEN_KEY);
      setCompletionToken('');
      setStep('pricing');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save the exhibition details. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  if (checkoutOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4">
      <div className="relative max-h-[94dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[28px] bg-[#faf7ff] px-5 pb-6 pt-4 shadow-2xl sm:rounded-[28px]">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-violet-200" />
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white text-[#6d28d9] shadow-sm"
        >
          <X size={16} />
        </button>

        {step === 'pricing' ? (
          <StallPricings onDone={() => setStep('done')} />
        ) : step === 'done' ? (
          <div className="pt-6 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
              <Check size={32} strokeWidth={3} />
            </div>
            <h2 className="mt-4 text-[26px] font-black text-[#4c1d95]">Application Submitted!</h2>
            <p className="mx-auto mt-2 max-w-[280px] text-[14px] font-medium text-slate-500">
              Your ₹499 application fee has been received. The application is under review.
            </p>
            <div className="mt-4 space-y-2 rounded-2xl bg-violet-100/70 p-3 text-left">
              <div className="flex gap-3">
                <Store className="mt-0.5 shrink-0 text-[#6d28d9]" size={20} />
                <div>
                  <p className="text-[13px] font-extrabold text-[#4c1d95]">If Selected</p>
                  <p className="text-[12px] text-slate-600">
                    Our team will contact you for stall confirmation with the remaining payment.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 border-t border-violet-200 pt-2">
                <span className="text-[18px] font-black text-[#6d28d9]">₹</span>
                <div>
                  <p className="text-[13px] font-extrabold text-[#4c1d95]">If Not Selected</p>
                  <p className="text-[12px] text-slate-600">Your ₹499 will be fully refunded.</p>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <a
                href={HELP_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#6d28d9] py-3 text-[14px] font-extrabold text-[#6d28d9]"
              >
                Contact Us
              </a>
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-full bg-gradient-to-r from-[#6d28d9] to-[#4c1d95] py-3 text-[14px] font-extrabold text-white"
              >
                Got It
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 pr-8">
              <span className="text-[13px] font-extrabold text-[#6d28d9]">Step {step} of 2</span>
              <div className="flex flex-1 items-center gap-2">
                <span className={`grid h-7 w-7 place-items-center rounded-full text-[12px] font-black ${step === 1 ? 'bg-[#6d28d9] text-white' : 'border border-violet-300 text-[#6d28d9]'}`}>
                  1
                </span>
                <span className="h-1 flex-1 rounded-full bg-[#6d28d9]" />
                <span className={`grid h-7 w-7 place-items-center rounded-full text-[12px] font-black ${step === 2 ? 'bg-[#6d28d9] text-white' : 'border border-violet-300 text-[#6d28d9]'}`}>
                  2
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-100 text-[#6d28d9]">
                {step === 1 ? <Store size={22} /> : <Link2 size={22} />}
              </span>
              <div>
                <h2 className="text-[22px] font-black text-[#2e1065]">
                  {step === 1 ? 'Exhibitor Details' : 'Exhibition Details'}
                </h2>
                <p className="text-[13px] font-medium text-slate-500">
                  {step === 1
                    ? 'Let’s start your stall application.'
                    : 'Add your portfolio and select your category.'}
                </p>
              </div>
            </div>

            {step === 1 ? (
              <div className="mt-4 space-y-3">
                <Field label="Exhibitor Name">
                  <User size={16} className="text-violet-400" />
                  <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full bg-transparent text-[14px] outline-none"
                  />
                </Field>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="WhatsApp Number">
                    <input
                      value={phone}
                      onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      inputMode="numeric"
                      placeholder="10-digit number"
                      className="w-full bg-transparent text-[14px] outline-none"
                    />
                  </Field>
                  <Field label="Alternative Phone Number" required={false}>
                    <input
                      value={alternativePhone}
                      onChange={e => setAlternativePhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      inputMode="numeric"
                      placeholder="10-digit number"
                      className="w-full bg-transparent text-[14px] outline-none"
                    />
                  </Field>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-extrabold text-[#2e1065]">
                      Atives Prosite URL {!noProsite ? <span className="text-fuchsia-600">*</span> : null}
                    </span>
                    <a
                      href="https://1atives.com/join"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-[12px] font-extrabold text-[#6d28d9] underline"
                    >
                      Don’t have? Get Now →
                    </a>
                  </div>
                  <label className={`flex h-[46px] items-center gap-2 rounded-2xl border px-3 ${noProsite ? 'border-violet-100 bg-violet-50' : 'border-violet-200 bg-white'}`}>
                    <Link2 size={16} className="text-violet-400" />
                    <input
                      value={prositeUrl}
                      disabled={noProsite}
                      onChange={e => setPrositeUrl(e.target.value)}
                      placeholder="https://1atives.com/pro/yourname"
                      className="w-full bg-transparent text-[13px] outline-none disabled:text-slate-400"
                    />
                    {noProsite ? <Lock size={15} className="text-slate-400" /> : null}
                  </label>
                </div>
                <label className="flex items-center gap-2 text-[14px] font-extrabold text-[#2e1065]">
                  <input
                    type="checkbox"
                    checked={noProsite}
                    onChange={e => setNoProsite(e.target.checked)}
                    className="h-4 w-4 accent-[#6d28d9]"
                  />
                  Don’t have a Prosite?
                </label>
                {noProsite ? (
                  <div>
                    <p className="mb-1 text-[13px] font-extrabold text-[#2e1065]">
                      Other URL (Instagram / Website / Portfolio URL) <span className="text-fuchsia-600">*</span>
                    </p>
                    <label className="flex h-[46px] items-center gap-2 rounded-2xl border border-[#6d28d9] bg-white px-3">
                      <Link2 size={16} className="text-violet-400" />
                      <input
                        value={portfolioUrl}
                        onChange={e => setPortfolioUrl(e.target.value)}
                        placeholder="https://instagram.com/yourname"
                        className="w-full bg-transparent text-[13px] outline-none"
                      />
                    </label>
                  </div>
                ) : null}
                <div>
                  <p className="mb-2 text-[13px] font-extrabold text-[#2e1065]">
                    Select Category <span className="text-fuchsia-600">*</span>
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {CATEGORIES.map(item => {
                      const Icon = item.icon;
                      const active = category === item.label;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setCategory(item.label)}
                          className={`flex items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-[12px] font-extrabold ${
                            active
                              ? 'bg-[#6d28d9] text-white'
                              : 'bg-violet-100 text-[#4c1d95]'
                          }`}
                        >
                          <Icon size={15} />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {error ? <p className="mt-3 text-[12px] font-semibold text-red-600">{error}</p> : null}

            <button
              type="button"
              disabled={saving}
              onClick={() => (step === 1 ? void payAndContinue() : void submitDetails())}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#4c1d95] py-3.5 text-[16px] font-extrabold text-white disabled:opacity-60"
            >
              {step === 1
                ? saving
                  ? 'Opening payment…'
                  : pendingPayment
                    ? 'Confirm payment'
                    : 'Pay ₹499'
                : saving
                  ? 'Submitting…'
                  : 'Submit Now'}
              <ArrowRight size={18} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function StallPricings({onDone}: {onDone: () => void}) {
  const rows = [
    {
      price: '₹6,499',
      text: 'If you’re not a Premium Member of Art House and Don’t have an Atives Prosite URL.',
      recommended: false,
    },
    {
      price: '₹4,999',
      text: 'If you’re not a Premium Member of Art House but have an Atives Prosite URL.',
      recommended: false,
    },
    {
      price: '₹3,999',
      text: 'If you’re a Premium Member of Art House and have a Prosite URL.',
      recommended: true,
    },
  ];

  return (
    <div className="pt-2">
      <div className="flex items-center justify-center gap-2">
        <Store className="text-[#6d28d9]" size={28} />
        <h2 className="text-[26px] font-black text-[#3b0764]">Stall Pricings</h2>
      </div>
      <div className="mt-4 space-y-3">
        {rows.map(row => (
          <div
            key={row.price}
            className={`rounded-[20px] border bg-white p-3 ${row.recommended ? 'border-[#6d28d9]' : 'border-violet-100'}`}
          >
            <div className="flex gap-3">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-violet-100 text-[#6d28d9]">
                <Store size={26} />
              </span>
              <div className="min-w-0 flex-1 border-l border-violet-100 pl-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-[22px] font-black text-[#3b0764]">{row.price}</p>
                  <span className="rounded-full bg-[#6d28d9] px-2 py-0.5 text-[10px] font-black text-white">2 Days</span>
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-black text-[#6d28d9]">Stall</span>
                  {row.recommended ? (
                    <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#e11d8a] px-2 py-0.5 text-[10px] font-black text-white">
                      <Star size={10} fill="currentColor" />
                      Recommended
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-[12px] font-semibold leading-snug text-[#4c1d95]">{row.text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex gap-2">
          <Crown className="mt-0.5 shrink-0 text-[#6d28d9]" size={18} />
          <p className="text-[12px] font-semibold leading-snug text-slate-500">
            <span className="font-extrabold text-[#4c1d95]">Premium Membership of Art House:</span> Exclusive benefits, priority access and special member perks.
          </p>
        </div>
        <div className="flex gap-2">
          <Link2 className="mt-0.5 shrink-0 text-[#6d28d9]" size={18} />
          <p className="text-[12px] font-semibold leading-snug text-slate-500">
            <span className="font-extrabold text-[#4c1d95]">Atives Prosite URL:</span> A unified portfolio for creatives to showcase your work, products and services in one place.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onDone}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#4c1d95] py-3.5 text-[16px] font-extrabold text-white"
      >
        Okay, Got it
        <ArrowRight size={18} />
      </button>
    </div>
  );
}

function Field({
  label,
  children,
  required = true,
}: {
  label: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-extrabold text-[#2e1065]">
        {label} {required ? <span className="text-fuchsia-600">*</span> : null}
      </span>
      <span className="flex h-[46px] items-center gap-2 rounded-2xl border border-violet-200 bg-white px-3">
        {children}
      </span>
    </label>
  );
}

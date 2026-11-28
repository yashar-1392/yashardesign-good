import { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft, ArrowRight, Check, Copy, CheckCircle2, GraduationCap,
  Clock, Zap, Gauge, Loader2, AlertCircle, Search, X, Tag,
} from 'lucide-react';
import { useApp } from '@/context';
import { type Service } from '@/i18n';
import { Icon } from '@/components/Icon';
import {
  getServicesForOrder, parsePriceRange, formatToman, toEnDigits, toFaDigits,
  urgencyOptions, submitOrder, type UrgencyId, type OrderResponse,
} from '@/lib/order';

interface Props {
  initialServiceId?: string;
  onTrack: (code?: string) => void;
  onNewOrder: () => void;
}

type Step = 1 | 2 | 3 | 4 | 'success';

const urgencyIcons: Record<UrgencyId, typeof Clock> = {
  flexible: Gauge,
  fast: Zap,
  urgent: Clock,
};

function computeBundleRange(services: Service[], useStudent: boolean) {
  if (services.length === 0) return null;
  let min = 0;
  let max = 0;
  let hasPriced = false;
  for (const s of services) {
    if (s.custom) continue;
    const str = useStudent && s.studentPrice.fa ? s.studentPrice.fa : s.price.fa;
    const r = parsePriceRange(str);
    if (r) {
      hasPriced = true;
      min += r.min;
      max += r.max;
    }
  }
  return hasPriced ? { min, max } : null;
}

export function OrderPage({ initialServiceId, onTrack, onNewOrder }: Props) {
  const { t, isFa } = useApp();
  const o = t.order;

  const allServices = useMemo(() => getServicesForOrder(), []);

  const initialService = useMemo(
    () => (initialServiceId ? allServices.find((s) => s.id === initialServiceId) ?? null : null),
    [initialServiceId, allServices]
  );

  const [step, setStep] = useState<Step>(initialService ? 2 : 1);
  const [selectedServices, setSelectedServices] = useState<Service[]>(
    initialService ? [initialService] : []
  );
  const [isStudent, setIsStudent] = useState<boolean | null>(
    initialService && !initialService.studentPrice.fa ? false : null
  );
  const [urgencyId, setUrgencyId] = useState<UrgencyId | null>(null);
  const [urgencyFee, setUrgencyFee] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<OrderResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialService) {
      setSelectedServices([initialService]);
      setStep(2);
      setIsStudent(initialService.studentPrice.fa ? null : false);
    }
  }, [initialService]);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allServices;
    return allServices.filter((s) =>
      [s.title.fa, s.title.en, s.desc.fa, s.desc.en].some((f) => f.toLowerCase().includes(q))
    );
  }, [allServices, searchQuery]);

  const anyHasStudent = useMemo(
    () => selectedServices.some((s) => !s.custom && s.studentPrice.fa !== ''),
    [selectedServices]
  );

  const allCustom = useMemo(
    () => selectedServices.length > 0 && selectedServices.every((s) => s.custom),
    [selectedServices]
  );

  const hasCustom = useMemo(
    () => selectedServices.some((s) => s.custom),
    [selectedServices]
  );

  const standardRange = useMemo(() => computeBundleRange(selectedServices, false), [selectedServices]);
  const studentRange = useMemo(() => computeBundleRange(selectedServices, true), [selectedServices]);

  const basePriceRange = useMemo(() => {
    if (selectedServices.length === 0 || allCustom) return null;
    return isStudent ? studentRange : standardRange;
  }, [selectedServices, allCustom, isStudent, studentRange, standardRange]);

  const basePrice = useMemo(() => {
    if (!basePriceRange) return 0;
    return Math.round((basePriceRange.min + basePriceRange.max) / 2);
  }, [basePriceRange]);

  const total = basePrice + urgencyFee;

  const currentUrgency = urgencyOptions.find((u) => u.id === urgencyId);

  const toggleService = (s: Service) => {
    setSelectedServices((prev) => {
      const exists = prev.some((x) => x.id === s.id);
      const next = exists ? prev.filter((x) => x.id !== s.id) : [...prev, s];
      const nextHasStudent = next.some((x) => !x.custom && x.studentPrice.fa !== '');
      if (next.length > 0 && !nextHasStudent) {
        setIsStudent(false);
      } else if (next.length === 0) {
        setIsStudent(null);
      }
      return next;
    });
  };

  const canNext = () => {
    if (step === 1) return selectedServices.length > 0;
    if (step === 2) return isStudent !== null;
    if (step === 3) {
      if (!urgencyId) return false;
      if (urgencyId === 'flexible') return true;
      const u = urgencyOptions.find((x) => x.id === urgencyId)!;
      return urgencyFee >= u.min && urgencyFee <= u.max;
    }
    if (step === 4) return true;
    return false;
  };

  const validateStep4 = () => {
    if (name.trim().length < 2) { setError(o.errorName); return false; }
    const cleanPhone = toEnDigits(phone).replace(/\s/g, '');
    if (!/^09\d{9}$/.test(cleanPhone)) { setError(o.errorPhone); return false; }
    setError('');
    return true;
  };

  const handleNext = () => {
    if (step === 3 && urgencyId === 'flexible') setUrgencyFee(0);
    if (step === 4) {
      if (!validateStep4()) return;
      handleSubmit();
      return;
    }
    setStep((s) => (typeof s === 'number' && s < 4 ? ((s + 1) as Step) : s));
  };

  const handlePrev = () => {
    setError('');
    setStep((s) => (typeof s === 'number' && s > 1 ? ((s - 1) as Step) : s));
  };

  const handleSubmit = async () => {
    if (selectedServices.length === 0 || isStudent === null || !urgencyId) return;
    setSubmitting(true);
    setError('');

    const cleanPhone = toEnDigits(phone).replace(/\s/g, '');
    const serviceId = selectedServices.map((s) => s.id).join('+');
    const serviceName = selectedServices.map((s) => (isFa ? s.title.fa : s.title.en)).join(' + ');

    try {
      const res = await submitOrder({
        name: name.trim(),
        phone: cleanPhone,
        serviceId,
        serviceName,
        student: isStudent,
        basePrice,
        urgency: urgencyId,
        urgencyFee,
        description: description.trim(),
      });
      if (res.success) {
        setResult(res);
        setStep('success');
      } else {
        setError(res.error || o.errorGeneric);
      }
    } catch {
      setError(o.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = () => {
    if (result?.code) {
      navigator.clipboard.writeText(result.code).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  if (step === 'success' && result) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-5 py-28 bg-stone-50 dark:bg-zinc-950">
        <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden animate-fade-up">
          <div className="px-6 py-8 text-center border-b border-zinc-200 dark:border-zinc-800 bg-emerald-50/50 dark:bg-emerald-950/20">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">{o.successTitle}</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">{o.successDesc}</p>
          </div>

          <div className="p-6 space-y-5">
            <div className="rounded-xl border border-primary-300/80 dark:border-primary-800 bg-primary-50/60 dark:bg-primary-950/20 p-5 text-center">
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-2">{o.trackingCode}</div>
              <div className="flex items-center justify-center gap-3">
                <span className="text-2xl font-extrabold text-primary-700 dark:text-primary-300 tracking-wider font-mono tabular-nums">
                  {result.code}
                </span>
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-primary-500 text-white dark:text-zinc-950 hover:opacity-90 transition-opacity"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? o.copied : o.copy}</span>
                </button>
              </div>
            </div>

            {result.total != null && result.total > 0 && (
              <div className="flex items-center justify-between rounded-xl bg-stone-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 px-4 py-3">
                <span className="text-sm text-zinc-500 dark:text-zinc-400">{o.totalAmount}</span>
                <span className="text-lg font-bold text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {formatToman(result.total, isFa ? 'fa' : 'en')}
                  {isFa && <span className="text-xs font-normal text-zinc-400 ms-1">{t.services.currency}</span>}
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => onTrack(result.code)}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors"
              >
                <Clock className="w-4 h-4" />
                <span>{o.goToTrack}</span>
              </button>
              <button
                onClick={onNewOrder}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <span>{o.newOrder}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const steps = [
    { num: 1, title: o.step1Title, desc: o.step1Desc },
    { num: 2, title: o.step2Title, desc: o.step2Desc },
    { num: 3, title: o.step3Title, desc: o.step3Desc },
    { num: 4, title: o.step4Title, desc: o.step4Desc },
  ];
  const currentStepNum = typeof step === 'number' ? step : 4;

  return (
    <div className="min-h-[80vh] px-5 py-28 bg-stone-50 dark:bg-zinc-950">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight mb-2">
            {o.methodTitle}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {o.step} {isFa ? toFaDigits(currentStepNum) : currentStepNum} {o.of} {isFa ? '۴' : '4'} — {steps[currentStepNum - 1].title}
          </p>
        </div>

        {/* Stepper bar */}
        <div className="grid grid-cols-4 gap-2 mb-8">
          {steps.map((s) => {
            const done = s.num < currentStepNum;
            const active = s.num === currentStepNum;
            return (
              <button
                key={s.num}
                type="button"
                disabled={s.num > currentStepNum}
                onClick={() => {
                  if (s.num < currentStepNum) {
                    setError('');
                    setStep(s.num as Step);
                  }
                }}
                className={`text-start p-3 rounded-xl border transition-colors duration-150 disabled:cursor-default ${
                  active
                    ? 'border-primary-500 bg-white dark:bg-zinc-900'
                    : done
                    ? 'border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/10 hover:border-emerald-500'
                    : 'border-zinc-200 dark:border-zinc-800 bg-transparent opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-xs font-bold tabular-nums text-zinc-500 dark:text-zinc-400">
                    0{s.num}
                  </span>
                  {done && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                </div>
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {s.title}
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Wizard Form */}
          <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8">
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">{o.step1Title}</h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{o.step1Desc}</p>
                  </div>

                  {selectedServices.length > 0 && (
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-semibold text-primary-700 dark:text-primary-400 tabular-nums">
                        {isFa ? toFaDigits(selectedServices.length) : selectedServices.length} {o.selected}
                      </span>
                      <button
                        type="button"
                        onClick={() => { setSelectedServices([]); setIsStudent(null); }}
                        className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 underline"
                      >
                        {o.clearSelection}
                      </button>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <Search className="absolute top-1/2 -translate-y-1/2 ltr:left-3.5 rtl:right-3.5 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.services.searchPlaceholder}
                    className="w-full rounded-xl bg-stone-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 ltr:pl-10 rtl:pr-10 ltr:pr-9 rtl:pl-9 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-primary-500 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="max-h-[420px] overflow-y-auto space-y-2 pe-1">
                  {filteredServices.length === 0 ? (
                    <p className="text-center text-sm text-zinc-400 py-8">{t.services.noResults}</p>
                  ) : (
                    filteredServices.map((s) => {
                      const selected = selectedServices.some((x) => x.id === s.id);
                      const hasStudent = !s.custom && s.studentPrice.fa !== '';
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => toggleService(s)}
                          className={`w-full flex items-start gap-4 p-4 rounded-xl border transition-colors duration-150 text-start ${
                            selected
                              ? 'border-primary-500 bg-primary-50/60 dark:bg-primary-950/20'
                              : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 bg-stone-50/50 dark:bg-zinc-800/30'
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-primary-500 text-zinc-950'
                              : 'bg-zinc-200/70 dark:bg-zinc-800 text-primary-600 dark:text-primary-400'
                          }`}>
                            <Icon name={s.icon} className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-sm text-zinc-950 dark:text-zinc-50">
                              {isFa ? s.title.fa : s.title.en}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
                              {isFa ? s.desc.fa : s.desc.en}
                            </div>
                            <div className="flex items-center gap-4 mt-2 flex-wrap tabular-nums">
                              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                                {isFa ? s.price.fa : s.price.en}
                                {!s.custom && isFa && <span className="text-[11px] font-normal text-zinc-400 ms-1">{t.services.currency}</span>}
                              </span>
                              {hasStudent && (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 dark:text-primary-400">
                                  <GraduationCap className="w-3.5 h-3.5" />
                                  {isFa ? s.studentPrice.fa : s.studentPrice.en}
                                </span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 w-5 h-5 rounded flex items-center justify-center border ${
                              selected
                                ? 'bg-primary-500 border-primary-500 text-zinc-950'
                                : 'border-zinc-300 dark:border-zinc-600'
                            }`}
                          >
                            {selected && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">{o.step2Title}</h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{o.step2Desc}</p>
                </div>

                {selectedServices.length > 0 && (
                  <div className="rounded-xl bg-stone-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-1.5">
                    {selectedServices.map((s) => (
                      <div key={s.id} className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                          <Icon name={s.icon} className="w-4 h-4" />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                          {isFa ? s.title.fa : s.title.en}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setIsStudent(true)}
                    disabled={!anyHasStudent}
                    className={`p-5 rounded-xl border transition-colors duration-150 text-center disabled:opacity-40 disabled:cursor-not-allowed ${
                      isStudent === true
                        ? 'border-primary-500 bg-primary-50/60 dark:bg-primary-950/20'
                        : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center mx-auto mb-3 ${
                      isStudent === true ? 'bg-primary-500 text-zinc-950' : 'bg-zinc-100 dark:bg-zinc-800 text-primary-600 dark:text-primary-400'
                    }`}>
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-sm text-zinc-950 dark:text-zinc-50">{o.studentYes}</div>
                    {studentRange && (
                      <div className="text-xs text-primary-700 dark:text-primary-400 mt-1.5 font-semibold tabular-nums">
                        {formatToman(studentRange.min, isFa ? 'fa' : 'en')} — {formatToman(studentRange.max, isFa ? 'fa' : 'en')}
                        {isFa && <span className="text-[11px] ms-1">{t.services.currency}</span>}
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsStudent(false)}
                    className={`p-5 rounded-xl border transition-colors duration-150 text-center ${
                      isStudent === false
                        ? 'border-primary-500 bg-primary-50/60 dark:bg-primary-950/20'
                        : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center mx-auto mb-3 ${
                      isStudent === false ? 'bg-primary-500 text-zinc-950' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
                    }`}>
                      <Tag className="w-5 h-5" />
                    </div>
                    <div className="font-bold text-sm text-zinc-950 dark:text-zinc-50">{o.studentNo}</div>
                    {standardRange ? (
                      <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 font-semibold tabular-nums">
                        {formatToman(standardRange.min, isFa ? 'fa' : 'en')} — {formatToman(standardRange.max, isFa ? 'fa' : 'en')}
                        {isFa && <span className="text-[11px] ms-1">{t.services.currency}</span>}
                      </div>
                    ) : (
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 font-semibold">
                        {t.services.customQuote}
                      </div>
                    )}
                  </button>
                </div>

                {isStudent && (
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 bg-stone-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3.5">
                    {o.studentNote}
                  </p>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">{o.step3Title}</h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{o.step3Desc}</p>
                </div>

                <div className="space-y-2.5">
                  {urgencyOptions.map((u) => {
                    const selected = urgencyId === u.id;
                    const UrgencyIcon = urgencyIcons[u.id];
                    const labels: Record<UrgencyId, { title: string; desc: string }> = {
                      flexible: { title: o.urgencyFlexible, desc: o.urgencyFlexibleDesc },
                      fast: { title: o.urgencyFast, desc: o.urgencyFastDesc },
                      urgent: { title: o.urgencyUrgent, desc: o.urgencyUrgentDesc },
                    };
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          setUrgencyId(u.id);
                          setUrgencyFee(u.id === 'flexible' ? 0 : u.min);
                        }}
                        className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-colors duration-150 text-start ${
                          selected
                            ? 'border-primary-500 bg-primary-50/60 dark:bg-primary-950/20'
                            : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          selected ? 'bg-primary-500 text-zinc-950' : 'bg-zinc-100 dark:bg-zinc-800 text-primary-600 dark:text-primary-400'
                        }`}>
                          <UrgencyIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-sm text-zinc-950 dark:text-zinc-50">{labels[u.id].title}</div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">{labels[u.id].desc}</div>
                        </div>
                        {selected && (
                          <span className="shrink-0 w-5 h-5 rounded-full bg-primary-500 text-zinc-950 flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {urgencyId && urgencyId !== 'flexible' && currentUrgency && (
                  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-stone-50 dark:bg-zinc-800/40 p-4 space-y-3">
                    <label className="text-xs font-bold text-zinc-800 dark:text-zinc-100 block">
                      {o.urgencyFeeLabel}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={isFa ? formatToman(urgencyFee, 'fa') : String(urgencyFee)}
                        onChange={(e) => {
                          const val = parseInt(toEnDigits(e.target.value).replace(/[^\d]/g, ''), 10);
                          setUrgencyFee(isNaN(val) ? 0 : val);
                        }}
                        placeholder={o.urgencyFeeHint}
                        className="flex-1 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 px-4 py-2 text-sm font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-primary-500"
                      />
                      <span className="text-xs text-zinc-400 shrink-0">{t.services.currency}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {formatToman(currentUrgency.min, isFa ? 'fa' : 'en')} — {formatToman(currentUrgency.max, isFa ? 'fa' : 'en')}
                      </span>
                      <span className={`font-semibold ${
                        urgencyFee >= currentUrgency.min && urgencyFee <= currentUrgency.max
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-500'
                      }`}>
                        {urgencyFee >= currentUrgency.min && urgencyFee <= currentUrgency.max ? (
                          <span className="inline-flex items-center gap-1"><Check className="w-3.5 h-3.5" /> {o.yes}</span>
                        ) : o.errorUrgencyFee}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={currentUrgency.min}
                      max={currentUrgency.max}
                      step={10000}
                      value={urgencyFee}
                      onChange={(e) => setUrgencyFee(parseInt(e.target.value, 10))}
                      className="w-full accent-primary-500"
                    />
                  </div>
                )}
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">{o.step4Title}</h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{o.step4Desc}</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor="order-name" className="text-sm font-medium text-zinc-700 dark:text-zinc-200 block mb-1.5">
                      {o.fieldName}
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={o.fieldNamePlaceholder}
                      className="w-full rounded-xl bg-stone-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 px-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-primary-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="order-phone" className="text-sm font-medium text-zinc-700 dark:text-zinc-200 block mb-1.5">
                      {o.fieldPhone}
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={o.fieldPhonePlaceholder}
                      className="w-full rounded-xl bg-stone-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 px-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-primary-500 transition-colors font-mono tabular-nums"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label htmlFor="order-desc" className="text-sm font-medium text-zinc-700 dark:text-zinc-200 block mb-1.5">
                      {o.fieldDescription}
                    </label>
                    <textarea
                      id="order-desc"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder={o.fieldDescriptionPlaceholder}
                      rows={4}
                      className="w-full rounded-xl bg-stone-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 px-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-primary-500 transition-colors resize-none"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 px-4 py-3 text-sm text-red-600 dark:text-red-400">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Footer */}
            {typeof step === 'number' && (
              <div className="flex items-center gap-3 mt-6 pt-5 border-t border-zinc-200 dark:border-zinc-800">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    {isFa ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                    <span>{o.prev}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canNext() || (step === 4 && submitting)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {step === 4 ? (
                    submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{o.submitting}</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{o.submit}</span>
                      </>
                    )
                  ) : (
                    <>
                      <span>{o.next}</span>
                      {isFa ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Live Order Summary Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
            <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 pb-3 border-b border-zinc-200 dark:border-zinc-800">
              {o.summaryTitle}
            </h3>

            <div className="space-y-3">
              <div className="text-xs">
                <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1.5">
                  <span>{o.summaryService}</span>
                  {selectedServices.length > 1 && (
                    <span className="font-mono tabular-nums text-primary-600 dark:text-primary-400">
                      {isFa ? toFaDigits(selectedServices.length) : selectedServices.length}
                    </span>
                  )}
                </div>
                {selectedServices.length === 0 ? (
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">—</div>
                ) : (
                  <ul className="space-y-1">
                    {selectedServices.map((s) => (
                      <li key={s.id} className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        • {isFa ? s.title.fa : s.title.en}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <SummaryRow
                label={o.summaryStudent}
                value={isStudent === null ? '—' : isStudent ? o.yes : o.no}
              />
              <SummaryRow
                label={o.summaryBasePrice}
                value={
                  allCustom
                    ? t.services.customQuote
                    : basePriceRange
                    ? `${formatToman(basePrice, isFa ? 'fa' : 'en')}${isFa ? ' ' + t.services.currency : ''}${hasCustom ? ' +' : ''}`
                    : '—'
                }
              />
              <SummaryRow
                label={o.summaryUrgency}
                value={
                  urgencyId
                    ? urgencyId === 'flexible'
                      ? o.urgencyFlexible
                      : urgencyId === 'fast'
                      ? o.urgencyFast
                      : o.urgencyUrgent
                    : '—'
                }
              />
              {urgencyId && urgencyId !== 'flexible' && (
                <SummaryRow
                  label={o.summaryUrgencyFee}
                  value={`${formatToman(urgencyFee, isFa ? 'fa' : 'en')}${isFa ? ' ' + t.services.currency : ''}`}
                />
              )}
            </div>

            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-baseline justify-between gap-2">
              <span className="text-sm font-bold text-zinc-700 dark:text-zinc-200">{o.summaryTotal}</span>
              <span className="text-xl font-extrabold text-primary-700 dark:text-primary-400 tabular-nums">
                {allCustom && urgencyFee === 0
                  ? t.services.customQuote
                  : `${formatToman(total, isFa ? 'fa' : 'en')}${isFa ? ' ' + t.services.currency : ''}${hasCustom ? ' +' : ''}`}
              </span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-xs">
      <span className="text-zinc-500 dark:text-zinc-400 shrink-0">{label}</span>
      <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-end tabular-nums">{value}</span>
    </div>
  );
}

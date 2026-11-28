import { useState, useEffect, useCallback } from 'react';
import {
  Search, Loader2, AlertCircle, Check, Clock, Package,
  Eye, ThumbsUp, Wrench, CheckCircle2, XCircle, ArrowLeft, ArrowRight,
} from 'lucide-react';
import { useApp } from '@/context';
import {
  trackOrder, formatToman, formatDate, statusLabels,
  STATUS_ORDER, REJECTED_STATUS, type TrackResponse,
} from '@/lib/order';

interface Props {
  initialCode?: string;
  onHome: () => void;
  onNewOrder: () => void;
}

const statusIcons: Record<string, typeof Clock> = {
  new: Package,
  reviewing: Eye,
  approved: ThumbsUp,
  in_progress: Wrench,
  completed: CheckCircle2,
  rejected: XCircle,
};

const statusColors: Record<string, string> = {
  new: 'text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/60 bg-blue-50 dark:bg-blue-950/30',
  reviewing: 'text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30',
  approved: 'text-cyan-600 dark:text-cyan-400 border-cyan-200 dark:border-cyan-800/60 bg-cyan-50 dark:bg-cyan-950/30',
  in_progress: 'text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-800/60 bg-violet-50 dark:bg-violet-950/30',
  completed: 'text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/30',
  rejected: 'text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/30',
};

export function TrackPage({ initialCode, onHome, onNewOrder }: Props) {
  const { t, isFa } = useApp();
  const o = t.order;

  const [code, setCode] = useState(initialCode || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<TrackResponse | null>(null);
  const [searched, setSearched] = useState(false);

  const performSearch = useCallback(async (targetCode: string) => {
    const cleanCode = targetCode.trim().toUpperCase();
    if (!cleanCode) return;
    setLoading(true);
    setError('');
    setData(null);
    setSearched(true);

    try {
      const res = await trackOrder(cleanCode);
      if (res.success && res.order) {
        setData(res);
      } else {
        setError(res.error || o.trackError);
      }
    } catch {
      setError(o.trackError);
    } finally {
      setLoading(false);
    }
  }, [o.trackError]);

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      performSearch(initialCode);
    }
  }, [initialCode, performSearch]);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    performSearch(code);
  };

  const order = data?.order;
  const isRejected = order?.status === REJECTED_STATUS;
  const currentIndex = order ? STATUS_ORDER.indexOf(order.status as typeof STATUS_ORDER[number]) : -1;

  return (
    <div className="min-h-[80vh] px-5 py-28 bg-stone-50 dark:bg-zinc-950">
      <div className="max-w-xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight mb-2">
            {o.trackTitle}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{o.trackSubtitle}</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2.5 mb-6">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 -translate-y-1/2 ltr:left-3.5 rtl:right-3.5 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={o.trackPlaceholder}
              dir="ltr"
              aria-label={o.trackingCode}
              className="w-full rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 ltr:pl-10 rtl:pr-10 ltr:pr-4 rtl:pl-4 py-3 text-sm font-mono tabular-nums text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-primary-500 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>{loading ? o.trackLoading : o.trackButton}</span>
          </button>
        </form>

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 px-4 py-3 text-sm text-red-600 dark:text-red-400 mb-6">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="w-7 h-7 text-primary-500 animate-spin" />
            <span className="text-sm text-zinc-400">{o.trackLoading}</span>
          </div>
        )}

        {order && !loading && (
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg overflow-hidden animate-fade-up">
            <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{o.trackingCode}</span>
                <div className="text-xl font-extrabold text-zinc-950 dark:text-zinc-50 font-mono tracking-wider tabular-nums mt-0.5">
                  {order.code}
                </div>
              </div>
              <div className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${statusColors[order.status] || 'text-zinc-500 border-zinc-200 bg-zinc-50'}`}>
                {isFa ? statusLabels[order.status]?.fa : statusLabels[order.status]?.en}
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Timeline */}
              <div>
                {isRejected ? (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50">
                    <div className="w-9 h-9 rounded-lg bg-red-500 text-white flex items-center justify-center shrink-0">
                      <XCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-red-700 dark:text-red-400">
                        {isFa ? statusLabels.rejected.fa : statusLabels.rejected.en}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums mt-0.5">
                        {formatDate(order.updatedAt, isFa ? 'fa' : 'en')}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    {STATUS_ORDER.map((statusKey, i) => {
                      const StatusIcon = statusIcons[statusKey] || Clock;
                      const isDone = i < currentIndex;
                      const isCurrent = i === currentIndex;
                      const label = isFa ? statusLabels[statusKey].fa : statusLabels[statusKey].en;
                      const isLast = i === STATUS_ORDER.length - 1;
                      return (
                        <div key={statusKey} className="flex gap-3.5 pb-6 last:pb-0 relative">
                          {!isLast && (
                            <div className={`absolute top-9 ltr:left-[17px] rtl:right-[17px] w-[1.5px] h-full ${
                              isDone ? 'bg-emerald-500' : 'bg-zinc-200 dark:bg-zinc-800'
                            }`} />
                          )}
                          <div className={`relative w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            isDone
                              ? 'bg-emerald-500 text-white'
                              : isCurrent
                              ? 'bg-primary-500 text-zinc-950'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500'
                          }`}>
                            {isDone ? <Check className="w-4 h-4" /> : <StatusIcon className="w-4 h-4" />}
                          </div>
                          <div className="pt-1.5">
                            <div className={`text-sm font-bold ${
                              isCurrent ? 'text-primary-700 dark:text-primary-400' : isDone ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400 dark:text-zinc-500'
                            }`}>
                              {label}
                            </div>
                            {isCurrent && (
                              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
                                {formatDate(order.updatedAt, isFa ? 'fa' : 'en')}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="space-y-2.5 rounded-xl bg-stone-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 p-4">
                <DetailRow label={o.orderService} value={order.service} />
                <DetailRow label={o.orderUrgency} value={order.urgency} />
                {order.pricing && (
                  <DetailRow
                    label={o.orderTotal}
                    value={`${formatToman(order.pricing.total, isFa ? 'fa' : 'en')}${isFa ? ' ' + t.services.currency : ''}`}
                  />
                )}
                <div className="border-t border-zinc-200 dark:border-zinc-700/70 my-1" />
                <DetailRow label={o.orderCreated} value={formatDate(order.createdAt, isFa ? 'fa' : 'en')} />
                <DetailRow label={o.orderUpdated} value={formatDate(order.updatedAt, isFa ? 'fa' : 'en')} />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={onNewOrder}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors"
                >
                  {o.newOrderShort}
                </button>
                <button
                  onClick={onHome}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  {isFa ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                  <span>{o.backHome}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && !order && !searched && (
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 py-14 px-6 flex flex-col items-center justify-center gap-3 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{o.trackSubtitle}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-xs gap-3">
      <span className="text-zinc-500 dark:text-zinc-400 shrink-0">{label}</span>
      <span className="font-semibold text-zinc-800 dark:text-zinc-100 text-end tabular-nums">{value}</span>
    </div>
  );
}

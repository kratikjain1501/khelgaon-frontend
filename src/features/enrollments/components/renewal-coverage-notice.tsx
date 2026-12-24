import { CalendarClock } from 'lucide-react';
import { formatDate } from '@/lib/format/date';

type RenewalCoverageNoticeProps = {
  coverageStart?: string | null;
  coverageEnd?: string | null;
  periodName?: string | null;
  /** Show hint when renewal but period not chosen yet */
  awaitingPeriodSelection?: boolean;
};

export function RenewalCoverageNotice({
  coverageStart,
  coverageEnd,
  periodName,
  awaitingPeriodSelection,
}: RenewalCoverageNoticeProps) {
  if (!coverageStart || !coverageEnd) {
    if (!awaitingPeriodSelection) {
      return null;
    }

    return (
      <p className="rounded-lg border border-dashed border-emerald-300 bg-emerald-50/50 px-4 py-3 text-sm text-emerald-900">
        Select a <strong>payment period</strong> above to see this renewal&apos;s{' '}
        <strong>start and end dates</strong> before you pay.
      </p>
    );
  }

  return (
    <div
      className="rounded-xl border-2 border-emerald-400/80 bg-gradient-to-br from-emerald-50 to-teal-50/80 px-4 py-4 text-sm text-emerald-950 shadow-sm ring-1 ring-emerald-200/60"
      role="status"
    >
      <div className="flex gap-3">
        <CalendarClock
          className="mt-0.5 size-6 shrink-0 text-emerald-700"
          aria-hidden
        />
        <div className="min-w-0 space-y-2">
          <p className="text-base font-bold text-emerald-950">
            Your renewal validity (confirm before payment)
          </p>
          <p className="text-[15px] leading-snug">
            <span className="font-semibold">Starts:</span>{' '}
            {formatDate(coverageStart)}
            <span className="mx-2 font-normal text-emerald-500">→</span>
            <span className="font-semibold">Ends:</span>{' '}
            {formatDate(coverageEnd)}
            {periodName ? (
              <span className="text-emerald-800"> · {periodName}</span>
            ) : null}
          </p>
          <p className="leading-relaxed text-emerald-900/95">
            Even if you pay late, this period begins the{' '}
            <strong>day after your previous enrollment end date</strong> — not on
            today&apos;s payment date. These dates stay the same unless your coach
            or admin <strong>deactivates</strong> that sport enrollment (then you
            enroll fresh from the payment date).
          </p>
        </div>
      </div>
    </div>
  );
}
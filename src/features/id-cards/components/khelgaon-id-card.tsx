import QRCode from 'react-qr-code';
import { AppLogo } from '@/components/brand/app-logo';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import type { IdCardRecord } from '@/lib/api/id-cards';
import { cn } from '@/lib/utils';

const roleAccent: Record<string, string> = {
  Member: 'from-emerald-700 to-emerald-900',
  Student: 'from-sky-700 to-blue-900',
  'Family Member': 'from-violet-700 to-purple-900',
  Admin: 'from-neutral-800 to-neutral-950',
};

type KhelgaonIdCardProps = {
  card: IdCardRecord;
  className?: string;
  compact?: boolean;
  /** Override formatted Aadhar (e.g. masked on public verify). */
  aadharDisplay?: string;
  mobileDisplay?: string;
};

export function KhelgaonIdCard({
  card,
  className,
  compact,
  aadharDisplay,
  mobileDisplay,
}: KhelgaonIdCardProps) {
  const accent =
    roleAccent[card.roleLabel] ?? 'from-neutral-800 to-neutral-950';

  return (
    <article
      className={cn(
        'overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg',
        compact ? 'max-w-md' : 'max-w-[440px] w-full',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center justify-between gap-3 bg-gradient-to-r px-4 py-3 text-white',
          accent,
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/95 p-1">
            <AppLogo showLink={false} size="nav" imageClassName="!h-8" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium uppercase tracking-wide text-white/85">
              Khelgaon Sports
            </p>
            <h2 className="truncate text-base font-bold leading-tight">
              {card.cardTitle}
            </h2>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide">
          {card.roleLabel}
        </span>
      </div>

      <div className="grid grid-cols-[108px_1fr] gap-4 p-4 sm:grid-cols-[120px_1fr] sm:p-5">
        <div className="space-y-2">
          <div className="aspect-[3/4] overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
            <img
              src={card.photoUrl}
              alt={`${card.holderName} photo`}
              className="h-full w-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
          <p className="text-center text-[10px] font-medium text-neutral-500">
            {card.memberId}
          </p>
        </div>

        <dl className="space-y-2 text-sm">
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
              Name
            </dt>
            <dd className="font-semibold text-neutral-900">{card.holderName}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
              Father&apos;s name
            </dt>
            <dd className="font-medium text-neutral-800">{card.fatherName}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
              Aadhar
            </dt>
            <dd className="font-mono text-[13px] font-semibold tracking-wide text-neutral-900">
              {aadharDisplay ?? formatAadharDisplay(card.aadharNo)}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
              Mobile
            </dt>
            <dd className="font-medium text-neutral-800">
              {mobileDisplay ?? card.mobileNo}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex items-end justify-between gap-3 border-t border-neutral-100 bg-neutral-50/80 px-4 py-3 sm:px-5">
        <p className="max-w-[55%] text-[10px] leading-snug text-neutral-500">
          Scan to verify membership on Khelgaon. Card remains valid while account
          is active.
        </p>
        <div className="rounded-md border border-white bg-white p-1.5 shadow-sm">
          <QRCode
            value={card.verifyUrl}
            size={compact ? 72 : 84}
            level="M"
            className="h-auto w-auto"
          />
        </div>
      </div>
    </article>
  );
}
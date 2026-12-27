import QRCode from 'react-qr-code';
import { AppLogo } from '@/components/brand/app-logo';
import { BRAND_NAME } from '@/lib/brand';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import type { IdCardRecord } from '@/lib/api/id-cards';
import { CONTACT_INFO } from '@/features/public/data/navigation';
import { cn } from '@/lib/utils';

const roleAccent: Record<string, string> = {
  Member: 'from-emerald-700 to-emerald-900',
  Student: 'from-sky-700 to-blue-900',
  Coach: 'from-amber-700 to-orange-900',
  'Family Member': 'from-violet-700 to-purple-900',
  Admin: 'from-neutral-800 to-neutral-950',
};

type KhelgaonIdCardProps = {
  card: IdCardRecord;
  className?: string;
  compact?: boolean;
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
  const displayId = card.displayId ?? `MPKG-${card.userId}`;
  const showSport =
    card.roleLabel === 'Student' ||
    card.roleLabel === 'Coach' ||
    Boolean(card.sportName?.trim());
  const sportLabel = card.sportName?.trim() || '—';

  return (
    <article
      className={cn(
        'overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg',
        compact ? 'max-w-2xl' : 'max-w-3xl w-full',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center justify-between gap-3 bg-gradient-to-r px-4 py-2.5 text-white',
          accent,
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white/95 p-0.5">
            <AppLogo showLink={false} size="nav" imageClassName="!h-7" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-white/90">
              {BRAND_NAME}
            </p>
            <h2 className="truncate text-sm font-bold leading-tight">
              {card.cardTitle}
            </h2>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide">
          {card.roleLabel}
        </span>
      </div>

      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-stretch sm:p-5">
        <div className="flex shrink-0 flex-col items-center sm:w-[140px]">
          <div className="aspect-[3/4] w-[120px] overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 sm:w-full">
            <img
              src={card.photoUrl}
              alt={`${card.holderName} photo`}
              className="h-full w-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
          <p className="mt-2 text-center font-mono text-xs font-bold tracking-wide text-neutral-800">
            {displayId}
          </p>
        </div>

        <dl className="grid flex-1 gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
          <FieldRow label="Name" value={card.holderName} wide />
          <FieldRow label="Father's name" value={card.fatherName} wide />
          {showSport ? <FieldRow label="Sport" value={sportLabel} /> : null}
          <FieldRow
            label="Aadhar"
            value={aadharDisplay ?? formatAadharDisplay(card.aadharNo)}
            mono
          />
          <FieldRow label="Mobile" value={mobileDisplay ?? card.mobileNo} />
        </dl>

        <div className="flex shrink-0 items-center justify-center sm:w-[100px]">
          <div className="rounded-lg border border-neutral-200 bg-white p-2 shadow-sm">
            <QRCode
              value={card.verifyUrl}
              size={compact ? 80 : 92}
              level="M"
              className="h-auto w-auto"
            />
          </div>
        </div>
      </div>

      <footer className="border-t border-neutral-100 bg-neutral-50/90 px-4 py-2.5 text-[10px] leading-snug text-neutral-600 sm:px-5">
        <p className="font-semibold text-neutral-700">
          {CONTACT_INFO.email} · {CONTACT_INFO.phone}
        </p>
        <p className="text-neutral-500 mt-0.5 line-clamp-2">{CONTACT_INFO.address}</p>
      </footer>
    </article>
  );
}

function FieldRow({
  label,
  value,
  wide,
  mono,
}: {
  label: string;
  value: string;
  wide?: boolean;
  mono?: boolean;
}) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="text-[10px] font-semibold uppercase tracking-wide text-neutral-500">
        {label}
      </dt>
      <dd
        className={cn(
          'font-medium text-neutral-900',
          mono && 'font-mono text-[13px] font-semibold tracking-wide',
        )}
      >
        {value}
      </dd>
    </div>
  );
}
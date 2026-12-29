import QRCode from 'react-qr-code';
import { QrCode } from 'lucide-react';
import { AppLogo } from '@/components/brand/app-logo';
import { Button } from '@/components/ui/button';
import { BRAND_NAME } from '@/lib/brand';
import { formatAadharDisplay } from '@/lib/id-card/format-aadhar';
import {
  displayIdCardRoleLabel,
  displayIdCardTitle,
} from '@/lib/id-card/display-role-label';
import type { IdCardRecord } from '@/lib/api/id-cards';
import { CONTACT_INFO } from '@/features/public/data/navigation';
import { requestIdCardQrPrint } from '@/features/id-cards/components/id-card-qr-print';
import { cn } from '@/lib/utils';

const roleAccent: Record<string, string> = {
  Member: 'from-emerald-700 to-emerald-900',
  'Lifetime Member': 'from-emerald-700 to-emerald-900',
  Student: 'from-sky-700 to-blue-900',
  Player: 'from-sky-700 to-blue-900',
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
  /** Show "Print QR only" (member portal). */
  showQrPrintAction?: boolean;
};

export function KhelgaonIdCard({
  card,
  className,
  compact,
  aadharDisplay,
  mobileDisplay,
  showQrPrintAction = false,
}: KhelgaonIdCardProps) {
  const roleLabel = displayIdCardRoleLabel(card.roleLabel);
  const accent =
    roleAccent[roleLabel] ??
    roleAccent[card.roleLabel] ??
    'from-neutral-800 to-neutral-950';
  const displayId = card.displayId ?? `MPKG-${card.userId}`;
  const postLabel = card.post?.trim();
  const showSport =
    card.roleName === 'Student' ||
    card.roleLabel === 'Player' ||
    card.roleLabel === 'Student' ||
    card.roleLabel === 'Coach' ||
    Boolean(card.sportName?.trim());
  const sportLabel = card.sportName?.trim() || '—';
  const qrSize = compact ? 52 : 60;

  return (
    <article
      className={cn(
        'w-full min-w-0 overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-lg',
        compact ? 'max-w-md' : 'max-w-lg',
        'print:break-inside-avoid',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-start justify-between gap-2 bg-gradient-to-r px-3 py-2.5 text-white sm:items-center sm:gap-3 sm:px-4',
          accent,
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/95 p-0.5 sm:h-10 sm:w-10">
            <AppLogo showLink={false} size="nav" imageClassName="!h-6 sm:!h-7" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[9px] font-semibold uppercase tracking-wide text-white/90 sm:text-[10px]">
              {BRAND_NAME}
            </p>
            <h2 className="line-clamp-2 text-xs font-bold leading-tight sm:text-sm sm:line-clamp-1">
              {displayIdCardTitle(card.cardTitle)}
            </h2>
          </div>
        </div>
        <span className="max-w-[7rem] shrink-0 rounded-full bg-white/15 px-2 py-1 text-center text-[8px] font-semibold leading-tight uppercase tracking-wide sm:max-w-none sm:text-[10px]">
          {roleLabel}
        </span>
      </div>

      <div className="flex gap-2.5 p-3 sm:gap-4 sm:p-4">
        <div className="flex w-[76px] shrink-0 flex-col items-center sm:w-[100px]">
          <div className="aspect-[3/4] w-full overflow-hidden rounded-lg border border-border bg-muted">
            <img
              src={card.photoUrl}
              alt={`${card.holderName} photo`}
              className="h-full w-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
          <p className="mt-1.5 text-center font-mono text-[10px] font-bold tracking-wide sm:text-xs">
            {displayId}
          </p>
        </div>

        <div className="min-w-0 flex-1">
          <dl className="grid gap-x-2 gap-y-1.5 text-xs sm:grid-cols-2 sm:gap-y-2 sm:text-sm">
            <FieldRow label="Name" value={card.holderName} wide />
            <FieldRow label="Father's name" value={card.fatherName} wide />
            {postLabel ? <FieldRow label="Post" value={postLabel} wide /> : null}
            {showSport ? <FieldRow label="Sport" value={sportLabel} /> : null}
            <FieldRow
              label="Aadhar"
              value={aadharDisplay ?? formatAadharDisplay(card.aadharNo)}
              mono
            />
            <FieldRow label="Mobile" value={mobileDisplay ?? card.mobileNo} />
          </dl>

          <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-3">
            <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1">
              <QRCode
                value={card.verifyUrl}
                size={qrSize}
                level="M"
                className="h-auto w-auto shrink-0"
              />
              <span className="text-muted-foreground hidden text-[10px] leading-tight sm:inline">
                Verify scan
              </span>
            </div>
            {showQrPrintAction ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="print:hidden h-8 gap-1.5 text-xs"
                onClick={() => requestIdCardQrPrint(card)}
              >
                <QrCode className="size-3.5" aria-hidden />
                Print QR
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <footer className="border-t border-border bg-muted/40 px-3 py-2 text-[9px] leading-snug text-muted-foreground sm:px-4 sm:text-[10px]">
        <p className="font-semibold text-foreground/80">
          {CONTACT_INFO.email} · {CONTACT_INFO.phone}
        </p>
        <p className="mt-0.5 line-clamp-2">{CONTACT_INFO.address}</p>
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
      <dt className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground sm:text-[10px]">
        {label}
      </dt>
      <dd
        className={cn(
          'font-medium text-foreground',
          mono && 'font-mono text-[11px] font-semibold tracking-wide sm:text-[13px]',
        )}
      >
        {value}
      </dd>
    </div>
  );
}
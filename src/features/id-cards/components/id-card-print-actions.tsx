import { Printer, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { IdCardRecord } from '@/lib/api/id-cards';
import {
  requestIdCardPrint,
  requestIdCardQrPrint,
} from '@/features/id-cards/components/id-card-print';
import { cn } from '@/lib/utils';

type IdCardPrintActionsProps = {
  card: IdCardRecord;
  className?: string;
};

export function IdCardPrintActions({ card, className }: IdCardPrintActionsProps) {
  return (
    <div
      className={cn(
        'id-card-portal-actions flex flex-wrap items-center justify-center gap-2',
        className,
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-9 gap-1.5 text-xs"
        onClick={() => requestIdCardPrint(card, 'card')}
      >
        <Printer className="size-3.5" aria-hidden />
        Print card
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-9 gap-1.5 text-xs"
        onClick={() => requestIdCardQrPrint(card)}
      >
        <QrCode className="size-3.5" aria-hidden />
        Print QR
      </Button>
    </div>
  );
}
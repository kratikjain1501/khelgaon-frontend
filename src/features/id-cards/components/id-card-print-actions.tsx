import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { IdCardRecord } from '@/lib/api/id-cards';
import { requestIdCardPrint } from '@/features/id-cards/components/id-card-print';
import { cn } from '@/lib/utils';

type IdCardPrintActionsProps = {
  card: IdCardRecord;
  className?: string;
};

export function IdCardPrintActions({ card, className }: IdCardPrintActionsProps) {
  return (
    <div className={cn('id-card-portal-actions print:hidden', className)}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-8 shrink-0 border-border/80 bg-card/95 shadow-sm backdrop-blur-sm"
        aria-label="Print card"
        title="Print card"
        onClick={() => requestIdCardPrint(card)}
      >
        <Printer className="size-4" aria-hidden />
      </Button>
    </div>
  );
}
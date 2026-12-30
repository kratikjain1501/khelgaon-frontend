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
        variant="secondary"
        size="sm"
        className="h-8 gap-1.5 border border-border/80 bg-card/95 text-xs shadow-sm backdrop-blur-sm"
        onClick={() => requestIdCardPrint(card)}
      >
        <Printer className="size-3.5" aria-hidden />
        Print card
      </Button>
    </div>
  );
}
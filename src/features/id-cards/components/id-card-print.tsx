import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { KhelgaonIdCard } from '@/features/id-cards/components/khelgaon-id-card';
import type { IdCardRecord } from '@/lib/api/id-cards';

type IdCardPrintJob = {
  card: IdCardRecord;
};

let activeJob: IdCardPrintJob | null = null;
const printListeners = new Set<() => void>();

function notifyPrintListeners() {
  printListeners.forEach((listener) => listener());
}

function setPrintIdCardActive(active: boolean) {
  const value = active ? 'true' : undefined;
  if (value) {
    document.documentElement.dataset.printIdCard = value;
    document.body.dataset.printIdCard = value;
  } else {
    delete document.documentElement.dataset.printIdCard;
    delete document.body.dataset.printIdCard;
  }
}

export function requestIdCardPrint(card: IdCardRecord) {
  activeJob = { card };
  setPrintIdCardActive(true);
  notifyPrintListeners();

  requestAnimationFrame(() => {
    window.setTimeout(() => window.print(), 80);
  });
}

export function IdCardPrintHost() {
  const [job, setJob] = useState<IdCardPrintJob | null>(activeJob);

  useEffect(() => {
    const sync = () => setJob(activeJob);
    printListeners.add(sync);

    const onAfterPrint = () => {
      activeJob = null;
      setPrintIdCardActive(false);
      notifyPrintListeners();
    };

    window.addEventListener('afterprint', onAfterPrint);

    return () => {
      printListeners.delete(sync);
      window.removeEventListener('afterprint', onAfterPrint);
    };
  }, []);

  if (!job || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div className="id-card-full-print-host" aria-hidden>
      <KhelgaonIdCard
        card={job.card}
        compact
        className="id-card-full-print-sheet"
      />
    </div>,
    document.body,
  );
}
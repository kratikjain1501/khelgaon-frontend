import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import { KhelgaonIdCard } from '@/features/id-cards/components/khelgaon-id-card';
import type { IdCardRecord } from '@/lib/api/id-cards';
import { displayIdCardRoleLabel } from '@/lib/id-card/display-role-label';
import { BRAND_NAME } from '@/lib/brand';

export type IdCardPrintMode = 'card' | 'qr';

type IdCardPrintJob = {
  mode: IdCardPrintMode;
  card: IdCardRecord;
};

let activeJob: IdCardPrintJob | null = null;
const printListeners = new Set<() => void>();

function notifyPrintListeners() {
  printListeners.forEach((listener) => listener());
}

function clearPrintDataset() {
  delete document.body.dataset.printQr;
  delete document.body.dataset.printIdCard;
}

export function requestIdCardPrint(card: IdCardRecord, mode: IdCardPrintMode) {
  activeJob = { mode, card };
  clearPrintDataset();

  if (mode === 'qr') {
    document.body.dataset.printQr = '1';
  } else {
    document.body.dataset.printIdCard = '1';
  }

  notifyPrintListeners();

  requestAnimationFrame(() => {
    window.setTimeout(() => window.print(), 80);
  });
}

export function requestIdCardQrPrint(card: IdCardRecord) {
  requestIdCardPrint(card, 'qr');
}

export function IdCardPrintHost() {
  const [job, setJob] = useState<IdCardPrintJob | null>(activeJob);

  useEffect(() => {
    const sync = () => setJob(activeJob);
    printListeners.add(sync);

    const onAfterPrint = () => {
      activeJob = null;
      clearPrintDataset();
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

  if (job.mode === 'card') {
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

  const displayId = job.card.displayId ?? `MPKG-${job.card.userId}`;
  const roleLabel = displayIdCardRoleLabel(job.card.roleLabel);

  return createPortal(
    <div className="id-card-qr-print-host" aria-hidden>
      <div className="id-card-qr-print-sheet">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
          {BRAND_NAME}
        </p>
        <p className="mt-1 text-lg font-bold text-neutral-900">
          {job.card.holderName}
        </p>
        <p className="text-sm font-medium text-neutral-700">{roleLabel}</p>
        {job.card.post?.trim() ? (
          <p className="mt-1 text-sm text-neutral-600">{job.card.post.trim()}</p>
        ) : null}
        <div className="mt-3 rounded-md border border-neutral-300 bg-white p-2">
          <QRCode value={job.card.verifyUrl} size={120} level="M" />
        </div>
        <p className="mt-3 font-mono text-sm font-bold tracking-wide text-neutral-800">
          {displayId}
        </p>
      </div>
    </div>,
    document.body,
  );
}
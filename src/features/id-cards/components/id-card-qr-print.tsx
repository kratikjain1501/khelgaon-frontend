import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import type { IdCardRecord } from '@/lib/api/id-cards';
import { displayIdCardRoleLabel } from '@/lib/id-card/display-role-label';
import { BRAND_NAME } from '@/lib/brand';

let activePrintCard: IdCardRecord | null = null;
const printListeners = new Set<() => void>();

function notifyPrintListeners() {
  printListeners.forEach((listener) => listener());
}

export function requestIdCardQrPrint(card: IdCardRecord) {
  activePrintCard = card;
  document.body.dataset.printQr = '1';
  notifyPrintListeners();

  requestAnimationFrame(() => {
    window.setTimeout(() => window.print(), 80);
  });
}

export function IdCardQrPrintHost() {
  const [card, setCard] = useState<IdCardRecord | null>(activePrintCard);

  useEffect(() => {
    const sync = () => setCard(activePrintCard);
    printListeners.add(sync);

    const onAfterPrint = () => {
      activePrintCard = null;
      delete document.body.dataset.printQr;
      notifyPrintListeners();
    };

    window.addEventListener('afterprint', onAfterPrint);

    return () => {
      printListeners.delete(sync);
      window.removeEventListener('afterprint', onAfterPrint);
    };
  }, []);

  if (!card || typeof document === 'undefined') {
    return null;
  }

  const displayId = card.displayId ?? `MPKG-${card.userId}`;
  const roleLabel = displayIdCardRoleLabel(card.roleLabel);

  return createPortal(
    <div className="id-card-qr-print-host" aria-hidden>
      <div className="id-card-qr-print-sheet">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-600">
          {BRAND_NAME}
        </p>
        <p className="mt-1 text-lg font-bold text-neutral-900">{card.holderName}</p>
        <p className="text-sm font-medium text-neutral-700">{roleLabel}</p>
        {card.post?.trim() ? (
          <p className="mt-1 text-sm text-neutral-600">{card.post.trim()}</p>
        ) : null}
        <div className="mt-4 rounded-lg border border-neutral-300 bg-white p-3">
          <QRCode value={card.verifyUrl} size={200} level="M" />
        </div>
        <p className="mt-4 font-mono text-sm font-bold tracking-wide text-neutral-800">
          {displayId}
        </p>
        <p className="mt-2 max-w-xs text-center text-xs text-neutral-500">
          Scan to verify on {BRAND_NAME}
        </p>
      </div>
    </div>,
    document.body,
  );
}
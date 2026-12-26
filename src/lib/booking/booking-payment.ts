export function isBookingPaid(transactionStatus: string | null | undefined) {
  return transactionStatus === 'Paid';
}
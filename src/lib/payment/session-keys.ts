export const PAYMENT_SESSION = {
  mobile: 'khelgaon_payment_mobile',
  orderId: 'khelgaon_payment_order_id',
  paymentUrl: 'khelgaon_payment_url',
  amount: 'khelgaon_payment_amount',
  context: 'khelgaon_payment_context',
  enrollmentCheckoutToken: 'khelgaon_enrollment_checkout_token',
  bookingCheckoutToken: 'khelgaon_booking_checkout_token',
  enrollmentPhotoUrl: 'khelgaon_enrollment_photo_url',
} as const;

export type PaymentContext = 'enrollment' | 'booking';
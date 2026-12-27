import { apiFetch } from '@/lib/api/client';
import type { HouseholdEnrollmentOption } from '@/lib/api/enrollment';
import type { AuthUser } from '@/lib/auth/permissions';

export const WORKFLOW_ACTION_NAMES = {
  FORWARD_FOR_APPROVAL: 'Forward for Approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
} as const;

export const BOOKING_PAYMENT_STATUS_FILTER_VALUES = ['Pending', 'Paid'] as const;

export type BookingPaymentStatusFilter =
  (typeof BOOKING_PAYMENT_STATUS_FILTER_VALUES)[number];

export interface BookingFeeQuote {
  sportsId: number;
  sportsName: string;
  categoryId: number | null;
  categoryName: string | null;
  amount: string;
  totalFee: string;
  originalAmount: string;
  originalTotalFee: string;
  memberDiscountApplied: boolean;
  memberDiscountPercent: number;
  memberDiscountAmount: string;
  requiresSubCategory: boolean;
}

export interface CalculateBookingFeesRequest {
  sportsId: number;
  categoryId?: number | null;
  verificationToken?: string;
}

export interface CheckSlotAvailabilityRequest {
  sportsId: number;
  slotId: number;
  bookingDate: string;
}

export interface CheckSlotAvailabilityResponse {
  available: boolean;
  message: string | null;
}

export interface PublicCreateBookingRequest {
  verificationToken: string;
  aadharNo: string;
  mobileNo: string;
  name: string;
  sportsId: number;
  bookingDate: string;
  categoryId?: number | null;
  slotId: number;
}

export interface BookingRecord {
  bookingId: number;
  userId: number;
  studentName: string;
  mobileNo: string;
  slotId: number | null;
  slotDescription: string | null;
  slotStartTime: string | null;
  slotEndTime: string | null;
  sportsId: number | null;
  sportsName: string | null;
  categoryId: number | null;
  categoryName: string | null;
  transactionId: number | null;
  transactionStatus: string | null;
  remarks: string | null;
  totalFee: string | null;
  bookingDate: string;
  status: number;
  statusName: string | null;
  rescheduledDate: string | null;
  rescheduledSlotId: number | null;
}

export interface PublicBookingResponse {
  booking: {
    bookingId: number;
  };
  feeQuote: BookingFeeQuote;
  userId: number;
  transactionId: number;
  accessToken?: string;
  user?: AuthUser;
}

export interface InitiateBookingVerificationRequest {
  mobileNo: string;
}

export interface InitiateBookingVerificationResponse {
  message: string;
  mobileNo: string;
  mobileRegistered: boolean;
  linkedAccountCount: number;
  infoMessage: string;
}

export interface PaginatedMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginatedMeta;
}

export interface AdminBookingsQuery {
  name?: string;
  mobileNo?: string;
  sportsId?: number;
  bookingDateFrom?: string;
  bookingDateTo?: string;
  status?: number;
  transactionStatus?: BookingPaymentStatusFilter;
  page?: number;
  limit?: number;
}

function normalizeAdminBookingsResponse(
  response: unknown,
  query: AdminBookingsQuery,
): PaginatedResponse<BookingRecord> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 20;

  if (Array.isArray(response)) {
    const data = response as BookingRecord[];

    return {
      data,
      meta: {
        page: 1,
        limit: data.length || limit,
        total: data.length,
        totalPages: data.length === 0 ? 0 : 1,
      },
    };
  }

  if (
    response &&
    typeof response === 'object' &&
    'data' in response &&
    Array.isArray((response as PaginatedResponse<BookingRecord>).data)
  ) {
    const paginated = response as PaginatedResponse<BookingRecord>;

    return {
      data: paginated.data,
      meta: paginated.meta ?? {
        page,
        limit,
        total: paginated.data.length,
        totalPages: paginated.data.length === 0 ? 0 : 1,
      },
    };
  }

  return {
    data: [],
    meta: { page, limit, total: 0, totalPages: 0 },
  };
}

export function initiateBookingVerification(
  payload: InitiateBookingVerificationRequest,
) {
  return apiFetch<InitiateBookingVerificationResponse>(
    '/bookings/initiate-verification',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function getHouseholdBookingOptions(verificationToken: string) {
  return apiFetch<HouseholdEnrollmentOption[]>(
    '/bookings/household-options',
    {
      method: 'POST',
      body: JSON.stringify({ verificationToken }),
    },
  );
}

export function calculateBookingFees(payload: CalculateBookingFeesRequest) {
  return apiFetch<BookingFeeQuote>('/bookings/calculate-fees', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function checkSlotAvailability(payload: CheckSlotAvailabilityRequest) {
  return apiFetch<CheckSlotAvailabilityResponse>(
    '/bookings/check-slot-availability',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function submitPublicBooking(payload: PublicCreateBookingRequest) {
  return apiFetch<PublicBookingResponse>('/bookings/public', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export interface InitiateBookingCheckoutResponse {
  paymentRequired: boolean;
  amount: string;
  orderId?: string;
  paymentUrl?: string;
  checkoutToken?: string;
  feeQuote?: BookingFeeQuote;
  booking?: { bookingId: number };
  transactionId?: number;
}

export function initiateBookingCheckout(payload: PublicCreateBookingRequest) {
  return apiFetch<InitiateBookingCheckoutResponse>(
    '/bookings/public/checkout',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function completeBookingAfterPayment(payload: {
  orderId: string;
  checkoutToken?: string;
}) {
  return apiFetch<PublicBookingResponse>('/bookings/public/complete', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getMyBookings() {
  return apiFetch<BookingRecord[]>('/bookings/my');
}

export interface CancelMyBookingRequest {
  reason?: string;
}

export function cancelMyBooking(
  bookingId: number,
  payload: CancelMyBookingRequest = {},
) {
  return apiFetch<BookingRecord>(`/bookings/my/${bookingId}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function initiateApprovedBookingPayment(bookingId: number) {
  return apiFetch<InitiateApprovedBookingPaymentResponse>(
    `/bookings/${bookingId}/pay`,
    {
      method: 'POST',
    },
  );
}

export interface BookingRemarksRequest {
  remarks?: string;
  totalFee?: string;
}

export interface InitiateApprovedBookingPaymentResponse {
  paymentRequired: boolean;
  amount: string;
  orderId?: string;
  paymentUrl?: string;
  checkoutToken?: string;
  booking?: { bookingId: number };
}

export interface RescheduleBookingRequest {
  bookingDate: string;
  slotId: number;
}

export interface UpdateBookingFeeRequest {
  totalFee: string;
  remarks?: string;
}

export function approveBooking(id: number, payload: BookingRemarksRequest = {}) {
  return apiFetch<BookingRecord>(`/bookings/${id}/approve`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function rejectBooking(id: number, payload: BookingRemarksRequest = {}) {
  return apiFetch<BookingRecord>(`/bookings/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function rescheduleBooking(id: number, payload: RescheduleBookingRequest) {
  return apiFetch<BookingRecord>(`/bookings/${id}/reschedule`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function updateBookingFee(id: number, payload: UpdateBookingFeeRequest) {
  return apiFetch<BookingRecord>(`/bookings/${id}/fee`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function getAdminBookings(query: AdminBookingsQuery = {}) {
  const params = new URLSearchParams();

  if (query.name?.trim()) params.set('name', query.name.trim());
  if (query.mobileNo?.trim()) params.set('mobileNo', query.mobileNo.trim());
  if (query.sportsId) params.set('sportsId', String(query.sportsId));
  if (query.bookingDateFrom) params.set('bookingDateFrom', query.bookingDateFrom);
  if (query.bookingDateTo) params.set('bookingDateTo', query.bookingDateTo);
  if (query.status !== undefined) params.set('status', String(query.status));
  if (query.transactionStatus) {
    params.set('transactionStatus', query.transactionStatus);
  }
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));

  const queryString = params.toString();
  const path = queryString ? `/bookings?${queryString}` : '/bookings';

  const response = await apiFetch<unknown>(path);
  return normalizeAdminBookingsResponse(response, query);
}

import { apiFetch } from '@/lib/api/client';
import type { AuthUser } from '@/lib/auth/permissions';

export interface EnrollmentFeeQuote {
  sportsId: number;
  sportsName: string;
  categoryId: number | null;
  categoryName: string | null;
  periodId: number;
  periodName: string;
  months: number;
  registrationFee: string;
  enrollmentFee: string;
  totalFee: string;
  originalRegistrationFee: string;
  originalEnrollmentFee: string;
  originalTotalFee: string;
  memberDiscountApplied: boolean;
  memberDiscountPercent: number;
  memberDiscountAmount: string;
  adminDiscountAllowed: boolean;
  adminDiscountApplied: boolean;
  adminDiscountAmount: string;
  requiresSubCategory: boolean;
  isRenewal?: boolean;
  projectedCoverageStart?: string;
  projectedCoverageEnd?: string;
  renewalAnchoredToPaymentDate?: boolean;
}

export interface CalculateEnrollmentFeesRequest {
  sportsId: number;
  periodId: number;
  categoryId?: number | null;
  verificationToken?: string;
  renewEnrollmentId?: number;
  aadharNo?: string;
  /** Member or family member picked from the household list; required for the member rate. */
  selectedFamilyUserId?: number;
  selectedFamilyMemberId?: number;
}

/** A person the member household can enroll at the member rate. */
export interface HouseholdEnrollmentOption {
  userId: number | null;
  familyMemberId: number | null;
  name: string;
  aadharNo: string;
  relationship: string;
  isSelf: boolean;
  canEnrollOnThisMobile: boolean;
  fatherName: string;
  address: string | null;
  bloodGroup: string | null;
  pincode: string | null;
  dateOfBirth: string | null;
  emergencyNumber: string | null;
}

export interface PublicCreateEnrollmentRequest {
  verificationToken: string;
  aadharNo: string;
  name: string;
  mobileNo: string;
  fatherName: string;
  address: string;
  bloodGroup: string;
  pincode: string;
  dateOfBirth: string;
  emergencyNumber: string;
  sportsId: number;
  periodId: number;
  categoryId?: number | null;
  slotId: number;
  renewEnrollmentId?: number;
  adminDiscountAmount?: number;
  selectedFamilyUserId?: number;
  selectedFamilyMemberId?: number;
  photoUrl?: string;
  acceptedTerms: boolean;
}

export interface StudentEnrollmentRecord {
  enrollmentId: number;
  userId: number;
  studentName: string;
  aadharNo: string;
  fatherName: string;
  mobileNo: string;
  slotId: number | null;
  slotName?: string | null;
  sportsId: number | null;
  sportsName: string | null;
  categoryId: number | null;
  categoryName: string | null;
  periodId: number | null;
  periodName: string | null;
  transactionId: number | null;
  transactionStatus: string | null;
  remarks: string | null;
  registrationFee: string | null;
  enrollmentFee: string | null;
  totalFee: string | null;
  registrationDate: string;
  startDate: string;
  endDate: string;
  paymentExpiryDate?: string;
  paymentDueStatus?:
    | 'inactive'
    | 'not_applicable'
    | 'ok'
    | 'due_soon'
    | 'overdue';
  canRenew?: boolean;
  canExtend?: boolean;
  canActivate?: boolean;
  canEnrollFresh?: boolean;
  isActive: number;
  renewalAnchoredToPaymentDate?: boolean;
  roleNames?: string[];
  roleLabels?: string[];
}

export interface MyPaymentHistoryEntry {
  ledgerId: number;
  enrollmentId: number;
  transactionId: number | null;
  amount: string;
  paidAt: string;
  coverageStart: string;
  coverageEnd: string;
  studentName: string;
  sportsName: string | null;
  sportsId: number | null;
  periodName: string | null;
}

export interface EnrollmentPaymentLedgerEntry {
  ledgerId: number;
  enrollmentId: number;
  transactionId: number | null;
  amount: string;
  paidAt: string;
  coverageStart: string;
  coverageEnd: string;
}

export interface EnrollmentPaymentInfo {
  required: boolean;
  amount: string;
  paymentUrl?: string;
  orderId?: string;
}

export interface PublicEnrollmentResponse {
  enrollment: {
    enrollmentId: number;
  };
  feeQuote: EnrollmentFeeQuote | null;
  userId: number;
  transactionId: number;
  accessToken?: string;
  user?: AuthUser;
}

export interface InitiateEnrollmentCheckoutResponse {
  paymentRequired: boolean;
  amount: string;
  orderId?: string;
  paymentUrl?: string;
  checkoutToken?: string;
  feeQuote: EnrollmentFeeQuote;
  enrollment?: {
    enrollmentId: number;
  };
  userId?: number;
  transactionId?: number;
}

export interface CheckEnrollmentEligibilityRequest {
  aadharNo: string;
  sportsId: number;
  verificationToken?: string;
}

export interface CheckEnrollmentEligibilityResponse {
  alreadyEnrolled: boolean;
  canRenew: boolean;
  renewEnrollmentId: number | null;
  message: string | null;
}

export interface RenewEnrollmentCheckoutRequest {
  enrollmentId: number;
  periodId: number;
  slotId: number;
  categoryId?: number | null;
  adminDiscountAmount?: number;
}

export interface InitiateEnrollmentVerificationRequest {
  mobileNo: string;
}

export interface InitiateEnrollmentVerificationResponse {
  message: string;
  mobileNo: string;
  mobileRegistered: boolean;
  linkedAccountCount: number;
  infoMessage: string;
}

export function initiateEnrollmentVerification(
  payload: InitiateEnrollmentVerificationRequest,
) {
  return apiFetch<InitiateEnrollmentVerificationResponse>(
    '/enrollments/initiate-verification',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function getHouseholdEnrollmentOptions(verificationToken: string) {
  return apiFetch<HouseholdEnrollmentOption[]>('/enrollments/household-options', {
    method: 'POST',
    body: JSON.stringify({ verificationToken }),
  });
}

export function calculateEnrollmentFees(payload: CalculateEnrollmentFeesRequest) {
  return apiFetch<EnrollmentFeeQuote>('/enrollments/calculate-fees', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function checkEnrollmentEligibility(
  payload: CheckEnrollmentEligibilityRequest,
) {
  return apiFetch<CheckEnrollmentEligibilityResponse>(
    '/enrollments/check-eligibility',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function submitPublicEnrollment(payload: PublicCreateEnrollmentRequest) {
  return apiFetch<PublicEnrollmentResponse>('/enrollments/public', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function initiateEnrollmentCheckout(
  payload: PublicCreateEnrollmentRequest,
) {
  return apiFetch<InitiateEnrollmentCheckoutResponse>(
    '/enrollments/public/checkout',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function completeEnrollmentAfterPayment(payload: {
  orderId: string;
  checkoutToken?: string;
  mobileNo?: string;
  photoUrl?: string;
}) {
  return apiFetch<PublicEnrollmentResponse>('/enrollments/public/complete', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getMyEnrollments() {
  return apiFetch<StudentEnrollmentRecord[]>('/enrollments/my');
}

export function getMyPaymentHistory() {
  return apiFetch<MyPaymentHistoryEntry[]>('/enrollments/my/payment-history');
}

export function initiateRenewalCheckout(payload: RenewEnrollmentCheckoutRequest) {
  return apiFetch<InitiateEnrollmentCheckoutResponse>(
    '/enrollments/renew/checkout',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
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

export type EnrollmentStatusFilter = 'active' | 'inactive' | 'all';
export type EnrollmentPaymentDueFilter = 'overdue' | 'due_soon';

export interface AdminEnrollmentsQuery {
  name?: string;
  aadharNo?: string;
  sportsId?: number;
  slotId?: number;
  startDateFrom?: string;
  startDateTo?: string;
  endDateFrom?: string;
  endDateTo?: string;
  status?: EnrollmentStatusFilter;
  paymentDue?: EnrollmentPaymentDueFilter;
  page?: number;
  limit?: number;
}

export interface ExtendEnrollmentEndDateRequest {
  endDate?: string;
  extendDays?: number;
  reason: string;
}

export interface UpdateEnrollmentStatusRequest {
  reason: string;
}

type RawAdminEnrollmentRecord = StudentEnrollmentRecord;

function normalizeAdminEnrollmentRecord(
  record: RawAdminEnrollmentRecord,
): StudentEnrollmentRecord {
  return record;
}

function normalizeAdminEnrollmentsResponse(
  response: unknown,
  query: AdminEnrollmentsQuery,
): PaginatedResponse<StudentEnrollmentRecord> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 20;

  if (Array.isArray(response)) {
    const data = response.map((record) =>
      normalizeAdminEnrollmentRecord(record as RawAdminEnrollmentRecord),
    );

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
    Array.isArray((response as PaginatedResponse<RawAdminEnrollmentRecord>).data)
  ) {
    const paginated = response as PaginatedResponse<RawAdminEnrollmentRecord>;

    return {
      data: paginated.data.map(normalizeAdminEnrollmentRecord),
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

export function buildAdminEnrollmentsSearchParams(
  query: AdminEnrollmentsQuery = {},
) {
  const params = new URLSearchParams();

  if (query.name?.trim()) params.set('name', query.name.trim());
  if (query.aadharNo?.trim()) params.set('aadharNo', query.aadharNo.trim());
  if (query.sportsId) params.set('sportsId', String(query.sportsId));
  if (query.slotId) params.set('slotId', String(query.slotId));
  if (query.startDateFrom) params.set('startDateFrom', query.startDateFrom);
  if (query.startDateTo) params.set('startDateTo', query.startDateTo);
  if (query.endDateFrom) params.set('endDateFrom', query.endDateFrom);
  if (query.endDateTo) params.set('endDateTo', query.endDateTo);
  if (query.status) params.set('status', query.status);
  if (query.paymentDue) params.set('paymentDue', query.paymentDue);
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));

  return params;
}

export function adminEnrollmentsExportPath(query: AdminEnrollmentsQuery = {}) {
  const { page: _page, limit: _limit, ...filters } = query;
  const queryString = buildAdminEnrollmentsSearchParams(filters).toString();
  return queryString
    ? `/enrollments/export?${queryString}`
    : '/enrollments/export';
}

export interface EnrollmentFilterSlot {
  slotId: number;
  description: string;
  isActive: number;
}

export function getEnrollmentFilterSlots(sportsId: number) {
  const params = new URLSearchParams({ sportsId: String(sportsId) });
  return apiFetch<EnrollmentFilterSlot[]>(
    `/enrollments/filter-slots?${params.toString()}`,
  );
}

export async function getAdminEnrollments(query: AdminEnrollmentsQuery = {}) {
  const queryString = buildAdminEnrollmentsSearchParams(query).toString();
  const path = queryString ? `/enrollments?${queryString}` : '/enrollments';

  const response = await apiFetch<unknown>(path);
  return normalizeAdminEnrollmentsResponse(response, query);
}

export function getEnrollmentPaymentHistory(enrollmentId: number) {
  return apiFetch<EnrollmentPaymentLedgerEntry[]>(
    `/enrollments/${enrollmentId}/payment-history`,
  );
}

export function extendEnrollmentEndDate(
  enrollmentId: number,
  payload: ExtendEnrollmentEndDateRequest,
) {
  return apiFetch<StudentEnrollmentRecord>(
    `/enrollments/${enrollmentId}/extend-end-date`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export function deactivateEnrollment(
  enrollmentId: number,
  payload: UpdateEnrollmentStatusRequest,
) {
  return apiFetch<StudentEnrollmentRecord>(
    `/enrollments/${enrollmentId}/deactivate`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

export function activateEnrollment(
  enrollmentId: number,
  payload: UpdateEnrollmentStatusRequest,
) {
  return apiFetch<StudentEnrollmentRecord>(
    `/enrollments/${enrollmentId}/activate`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
  );
}

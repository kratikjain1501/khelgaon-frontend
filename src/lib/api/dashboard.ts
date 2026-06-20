import { apiFetch } from '@/lib/api/client';

export interface DashboardTotals {
  enrollments: number;
  activeEnrollments: number;
  inactiveEnrollments: number;
  bookings: number;
  pendingBookings: number;
  approvedBookings: number;
  rejectedBookings: number;
  users: number;
  sports: number;
  bookingSports: number;
  approvedRevenue: number;
}

export interface DashboardRecentBooking {
  bookingId: number;
  studentName: string;
  mobileNo: string;
  bookingDate: string;
  sportsName: string | null;
  statusName: string;
  totalFee: string | null;
}

export interface DashboardRecentEnrollment {
  enrollmentId: number;
  studentName: string;
  mobileNo: string;
  sportsName: string | null;
  periodName: string | null;
  startDate: string;
  endDate: string;
  isActive: number;
  totalFee: string | null;
}

export interface DashboardStatusBreakdown {
  label: string;
  count: number;
  tone: 'pending' | 'approved' | 'rejected';
}

export interface DashboardStats {
  totals: DashboardTotals;
  bookingStatusBreakdown: DashboardStatusBreakdown[];
  recentBookings: DashboardRecentBooking[];
  recentEnrollments: DashboardRecentEnrollment[];
  system: {
    apiStatus: string;
    database: string;
  };
}

export function getDashboardStats() {
  return apiFetch<DashboardStats>('/dashboard/stats');
}

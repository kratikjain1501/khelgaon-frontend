export const PERMISSIONS = {
  ENROLLMENTS_READ_OWN: 'enrollments:read:own',
  ENROLLMENTS_READ_ASSIGNED_SPORT: 'enrollments:read:assigned-sport',
  ENROLLMENTS_MANAGE: 'enrollments:manage',
  MASTER_DATA_MANAGE: 'master-data:manage',
  ROLES_MANAGE: 'roles:manage',
  USERS_MANAGE: 'users:manage',
  PAYMENTS_MANAGE: 'payments:manage',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const STUDENT_ROLE = 'Student';
export const SUPER_ADMIN_ROLE = 'Super Admin';
export const COACH_ROLE = 'Coach';
export const MEMBER_ROLE = 'Member';
export const STAFF_ROLE = 'Staff';
export const EXTERNAL_USER_ROLE = 'External User';

export const ADMIN_ASSIGNABLE_ROLE_NAMES = [
  SUPER_ADMIN_ROLE,
  COACH_ROLE,
  MEMBER_ROLE,
  STAFF_ROLE,
] as const;

export type UserRoleClaim = {
  roleId: number;
  roleName: string;
  sportsId: number | null;
};

export type AuthUser = {
  id: number;
  username: string | null;
  name: string;
  mobileNo: string;
  authType: 'password' | 'otp';
  roles: UserRoleClaim[];
  permissions: string[];
  linkedStudentCount?: number;
};

export function hasPermission(
  user: AuthUser | null | undefined,
  permission: Permission,
) {
  return user?.permissions?.includes(permission) ?? false;
}

export function hasRole(
  user: AuthUser | null | undefined,
  roleName: string,
) {
  return user?.roles?.some((role) => role.roleName === roleName) ?? false;
}

export function canViewOwnEnrollments(user: AuthUser | null | undefined) {
  return hasPermission(user, PERMISSIONS.ENROLLMENTS_READ_OWN);
}

/** Registered members (OTP / family mobile login), not admin staff. */
export function canAccessMemberPortal(user: AuthUser | null | undefined) {
  if (!user) {
    return false;
  }

  if (isExternalBookingOnly(user)) {
    return false;
  }

  if (
    canManageMasterData(user) ||
    canManageRoles(user) ||
    canManageUsers(user)
  ) {
    return canViewOwnEnrollments(user);
  }

  return (
    (canViewOwnEnrollments(user) &&
      (user.authType === 'otp' ||
        isStudent(user) ||
        isMember(user) ||
        (user.linkedStudentCount ?? 0) > 0)) ||
    (isExternalUser(user) &&
      (isStudent(user) ||
        isMember(user) ||
        (user.linkedStudentCount ?? 0) > 0))
  );
}

export function canManageMasterData(user: AuthUser | null | undefined) {
  return hasPermission(user, PERMISSIONS.MASTER_DATA_MANAGE);
}

/** Achievements and gallery on the public website (super admin / master-data or enrollments admin). */
export function canManageWebsiteContent(user: AuthUser | null | undefined) {
  return (
    canManageMasterData(user) ||
    hasPermission(user, PERMISSIONS.ENROLLMENTS_MANAGE) ||
    isSuperAdmin(user)
  );
}

export function canManageRoles(user: AuthUser | null | undefined) {
  return hasPermission(user, PERMISSIONS.ROLES_MANAGE);
}

export function canManageUsers(user: AuthUser | null | undefined) {
  return hasPermission(user, PERMISSIONS.USERS_MANAGE);
}

export function isSuperAdmin(user: AuthUser | null | undefined) {
  return hasRole(user, SUPER_ADMIN_ROLE);
}

/** Super Admin role, or full admin permission set (e.g. older cached sessions without roles[]). */
export function canExportAdminExcel(user: AuthUser | null | undefined) {
  if (!user) {
    return false;
  }

  if (isSuperAdmin(user)) {
    return true;
  }

  return (
    hasPermission(user, PERMISSIONS.ROLES_MANAGE) &&
    hasPermission(user, PERMISSIONS.USERS_MANAGE) &&
    hasPermission(user, PERMISSIONS.ENROLLMENTS_MANAGE) &&
    hasPermission(user, PERMISSIONS.PAYMENTS_MANAGE)
  );
}

export function isCoach(user: AuthUser | null | undefined) {
  return hasRole(user, COACH_ROLE);
}

/** Logged-in members/students must enroll on their own mobile; Super Admin may enroll on another number. */
export function canEditEnrollmentMobile(user: AuthUser | null | undefined) {
  if (!user?.mobileNo) {
    return true;
  }

  return isSuperAdmin(user);
}

export function canViewAssignedSportEnrollments(
  user: AuthUser | null | undefined,
) {
  return hasPermission(user, PERMISSIONS.ENROLLMENTS_READ_ASSIGNED_SPORT);
}

export function canManageEnrollments(user: AuthUser | null | undefined) {
  return hasPermission(user, PERMISSIONS.ENROLLMENTS_MANAGE);
}

export function getCoachAssignedSportsId(user: AuthUser | null | undefined) {
  return (
    user?.roles?.find(
      (role) => role.roleName === COACH_ROLE && role.sportsId != null,
    )?.sportsId ?? null
  );
}

export function isStudent(user: AuthUser | null | undefined) {
  return hasRole(user, STUDENT_ROLE);
}

export function isMember(user: AuthUser | null | undefined) {
  return hasRole(user, MEMBER_ROLE);
}

export function isExternalUser(user: AuthUser | null | undefined) {
  return hasRole(user, EXTERNAL_USER_ROLE);
}

export function isStaff(user: AuthUser | null | undefined) {
  return hasRole(user, STAFF_ROLE);
}

/** Booking-style portal (External User or Staff operator). */
export function hasBookingPortalAccess(user: AuthUser | null | undefined) {
  return isExternalUser(user) || isStaff(user);
}

/** Slot booking only — External User / Staff with no Student/Member/linked students on mobile. */
export function isExternalBookingOnly(user: AuthUser | null | undefined) {
  if (!user || !hasBookingPortalAccess(user)) {
    return false;
  }

  if (isStudent(user) || isMember(user)) {
    return false;
  }

  if ((user.linkedStudentCount ?? 0) > 0) {
    return false;
  }

  if (isStaffAdminPortalUser(user)) {
    return false;
  }

  return true;
}

export function canAccessMyBookings(user: AuthUser | null | undefined) {
  return canAccessMemberPortal(user) || hasBookingPortalAccess(user);
}

function isStaffAdminPortalUser(user: AuthUser) {
  return (
    canManageUsers(user) ||
    canManageMasterData(user) ||
    canManageEnrollments(user) ||
    canViewAssignedSportEnrollments(user) ||
    isSuperAdmin(user)
  );
}

/** Register members and manage their family (admin screens). */
export function canManageMembersAndFamily(user: AuthUser | null | undefined) {
  return (
    canManageUsers(user) ||
    isSuperAdmin(user) ||
    canManageEnrollments(user)
  );
}

/** My Family page — Member role only (view-only; Super Admin manages family from admin). */
export function canViewHouseholdFamily(user: AuthUser | null | undefined) {
  if (!user) {
    return false;
  }

  if (canManageUsers(user) || isSuperAdmin(user)) {
    return false;
  }

  return isMember(user);
}

/** @deprecated Use canViewHouseholdFamily — members cannot add/edit family. */
export function canManageHouseholdFamily(user: AuthUser | null | undefined) {
  return canViewHouseholdFamily(user);
}

/** Coach without global enrollment access: everything they see is limited to their assigned sport. */
export function isSportScopedCoach(user: AuthUser | null | undefined) {
  return canViewAssignedSportEnrollments(user) && !canManageEnrollments(user);
}

export function canViewDashboard(user: AuthUser | null | undefined) {
  return canManageMasterData(user) || isSportScopedCoach(user);
}

export function getPostLoginRoute(user: AuthUser) {
  if (canViewDashboard(user)) {
    return '/dashboard';
  }

  if (canAccessMemberPortal(user)) {
    return '/my-enrollments';
  }

  if (isExternalBookingOnly(user) || hasBookingPortalAccess(user)) {
    return '/my-bookings';
  }

  return '/profile';
}

export function getAccountPortalLabel(user: AuthUser) {
  const route = getPostLoginRoute(user);

  if (route === '/dashboard') {
    return 'Dashboard';
  }

  if (route === '/my-enrollments') {
    return 'My enrollments';
  }

  if (route === '/my-bookings') {
    return 'My bookings';
  }

  return 'My account';
}

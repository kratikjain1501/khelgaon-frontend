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

export const ADMIN_ASSIGNABLE_ROLE_NAMES = [
  SUPER_ADMIN_ROLE,
  COACH_ROLE,
  MEMBER_ROLE,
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

  if (
    canManageMasterData(user) ||
    canManageRoles(user) ||
    canManageUsers(user)
  ) {
    return canViewOwnEnrollments(user);
  }

  return (
    canViewOwnEnrollments(user) ||
    user.authType === 'otp' ||
    isStudent(user) ||
    (user.linkedStudentCount ?? 0) > 0
  );
}

export function canManageMasterData(user: AuthUser | null | undefined) {
  return hasPermission(user, PERMISSIONS.MASTER_DATA_MANAGE);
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

export function isCoach(user: AuthUser | null | undefined) {
  return hasRole(user, COACH_ROLE);
}

/** Logged-in members/students must enroll on their own mobile; Super Admin and Coach may use another number. */
export function canEditEnrollmentMobile(user: AuthUser | null | undefined) {
  if (!user?.mobileNo) {
    return true;
  }

  return isSuperAdmin(user) || isCoach(user);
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

/** Parent portal: add linked family students (same mobile household). */
export function canManageHouseholdFamily(user: AuthUser | null | undefined) {
  if (!user) {
    return false;
  }

  if (canManageUsers(user)) {
    return false;
  }

  return canAccessMemberPortal(user);
}

export function getPostLoginRoute(user: AuthUser) {
  if (canManageMasterData(user)) {
    return '/dashboard';
  }

  if (
    canViewAssignedSportEnrollments(user) &&
    !canManageEnrollments(user)
  ) {
    return '/manage/enrollments';
  }

  if (canAccessMemberPortal(user)) {
    return '/my-enrollments';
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

  if (route === '/manage/enrollments') {
    return 'Manage enrollments';
  }

  return 'My account';
}

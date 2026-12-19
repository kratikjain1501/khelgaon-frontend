import type { PublicUserProfile } from '@/lib/api/public-user';

export function applyEnrollmentUserLookup(profile: PublicUserProfile) {
  return {
    name: profile.name,
    fatherName: profile.fatherName,
    address: profile.address ?? '',
    bloodGroup: profile.bloodGroup ?? '',
    pincode: profile.pincode ?? '',
    dateOfBirth: profile.dateOfBirth ?? '',
    emergencyNumber: profile.emergencyNumber ?? '',
  };
}
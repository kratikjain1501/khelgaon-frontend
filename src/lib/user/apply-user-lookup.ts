import type { PublicUserProfile } from '@/lib/api/public-user';

type AddressFormFields = {
  address: string;
};

export function applyEnrollmentUserLookup(
  profile: PublicUserProfile,
): AddressFormFields & {
  name: string;
  fatherName: string;
  bloodGroup: string;
  pincode: string;
  dateOfBirth: string;
  emergencyNumber: string;
  occupation: string;
} {
  return {
    name: profile.name,
    fatherName: profile.fatherName,
    address: profile.address ?? '',
    bloodGroup: profile.bloodGroup ?? '',
    pincode: profile.pincode ?? '',
    dateOfBirth: profile.dateOfBirth ?? '',
    emergencyNumber: profile.emergencyNumber ?? '',
    occupation: profile.occupation ?? '',
  };
}
import type { PublicUserProfile } from '@/lib/api/public-user';

type EnrollmentLookupTarget = {
  name: string;
  mobileNo: string;
  fatherName: string;
  correspondenceAddress: string;
  permanentAddress: string;
  bloodGroup: string;
  pincode: string;
  dateOfBirth: string;
  emergencyNumber: string;
  occupation: string;
};

export function applyEnrollmentUserLookup(
  profile: PublicUserProfile,
): EnrollmentLookupTarget {
  return {
    name: profile.name,
    mobileNo: profile.mobileNo,
    fatherName: profile.fatherName,
    correspondenceAddress: profile.correspondenceAddress ?? '',
    permanentAddress: profile.permanentAddress ?? '',
    bloodGroup: profile.bloodGroup ?? '',
    pincode: profile.pincode ?? '',
    dateOfBirth: profile.dateOfBirth ?? '',
    emergencyNumber: profile.emergencyNumber ?? '',
    occupation: profile.occupation ?? '',
  };
}

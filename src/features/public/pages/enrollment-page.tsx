import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearch, Link } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PageBanner } from '@/features/public/components/page-banner';
import { TermsAndConditionsAcceptance } from '@/features/public/components/terms-and-conditions-acceptance';
import { usePublicSports } from '@/features/public/hooks/use-public-data';
import { ApiError } from '@/lib/api/client';
import {
  getPaymentCheckoutWaitFromError,
  isPaymentCheckoutInProgressError,
  PaymentCheckoutWaitMessage,
} from '@/components/payment/payment-checkout-wait-message';
import { getFeePeriods } from '@/lib/api/fee-periods';
import {
  calculateEnrollmentFees,
  checkEnrollmentEligibility,
  getHouseholdEnrollmentOptions,
  initiateEnrollmentVerification,
  initiateEnrollmentCheckout,
  submitPublicEnrollment,
  type HouseholdEnrollmentOption,
} from '@/lib/api/enrollment';
import { getPublicSlots } from '@/lib/api/slots';
import { getSportsSubCategories } from '@/lib/api/sports-sub-categories';
import { OtpVerification } from '@/features/auth/components/otp-verification';
import { RenewalCoverageNotice } from '@/features/enrollments/components/renewal-coverage-notice';
import {
  canEditEnrollmentMobile,
  canManageHouseholdFamily,
  isSuperAdmin,
} from '@/lib/auth/permissions';
import { PhotoUploadField } from '@/components/media/photo-upload-field';
import { BloodGroupInput } from '@/components/forms/blood-group-input';
import { useAadharUserLookup } from '@/lib/hooks/use-aadhar-user-lookup';
import { uploadStudentProfilePhoto } from '@/lib/api/media';
import { applyEnrollmentUserLookup } from '@/lib/user/apply-user-lookup';
import { getHdfcPaymentStatus } from '@/lib/api/payments';
import { startHdfcCheckout } from '@/lib/payment/start-hdfc-checkout';
import {
  AADHAR_NO_LENGTH,
  aadharNoField,
  digitsOnlyField,
  emergencyNumberField,
  isValidAadharNo,
  MOBILE_NO_LENGTH,
  mobileNoField,
  PINCODE_LENGTH,
  pincodeField,
} from '@/lib/validation/identity';
import { useAuthStore } from '@/stores/auth.store';

const enrollmentSchema = z.object({
  aadharNo: aadharNoField,
  name: z
    .string()
    .trim()
    .min(2, 'Student name must be at least 2 characters')
    .max(80, 'Student name must be at most 80 characters'),
  mobileNo: mobileNoField,
  fatherName: z
    .string()
    .trim()
    .min(2, 'Father name must be at least 2 characters')
    .max(80, 'Father name must be at most 80 characters'),
  address: z
    .string()
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(250, 'Address must be at most 250 characters'),
  bloodGroup: z
    .string()
    .trim()
    .min(1, 'Blood group is required')
    .max(10, 'Blood group must be at most 10 characters'),
  pincode: pincodeField,
  dateOfBirth: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select the date of birth')
    .refine(
      (value) => value <= new Date().toISOString().slice(0, 10),
      'Date of birth cannot be in the future',
    ),
  emergencyNumber: emergencyNumberField,
  sportsId: z.string().min(1, 'Please select a sport'),
  categoryId: z.string(),
  slotId: z.string(),
  periodId: z.string().min(1, 'Please select a payment period'),
});

type EnrollmentFormValues = z.infer<typeof enrollmentSchema>;

const ENROLLMENT_FORM_DEFAULTS: EnrollmentFormValues = {
  aadharNo: '',
  name: '',
  mobileNo: '',
  fatherName: '',
  address: '',
  bloodGroup: '',
  pincode: '',
  dateOfBirth: '',
  emergencyNumber: '',
  sportsId: '',
  categoryId: '',
  slotId: '',
  periodId: '',
};

type EnrollmentStep = 'mobile' | 'otp' | 'details';

const PROFILE_FIELDS = [
  'name',
  'fatherName',
  'address',
  'bloodGroup',
  'pincode',
  'dateOfBirth',
  'emergencyNumber',
] as const;

type ProfileField = (typeof PROFILE_FIELDS)[number];
type ProfileValues = Record<ProfileField, string>;

/** Stored in place of a father's name when the account was created without one. */
const MISSING_FATHER_NAME = '—';

function profileFromHouseholdOption(
  option: HouseholdEnrollmentOption,
): ProfileValues {
  return {
    name: option.name,
    fatherName: option.fatherName,
    address: option.address ?? '',
    bloodGroup: option.bloodGroup ?? '',
    pincode: option.pincode ?? '',
    dateOfBirth: option.dateOfBirth?.slice(0, 10) ?? '',
    emergencyNumber: option.emergencyNumber ?? '',
  };
}

/** A saved detail is locked only when it is complete and valid, so missing details can still be filled in. */
function isSavedValueComplete(field: ProfileField, value: string) {
  return enrollmentSchema.shape[field].safeParse(value).success;
}

function toFormValue(field: ProfileField, value: string) {
  return field === 'fatherName' && value.trim() === MISSING_FATHER_NAME
    ? ''
    : value;
}

function formatAmount(amount: string) {
  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

export function EnrollmentPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const search = useSearch({ from: '/public/enroll' });
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const authUser = useAuthStore((state) => state.user);
  const { data: sports = [], isLoading: sportsLoading } = usePublicSports();
  const { data: subCategories = [] } = useQuery({
    queryKey: ['public-sub-categories'],
    queryFn: getSportsSubCategories,
  });
  const { data: feePeriods = [] } = useQuery({
    queryKey: ['public-fee-periods'],
    queryFn: getFeePeriods,
  });

  const [step, setStep] = useState<EnrollmentStep>('mobile');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [checkoutWait, setCheckoutWait] = useState<{
    message: string;
    expiresAt: string;
  } | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [mobileStepError, setMobileStepError] = useState<string | null>(null);
  const [verificationToken, setVerificationToken] = useState<string | null>(
    null,
  );
  const [verifiedMobile, setVerifiedMobile] = useState<string | null>(null);
  const [adminDiscountAmount, setAdminDiscountAmount] = useState('');
  const [selectedFamilyUserId, setSelectedFamilyUserId] = useState<
    number | null
  >(null);
  const [selectedFamilyMemberId, setSelectedFamilyMemberId] = useState<
    number | null
  >(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);
  const [profilePhotoUploading, setProfilePhotoUploading] = useState(false);
  const [profilePhotoError, setProfilePhotoError] = useState<string | null>(
    null,
  );
  const [termsAccepted, setTermsAccepted] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    trigger,
    clearErrors,
    formState: { errors },
  } = useForm<EnrollmentFormValues>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: ENROLLMENT_FORM_DEFAULTS,
  });

  const selectedSportsId = watch('sportsId');
  const selectedCategoryId = watch('categoryId');
  const selectedSlotId = watch('slotId');
  const selectedPeriodId = watch('periodId');
  const aadharNo = watch('aadharNo');
  const mobileNo = watch('mobileNo');
  const bloodGroupValue = watch('bloodGroup');

  const isValidAadhar = isValidAadharNo(aadharNo);
  const hasAppliedAadharLookup = useRef(false);

  const isLoggedInEnrollment = isAuthenticated && Boolean(authUser?.mobileNo);

  const eligibilityQuery = useQuery({
    queryKey: [
      'enrollment-eligibility',
      aadharNo.trim(),
      selectedSportsId,
      verificationToken,
      isLoggedInEnrollment,
    ],
    queryFn: () =>
      checkEnrollmentEligibility({
        aadharNo: aadharNo.trim(),
        sportsId: Number(selectedSportsId),
        ...(verificationToken ? { verificationToken } : {}),
      }),
    enabled: step === 'details' && isValidAadhar && Boolean(selectedSportsId),
  });

  const alreadyEnrolled = eligibilityQuery.data?.alreadyEnrolled ?? false;
  const canRenewEnrollment = eligibilityQuery.data?.canRenew ?? false;
  const renewEnrollmentIdFromEligibility =
    eligibilityQuery.data?.renewEnrollmentId ?? null;

  const householdOptionsQuery = useQuery({
    queryKey: ['enrollment-household-options', verificationToken],
    queryFn: () => getHouseholdEnrollmentOptions(verificationToken!),
    enabled:
      step === 'details' &&
      Boolean(verificationToken) &&
      !canRenewEnrollment,
    staleTime: 60_000,
  });
  const householdOptions = useMemo(
    () => householdOptionsQuery.data ?? [],
    [householdOptionsQuery.data],
  );
  const selectedHouseholdOption =
    householdOptions.find(
      (option) =>
        (selectedFamilyMemberId !== null &&
          option.familyMemberId === selectedFamilyMemberId) ||
        (selectedFamilyUserId !== null && option.userId === selectedFamilyUserId),
    ) ?? null;

  const householdSelectValue = selectedHouseholdOption
    ? selectedHouseholdOption.familyMemberId
      ? `f-${selectedHouseholdOption.familyMemberId}`
      : `u-${selectedHouseholdOption.userId}`
    : '';
  const typedAadharHouseholdOption = selectedHouseholdOption
    ? null
    : (householdOptions.find(
        (option) =>
          option.canEnrollOnThisMobile && option.aadharNo === aadharNo.trim(),
      ) ?? null);
  const aadharLookupQuery = useAadharUserLookup(
    aadharNo,
    verificationToken,
    'enrollment',
    step === 'details' && Boolean(verificationToken),
  );

  const aadharLinkedToOtherMobile =
    aadharLookupQuery.data?.aadharLinkedToOtherMobile === true;

  const aadharLookupErrorMessage = aadharLinkedToOtherMobile
    ? (aadharLookupQuery.data?.message ??
      'This Aadhar is linked to another mobile number.')
    : aadharLookupQuery.isError && aadharLookupQuery.error instanceof ApiError
      ? aadharLookupQuery.error.message
      : aadharLookupQuery.isError
        ? 'Unable to verify this Aadhar with your verified mobile number.'
        : null;

  const isExistingUser =
    !aadharLookupErrorMessage &&
    !aadharLinkedToOtherMobile &&
    Boolean(aadharLookupQuery.data?.found);

  const photoSavedOnServer = Boolean(
    aadharLookupQuery.data?.user?.hasProfilePhoto ||
      aadharLookupQuery.data?.user?.photoUrl?.trim(),
  );
  const hasUploadedPhotoThisSession = Boolean(profilePhotoUrl?.trim());
  const showProfilePhotoSection =
    step === 'details' && !canRenewEnrollment;

  const savedProfile: ProfileValues | null = canRenewEnrollment
    ? isExistingUser && aadharLookupQuery.data?.user
      ? applyEnrollmentUserLookup(aadharLookupQuery.data.user)
      : null
    : selectedHouseholdOption
      ? profileFromHouseholdOption(selectedHouseholdOption)
      : isExistingUser && aadharLookupQuery.data?.user
        ? applyEnrollmentUserLookup(aadharLookupQuery.data.user)
        : null;
  const isProfileFieldLocked = (field: ProfileField) =>
    savedProfile !== null && isSavedValueComplete(field, savedProfile[field]);
  const hasMissingSavedDetails =
    savedProfile !== null &&
    PROFILE_FIELDS.some((field) => !isProfileFieldLocked(field));

  useEffect(() => {
    setProfilePhotoUrl(null);
    setProfilePhotoError(null);
  }, [aadharNo]);

  useEffect(() => {
    const savedUrl = aadharLookupQuery.data?.user?.photoUrl?.trim();

    if (step === 'details' && savedUrl) {
      setProfilePhotoUrl(savedUrl);
    }
  }, [aadharLookupQuery.data?.user?.photoUrl, step]);

  const handleProfilePhotoSelected = async (file: File) => {
    if (!verificationToken || !verifiedMobile) {
      setProfilePhotoError('Verify mobile number before uploading a photo.');
      throw new Error('missing verification');
    }

    setProfilePhotoUploading(true);
    setProfilePhotoError(null);

    try {
      const uploaded = await uploadStudentProfilePhoto({
        file,
        verificationToken,
        aadharNo: aadharNo.trim(),
        mobileNo: verifiedMobile,
      });
      setProfilePhotoUrl(uploaded.url);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to upload the photo. Please try again.';
      setProfilePhotoError(message);
      throw error;
    } finally {
      setProfilePhotoUploading(false);
    }
  };

  const triggerAadharLookup = () => {
    if (
      !isValidAadhar ||
      step !== 'details' ||
      !verificationToken ||
      selectedHouseholdOption
    ) {
      return;
    }

    void aadharLookupQuery.refetch();
  };

  const applyProfileToForm = (profile: ProfileValues) => {
    for (const field of PROFILE_FIELDS) {
      setValue(field, toFormValue(field, profile[field]));
    }

    clearErrors([...PROFILE_FIELDS]);
  };

  const handleHouseholdSelection = (value: string) => {
    if (!value) {
      setSelectedFamilyUserId(null);
      setSelectedFamilyMemberId(null);
      setSubmitError(null);
      setValue('aadharNo', '');
      clearErrors('aadharNo');
      applyProfileToForm({
        name: '',
        fatherName: '',
        address: '',
        bloodGroup: '',
        pincode: '',
        dateOfBirth: '',
        emergencyNumber: '',
      });
      return;
    }

    const option =
      householdOptions.find((candidate) => {
        if (!candidate.canEnrollOnThisMobile) {
          return false;
        }

        if (value.startsWith('f-')) {
          return (
            candidate.familyMemberId === Number(value.slice(2)) &&
            candidate.familyMemberId != null
          );
        }

        if (value.startsWith('u-')) {
          return (
            candidate.userId === Number(value.slice(2)) &&
            candidate.userId != null
          );
        }

        return false;
      }) ?? null;

    setSelectedFamilyUserId(option?.userId ?? null);
    setSelectedFamilyMemberId(option?.familyMemberId ?? null);
    setSubmitError(null);
    setValue('aadharNo', option?.aadharNo ?? '');
    clearErrors('aadharNo');
    applyProfileToForm(
      option
        ? profileFromHouseholdOption(option)
        : {
            name: '',
            fatherName: '',
            address: '',
            bloodGroup: '',
            pincode: '',
            dateOfBirth: '',
            emergencyNumber: '',
          },
    );
  };

  const canEditMobile = canEditEnrollmentMobile(authUser);
  const isSuperAdminEnrollment = isSuperAdmin(authUser);
  const isMobileFieldDisabled =
    step === 'otp' || (isLoggedInEnrollment && !canEditMobile);
  const hasPrefilledLoginMobile = useRef(false);

  useEffect(() => {
    if (hasPrefilledLoginMobile.current) {
      return;
    }

    if (!isAuthenticated || !authUser?.mobileNo) {
      return;
    }

    setValue('mobileNo', authUser.mobileNo);
    hasPrefilledLoginMobile.current = true;
  }, [isAuthenticated, authUser?.mobileNo, setValue]);

  useEffect(() => {
    if (!isLoggedInEnrollment || canEditMobile || !authUser?.mobileNo) {
      return;
    }

    if (mobileNo !== authUser.mobileNo) {
      setValue('mobileNo', authUser.mobileNo);
    }
  }, [
    isLoggedInEnrollment,
    canEditMobile,
    authUser?.mobileNo,
    mobileNo,
    setValue,
  ]);

  useEffect(() => {
    hasAppliedAadharLookup.current = false;
  }, [aadharNo]);

  useEffect(() => {
    if (
      step !== 'details' ||
      selectedFamilyUserId !== null ||
      !aadharLookupQuery.data?.found ||
      !aadharLookupQuery.data.user ||
      hasAppliedAadharLookup.current
    ) {
      return;
    }

    const profile = applyEnrollmentUserLookup(aadharLookupQuery.data.user);

    for (const field of PROFILE_FIELDS) {
      setValue(field, toFormValue(field, profile[field]));
    }

    hasAppliedAadharLookup.current = true;
  }, [aadharLookupQuery.data, selectedFamilyUserId, setValue, step]);

  useEffect(() => {
    if (!canRenewEnrollment) {
      return;
    }

    setSelectedFamilyUserId(null);
    setSelectedFamilyMemberId(null);
  }, [canRenewEnrollment]);

  useEffect(() => {
    if (
      !canRenewEnrollment ||
      step !== 'details' ||
      !verificationToken ||
      !isValidAadhar
    ) {
      return;
    }

    void aadharLookupQuery.refetch();
    // refetch when renewal mode activates; omit query object from deps
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stable refetch
  }, [canRenewEnrollment, step, verificationToken, isValidAadhar, aadharNo]);

  const filteredCategories = useMemo(
    () =>
      subCategories.filter(
        (category) => String(category.sportsId) === selectedSportsId,
      ),
    [subCategories, selectedSportsId],
  );

  const requiresSubCategory = filteredCategories.length > 0;

  const { data: publicSlotsPayload } = useQuery({
    queryKey: [
      'public-slots',
      selectedSportsId,
      requiresSubCategory ? selectedCategoryId : 'none',
    ],
    queryFn: () =>
      getPublicSlots(
        Number(selectedSportsId),
        requiresSubCategory && selectedCategoryId
          ? Number(selectedCategoryId)
          : null,
      ),
    enabled: step === 'details' && Boolean(selectedSportsId),
  });

  const availableSlots = publicSlotsPayload?.slots ?? [];
  const configuredSlotCount = publicSlotsPayload?.configuredSlotCount ?? 0;
  const allSlotsFull =
    configuredSlotCount > 0 && availableSlots.length === 0;
  const requiresSlot = configuredSlotCount > 0;

  useEffect(() => {
    if (sports.length === 0 || step !== 'details') {
      return;
    }

    const defaultSportId =
      search.sportId &&
      sports.some((sport) => sport.sportsId === search.sportId)
        ? String(search.sportId)
        : String(sports[0].sportsId);

    reset((current) => ({
      ...current,
      sportsId: defaultSportId,
      categoryId: '',
      slotId: '',
      periodId: feePeriods[0] ? String(feePeriods[0].periodId) : '',
    }));
  }, [sports, feePeriods, search.sportId, reset, step]);

  useEffect(() => {
    if (step !== 'details') {
      return;
    }

    if (
      selectedCategoryId &&
      !filteredCategories.some(
        (category) => String(category.categoryId) === selectedCategoryId,
      )
    ) {
      setValue('categoryId', '');
    }
  }, [filteredCategories, selectedCategoryId, setValue, step]);

  useEffect(() => {
    if (step !== 'details') {
      return;
    }

    if (availableSlots.length === 1) {
      setValue('slotId', String(availableSlots[0].slotId));
      return;
    }

    if (
      selectedSlotId &&
      !availableSlots.some((slot) => String(slot.slotId) === selectedSlotId)
    ) {
      setValue('slotId', '');
    }
  }, [availableSlots, selectedSlotId, setValue, step]);

  const canCalculateFees =
    step === 'details' &&
    Boolean(verificationToken) &&
    Boolean(selectedSportsId) &&
    Boolean(selectedPeriodId) &&
    (!requiresSubCategory || Boolean(selectedCategoryId)) &&
    (!requiresSlot || Boolean(selectedSlotId));

  const feeQuoteQuery = useQuery({
    queryKey: [
      'enrollment-fee-quote',
      verificationToken,
      selectedSportsId,
      selectedPeriodId,
      requiresSubCategory ? selectedCategoryId : 'none',
      canRenewEnrollment ? renewEnrollmentIdFromEligibility : null,
      aadharNo.trim(),
      selectedHouseholdOption?.userId ?? null,
    ],
    queryFn: () =>
      calculateEnrollmentFees({
        sportsId: Number(selectedSportsId),
        periodId: Number(selectedPeriodId),
        categoryId: requiresSubCategory ? Number(selectedCategoryId) : null,
        verificationToken: verificationToken!,
        ...(canRenewEnrollment && renewEnrollmentIdFromEligibility
          ? {
              renewEnrollmentId: renewEnrollmentIdFromEligibility,
              aadharNo: aadharNo.trim(),
            }
          : {}),
        ...(selectedHouseholdOption
          ? {
              ...(selectedHouseholdOption.userId
                ? { selectedFamilyUserId: selectedHouseholdOption.userId }
                : {}),
              ...(selectedHouseholdOption.familyMemberId
                ? {
                    selectedFamilyMemberId:
                      selectedHouseholdOption.familyMemberId,
                  }
                : {}),
              aadharNo: selectedHouseholdOption.aadharNo,
            }
          : {}),
      }),
    enabled: canCalculateFees,
  });

  const initiateVerificationMutation = useMutation({
    mutationFn: initiateEnrollmentVerification,
  });

  const paymentGatewayQuery = useQuery({
    queryKey: ['hdfc-payment-status'],
    queryFn: getHdfcPaymentStatus,
    staleTime: 60_000,
  });

  const hdfcPaymentsEnabled = paymentGatewayQuery.data?.enabled ?? false;

  const submitMutation = useMutation({
    mutationFn: initiateEnrollmentCheckout,
  });

  const clearEnrollmentDetailsState = () => {
    hasAppliedAadharLookup.current = false;
    setAdminDiscountAmount('');
    setSelectedFamilyUserId(null);
    setSelectedFamilyMemberId(null);
    setProfilePhotoUrl(null);
    setProfilePhotoError(null);
    setProfilePhotoUploading(false);
    setTermsAccepted(false);
    setSubmitError(null);
    setCheckoutWait(null);
    setSubmitSuccess(null);
    queryClient.removeQueries({ queryKey: ['enrollment-household-options'] });
    queryClient.removeQueries({ queryKey: ['enrollment-eligibility'] });
    queryClient.removeQueries({ queryKey: ['enrollment-fee-quote'] });
    queryClient.removeQueries({
      queryKey: ['user-lookup-by-aadhar'],
    });
  };

  const resetVerification = () => {
    setVerificationToken(null);
    setVerifiedMobile(null);
    setStep('mobile');
    setMobileStepError(null);
  };

  const handleChangeMobile = () => {
    resetVerification();
    clearEnrollmentDetailsState();
    reset(ENROLLMENT_FORM_DEFAULTS);
    clearErrors();
  };

  const handleMobileContinue = async () => {
    setMobileStepError(null);
    setSubmitError(null);

    const isValid = await trigger('mobileNo');
    if (!isValid) {
      return;
    }

    if (
      isLoggedInEnrollment &&
      !canEditMobile &&
      authUser?.mobileNo &&
      mobileNo.trim() !== authUser.mobileNo
    ) {
      setMobileStepError(
        'You can only enroll using your logged-in mobile number.',
      );
      return;
    }

    try {
      await initiateVerificationMutation.mutateAsync({
        mobileNo: mobileNo.trim(),
      });
      setStep('otp');
    } catch (error) {
      setMobileStepError(
        error instanceof ApiError
          ? error.message
          : 'Unable to start verification. Please try again.',
      );
    }
  };

  const handleOtpVerified = (token: string) => {
    setVerificationToken(token);
    setVerifiedMobile(mobileNo.trim());
    setStep('details');
    setMobileStepError(null);
    setSubmitError(null);
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    setCheckoutWait(null);
    setSubmitSuccess(null);

    if (step !== 'details' || !verificationToken || !verifiedMobile) {
      setSubmitError(
        'Please complete mobile verification before submitting enrollment.',
      );
      return;
    }

    if (values.mobileNo.trim() !== verifiedMobile) {
      setSubmitError(
        'Mobile number changed. Please verify your mobile number again.',
      );
      resetVerification();
      clearEnrollmentDetailsState();
      reset(ENROLLMENT_FORM_DEFAULTS);
      clearErrors();
      return;
    }

    if (
      isLoggedInEnrollment &&
      !canEditMobile &&
      authUser?.mobileNo &&
      values.mobileNo.trim() !== authUser.mobileNo
    ) {
      setSubmitError('You can only enroll using your logged-in mobile number.');
      return;
    }

    if (isSuperAdminEnrollment && adminDiscountValue > actualTotalFee) {
      setSubmitError('Discount amount cannot be greater than the total fee.');
      return;
    }

    if (aadharLinkedToOtherMobile) {
      setSubmitError(
        aadharLookupQuery.data?.message ??
          'This Aadhar is linked to another mobile number.',
      );
      return;
    }

    if (requiresSubCategory && !values.categoryId) {
      setSubmitError('Please select a sub-category for the chosen sport.');
      return;
    }

    if (!values.slotId) {
      setSubmitError(
        allSlotsFull
          ? 'All time slots are full for this sport. Please choose another sport or contact Khelgaon admin.'
          : requiresSlot
            ? 'Please select a slot for the chosen sport.'
            : 'No time slot is configured for the chosen sport. Please contact the administrator.',
      );
      return;
    }

    if (!photoSavedOnServer && !profilePhotoUrl?.trim()) {
      setSubmitError(
        'Please upload a student photo (max 1 MB) before Pay & Enroll. This is required only once per student.',
      );
      return;
    }

    if (!termsAccepted) {
      setSubmitError('Please read and accept the terms and conditions.');
      return;
    }

    const enrollmentPayload = {
      verificationToken,
      aadharNo: values.aadharNo.trim(),
      name: values.name.trim(),
      mobileNo: values.mobileNo.trim(),
      fatherName: values.fatherName.trim(),
      address: values.address.trim(),
      bloodGroup: values.bloodGroup.trim(),
      pincode: values.pincode.trim(),
      dateOfBirth: values.dateOfBirth.trim(),
      emergencyNumber: values.emergencyNumber.trim(),
      sportsId: Number(values.sportsId),
      periodId: Number(values.periodId),
      categoryId: requiresSubCategory ? Number(values.categoryId) : null,
      slotId: Number(values.slotId),
      ...(canRenewEnrollment && renewEnrollmentIdFromEligibility
        ? { renewEnrollmentId: renewEnrollmentIdFromEligibility }
        : {}),
      ...(isSuperAdminEnrollment
        ? { adminDiscountAmount: adminDiscountValue }
        : {}),
      ...(!canRenewEnrollment && selectedHouseholdOption?.userId
        ? { selectedFamilyUserId: selectedHouseholdOption.userId }
        : {}),
      ...(!canRenewEnrollment && selectedHouseholdOption?.familyMemberId
        ? { selectedFamilyMemberId: selectedHouseholdOption.familyMemberId }
        : {}),
      ...(profilePhotoUrl?.trim() ? { photoUrl: profilePhotoUrl.trim() } : {}),
      acceptedTerms: true as const,
    };

    const quoteForPay = feeQuoteQuery.data;
    const discountForPay =
      isSuperAdminEnrollment && !Number.isNaN(Number(adminDiscountAmount))
        ? Math.max(0, Number(adminDiscountAmount))
        : 0;
    const payableForCheckout = quoteForPay
      ? isSuperAdminEnrollment
        ? Math.max(0, Number(quoteForPay.originalTotalFee) - discountForPay)
        : Number(quoteForPay.totalFee)
      : 0;

    try {
      if (!hdfcPaymentsEnabled || payableForCheckout <= 0) {
        const saved = await submitPublicEnrollment(enrollmentPayload);
        setSubmitSuccess(
          `Enrollment completed successfully. Enrollment ID: ${saved.enrollment.enrollmentId}`,
        );
        return;
      }

      const response = await submitMutation.mutateAsync(enrollmentPayload);

      if (
        response.paymentRequired &&
        response.paymentUrl &&
        response.checkoutToken &&
        response.orderId
      ) {
        startHdfcCheckout({
          paymentUrl: response.paymentUrl,
          orderId: response.orderId,
          amount: response.amount,
          mobileNo: values.mobileNo.trim(),
          context: 'enrollment',
          enrollmentCheckoutToken: response.checkoutToken,
          ...(profilePhotoUrl?.trim()
            ? { enrollmentPhotoUrl: profilePhotoUrl.trim() }
            : {}),
        });
        return;
      }

      if (response.enrollment) {
        setSubmitSuccess(
          `Enrollment completed successfully. Enrollment ID: ${response.enrollment.enrollmentId}`,
        );
      }
    } catch (error) {
      if (isPaymentCheckoutInProgressError(error)) {
        const wait = getPaymentCheckoutWaitFromError(error);
        if (wait) {
          setCheckoutWait(wait);
          setSubmitError(null);
          return;
        }
      }

      setCheckoutWait(null);
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Unable to submit enrollment. Please try again.',
      );
    }
  });

  const feeQuote = feeQuoteQuery.data;
  const actualTotalFee = feeQuote ? Number(feeQuote.originalTotalFee) : 0;
  const parsedAdminDiscount = Number(adminDiscountAmount);
  const adminDiscountValue =
    isSuperAdminEnrollment && !Number.isNaN(parsedAdminDiscount)
      ? Math.max(0, parsedAdminDiscount)
      : 0;
  const finalPayableAmount = Math.max(0, actualTotalFee - adminDiscountValue);
  const adminDiscountExceedsTotal =
    isSuperAdminEnrollment && adminDiscountValue > actualTotalFee;
  const displayPayableAmount = isSuperAdminEnrollment
    ? finalPayableAmount
    : feeQuote
      ? Number(feeQuote.totalFee)
      : 0;
  const paymentRequired =
    hdfcPaymentsEnabled && displayPayableAmount > 0 && Boolean(feeQuote);

  return (
    <>
      <PageBanner
        title="Student Enrollment"
        subtitle="Verify your mobile number first, then enter student Aadhar and enrollment details."
      />

      <PageContainer width="prose">
        <form
          onSubmit={onSubmit}
          className="space-y-8 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-8"
        >
          {step === 'mobile' || step === 'otp' ? (
            <>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Mobile Verification
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isLoggedInEnrollment && !canEditMobile
                    ? 'Enrollment will use your logged-in mobile number. You cannot enroll using a different mobile number.'
                    : isLoggedInEnrollment && canEditMobile
                      ? 'As Super Admin, your mobile is pre-filled but you can change it to enroll someone on their number. OTP will be sent to the number you enter.'
                      : 'Enter the mobile number for OTP verification. The same mobile can be used for multiple family members — each student needs a unique Aadhar after verification.'}
                </p>
              </div>

              <Field label="Phone Number" error={errors.mobileNo?.message}>
                <Input
                  id="mobileNo"
                  placeholder="10-digit mobile number"
                  disabled={isMobileFieldDisabled}
                  readOnly={isLoggedInEnrollment && !canEditMobile}
                  {...digitsOnlyField(register('mobileNo'), MOBILE_NO_LENGTH)}
                />
              </Field>

              {step === 'mobile' ? (
                <div className="space-y-4">
                  {mobileStepError ? (
                    <p className="alert-error">{mobileStepError}</p>
                  ) : null}

                  <Button
                    type="button"
                    disabled={initiateVerificationMutation.isPending}
                    onClick={handleMobileContinue}
                  >
                    {initiateVerificationMutation.isPending
                      ? 'Sending OTP...'
                      : 'Send OTP'}
                  </Button>
                </div>
              ) : null}

              {step === 'otp' ? (
                <div className="space-y-4">
                  <OtpVerification
                    mobileNo={mobileNo}
                    purpose="enrollment"
                    otpAlreadySent
                    sentMessage="OTP sent to your mobile number"
                    onVerified={handleOtpVerified}
                  />
                  {canEditMobile ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep('mobile')}
                    >
                      Back to edit mobile number
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : null}

          {step === 'details' ? (
            <>
              <div className="alert-success flex flex-wrap items-center justify-between gap-3">
                <span>
                  Mobile <span className="font-semibold">{verifiedMobile}</span>{' '}
                  verified.
                </span>
                {canEditMobile ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleChangeMobile}
                  >
                    Change mobile number
                  </Button>
                ) : null}
              </div>

              {canRenewEnrollment ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-950">
                  <p className="font-semibold">Renewal for this student only</p>
                  <p className="mt-1">
                    Details must match the Aadhar on the existing enrollment.
                    You cannot switch to another household member during renew.
                  </p>
                </div>
              ) : null}

              {!canRenewEnrollment && householdOptions.length > 0 ? (
                <div className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4 sm:p-5">
                  <div className="space-y-2">
                    <Label htmlFor="enrollFor">
                      Who is this enrollment for? (linked to this mobile)
                    </Label>
                    <select
                      id="enrollFor"
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
                      value={householdSelectValue}
                      onChange={(event) =>
                        handleHouseholdSelection(event.target.value)
                      }
                    >
                      <option value="">
                        Someone else (enter details manually)
                      </option>
                      {householdOptions.map((option) => (
                        <option
                          key={
                            option.familyMemberId
                              ? `f-${option.familyMemberId}`
                              : `u-${option.userId}`
                          }
                          value={
                            option.familyMemberId
                              ? `f-${option.familyMemberId}`
                              : `u-${option.userId}`
                          }
                          disabled={!option.canEnrollOnThisMobile}
                        >
                          {option.name} ({option.relationship})
                          {!option.canEnrollOnThisMobile
                            ? ' (use their registered mobile)'
                            : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  {isSuperAdminEnrollment ? null : (
                    <p className="text-sm text-muted-foreground">
                      The member discount applies only when you select yourself
                      or a family member from this list. Details entered
                      manually are charged the regular fee.
                    </p>
                  )}
                  {canManageHouseholdFamily(authUser) ? (
                    <p className="text-sm text-muted-foreground">
                      Family member not in the list? Admin will add them on your
                      household mobile — see{' '}
                      <Link to="/my-family" className="text-link font-medium">
                        My Family
                      </Link>{' '}
                      once updated.
                    </p>
                  ) : null}
                </div>
              ) : null}

              {!canRenewEnrollment &&
              householdOptionsQuery.isSuccess &&
              householdOptions.length === 0 &&
              !isSuperAdminEnrollment ? (
                <p className="alert-info text-sm">
                  MPKG member discount is internal: admin registers members at
                  the office. After your mobile is linked, the household list
                  appears here — select yourself or family to get the member
                  rate. You cannot apply for membership online.
                </p>
              ) : null}

              {householdOptionsQuery.isError ? (
                <p className="alert-warning text-sm">
                  Your family list could not be loaded, so the member discount
                  cannot be applied right now. Refresh the page and verify your
                  mobile number again to retry.
                </p>
              ) : null}

              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Student Details
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {canRenewEnrollment
                    ? 'Renewal uses the enrolled student’s saved profile for this Aadhar.'
                    : 'Each Aadhar is linked to one mobile number only. Use a different Aadhar for each family member on this mobile.'}
                </p>
              </div>

              {showProfilePhotoSection ? (
                <div className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-4">
                  <p className="text-sm font-semibold text-foreground">
                    Student photo
                  </p>
                  {!isValidAadhar ? (
                    <p className="text-muted-foreground text-xs">
                      Enter a valid 12-digit Aadhar below to upload the student
                      photo (required once per student, max 1 MB).
                    </p>
                  ) : photoSavedOnServer ? (
                    <>
                      <p className="text-sm text-emerald-800">
                        Photo is already saved for this student. You do not need
                        to upload again for another sport.
                      </p>
                      {aadharLookupQuery.data?.user?.photoUrl?.trim() ? (
                        <div className="mt-3 overflow-hidden rounded-xl border border-border">
                          <img
                            src={aadharLookupQuery.data.user.photoUrl.trim()}
                            alt="Saved student profile"
                            className="mx-auto max-h-36 max-w-[220px] rounded-lg object-cover"
                          />
                        </div>
                      ) : null}
                    </>
                  ) : hasUploadedPhotoThisSession ? (
                    <p className="text-sm text-emerald-800">
                      Photo uploaded. You can change it before submitting
                      enrollment.
                    </p>
                  ) : null}
                  {!photoSavedOnServer ? (
                    <>
                      <p className="text-muted-foreground text-xs">
                        Passport-style photo, max 1 MB. Required the first
                        time this student enrolls.
                      </p>
                      <PhotoUploadField
                        id="enrollment-profile-photo"
                        remotePreviewUrl={profilePhotoUrl}
                        isUploading={profilePhotoUploading}
                        disabled={!isValidAadhar || !verificationToken}
                        onFileSelected={handleProfilePhotoSelected}
                      />
                      {profilePhotoError ? (
                        <p className="text-destructive text-sm" role="alert">
                          {profilePhotoError}
                        </p>
                      ) : null}
                    </>
                  ) : null}
                </div>
              ) : null}

              <Field label="Aadhar Number" error={errors.aadharNo?.message}>
                <Input
                  id="aadharNo"
                  placeholder="12-digit Aadhar number"
                  readOnly={canRenewEnrollment || Boolean(selectedHouseholdOption)}
                  disabled={canRenewEnrollment || Boolean(selectedHouseholdOption)}
                  onKeyDown={(event) => {
                    if (event.key === 'Tab') {
                      triggerAadharLookup();
                    }
                  }}
                  {...digitsOnlyField(
                    register('aadharNo', { onBlur: triggerAadharLookup }),
                    AADHAR_NO_LENGTH,
                  )}
                />
                {aadharLookupQuery.isFetching ? (
                  <p className="text-sm text-muted-foreground">
                    Looking up user details...
                  </p>
                ) : null}
                {aadharLookupErrorMessage && !selectedHouseholdOption ? (
                  <p className="text-destructive text-sm" role="alert">
                    {aadharLookupErrorMessage}
                  </p>
                ) : null}
                {typedAadharHouseholdOption &&
                !canRenewEnrollment &&
                !isSuperAdminEnrollment ? (
                  <p className="text-sm text-amber-800">
                    This Aadhar belongs to {typedAadharHouseholdOption.name} in
                    your family list.{' '}
                    <button
                      type="button"
                      className="text-link font-medium"
                      onClick={() =>
                        handleHouseholdSelection(
                          String(typedAadharHouseholdOption.userId),
                        )
                      }
                    >
                      Select {typedAadharHouseholdOption.name}
                    </button>{' '}
                    to get the member discount.
                  </p>
                ) : null}
                {savedProfile ? (
                  <p className="text-sm text-green-700">
                    {selectedHouseholdOption
                      ? `Details filled from ${selectedHouseholdOption.name}'s profile.`
                      : 'Existing student found.'}{' '}
                    {hasMissingSavedDetails
                      ? 'Saved details are locked. Please fill in the missing ones.'
                      : 'Saved details are locked.'}
                  </p>
                ) : null}
              </Field>

              <input type="hidden" {...register('mobileNo')} />

              <Field label="Student Name" error={errors.name?.message}>
                <Input
                  id="name"
                  placeholder="Student's full name"
                  readOnly={isProfileFieldLocked('name')}
                  disabled={isProfileFieldLocked('name')}
                  {...register('name')}
                />
              </Field>

              <Field label="Father's Name" error={errors.fatherName?.message}>
                <Input
                  id="fatherName"
                  placeholder="Father's full name"
                  readOnly={isProfileFieldLocked('fatherName')}
                  disabled={isProfileFieldLocked('fatherName')}
                  {...register('fatherName')}
                />
              </Field>

              <Field label="Address" error={errors.address?.message}>
                <Textarea
                  id="address"
                  rows={3}
                  placeholder="House no., street, area, city"
                  readOnly={isProfileFieldLocked('address')}
                  disabled={isProfileFieldLocked('address')}
                  {...register('address')}
                />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field
                  label="Blood Group"
                  error={errors.bloodGroup?.message}
                  hint="Choose from the list or select Other to type a custom value"
                >
                  <BloodGroupInput
                    id="bloodGroup"
                    datalistId="enrollment-blood-group-options"
                    maxLength={10}
                    placeholder="e.g. B+"
                    readOnly={isProfileFieldLocked('bloodGroup')}
                    disabled={isProfileFieldLocked('bloodGroup')}
                    {...register('bloodGroup')}
                    value={bloodGroupValue ?? ''}
                  />
                </Field>

                <Field label="Pincode" error={errors.pincode?.message}>
                  <Input
                    id="pincode"
                    placeholder="6-digit pincode"
                    readOnly={isProfileFieldLocked('pincode')}
                    disabled={isProfileFieldLocked('pincode')}
                    {...digitsOnlyField(register('pincode'), PINCODE_LENGTH)}
                  />
                </Field>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field
                  label="Date of Birth"
                  error={errors.dateOfBirth?.message}
                >
                  <Input
                    id="dateOfBirth"
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    readOnly={isProfileFieldLocked('dateOfBirth')}
                    disabled={isProfileFieldLocked('dateOfBirth')}
                    {...register('dateOfBirth')}
                  />
                </Field>

                <Field
                  label="Emergency Number"
                  error={errors.emergencyNumber?.message}
                >
                  <Input
                    id="emergencyNumber"
                    placeholder="10-digit contact number"
                    readOnly={isProfileFieldLocked('emergencyNumber')}
                    disabled={isProfileFieldLocked('emergencyNumber')}
                    {...digitsOnlyField(
                      register('emergencyNumber'),
                      MOBILE_NO_LENGTH,
                    )}
                  />
                </Field>
              </div>

              <div className="border-t border-border pt-8">
                <h2 className="text-xl font-bold text-foreground">
                  Sport Selection
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose your sport, sub-category if applicable, and payment
                  period.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Sport" error={errors.sportsId?.message}>
                  <select
                    id="sportsId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                    disabled={sportsLoading || sports.length === 0}
                    {...register('sportsId')}
                  >
                    {sports.length === 0 ? (
                      <option value="">No sports available</option>
                    ) : (
                      sports.map((sport) => (
                        <option key={sport.sportsId} value={sport.sportsId}>
                          {sport.sportsName}
                        </option>
                      ))
                    )}
                  </select>
                </Field>

                <Field label="Payment Period" error={errors.periodId?.message}>
                  <select
                    id="periodId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                    {...register('periodId')}
                  >
                    {feePeriods.length === 0 ? (
                      <option value="">No fee periods available</option>
                    ) : (
                      feePeriods.map((period) => (
                        <option key={period.periodId} value={period.periodId}>
                          {period.periodName} ({period.months} month
                          {period.months === 1 ? '' : 's'})
                        </option>
                      ))
                    )}
                  </select>
                </Field>
              </div>

              {requiresSubCategory ? (
                <Field label="Sub-Category" error={errors.categoryId?.message}>
                  <select
                    id="categoryId"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                    {...register('categoryId', {
                      required: 'Please select a sub-category',
                    })}
                  >
                    <option value="">Select sub-category</option>
                    {filteredCategories.map((category) => (
                      <option
                        key={category.categoryId}
                        value={category.categoryId}
                      >
                        {category.categoryName}
                      </option>
                    ))}
                  </select>
                </Field>
              ) : null}

              {requiresSlot ? (
                <Field label="Available Slots" error={errors.slotId?.message}>
                  {allSlotsFull ? (
                    <p className="alert-warning text-sm">
                      Every time slot for this sport is full (each slot allows up
                      to {publicSlotsPayload?.sportCapacity ?? 'the sport'}{' '}
                      students). Try another sport or contact Khelgaon admin.
                    </p>
                  ) : (
                    <select
                      id="slotId"
                      className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
                      {...register('slotId', {
                        required: 'Please select a slot',
                      })}
                    >
                      <option value="">Select slot</option>
                      {availableSlots.map((slotOption) => (
                        <option key={slotOption.slotId} value={slotOption.slotId}>
                          {slotOption.description}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
              ) : null}

              <div className="rounded-xl surface-highlight border p-6">
                <h3 className="text-lg font-bold text-foreground">
                  Fee Summary
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Amounts are calculated on the server based on your selections.
                </p>

                {feeQuoteQuery.isLoading && canCalculateFees ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Calculating fees...
                  </p>
                ) : null}

                {feeQuoteQuery.isError ? (
                  <p className="mt-4 text-sm text-destructive">
                    {feeQuoteQuery.error instanceof ApiError
                      ? feeQuoteQuery.error.message
                      : 'Unable to calculate fees for the selected options.'}
                  </p>
                ) : null}

                {!canCalculateFees ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Select sport, payment period
                    {requiresSubCategory ? ', and sub-category' : ''}
                    {requiresSlot ? ', and slot' : ''} to view fees.
                  </p>
                ) : null}

                {feeQuote ? (
                  <div className="mt-4 space-y-3 text-sm">
                    {isSuperAdminEnrollment ? (
                      <>
                        <div className="alert-warning-sm">
                          Super Admin enrollment — enter a manual discount
                          amount below.
                        </div>

                        <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                          <span className="text-foreground">
                            Registration Fee (actual)
                          </span>
                          <span className="font-semibold text-foreground">
                            Rs {formatAmount(feeQuote.originalRegistrationFee)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                          <span className="text-foreground">
                            Enrollment Fee ({feeQuote.periodName}) (actual)
                          </span>
                          <span className="font-semibold text-foreground">
                            Rs {formatAmount(feeQuote.originalEnrollmentFee)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-blue-100 pb-2 text-base">
                          <span className="font-bold text-foreground">
                            Actual Total
                          </span>
                          <span className="font-bold text-foreground">
                            Rs {formatAmount(feeQuote.originalTotalFee)}
                          </span>
                        </div>

                        <div className="space-y-2 pt-1">
                          <Label htmlFor="adminDiscountAmount">
                            Super Admin Discount (Rs)
                          </Label>
                          <Input
                            id="adminDiscountAmount"
                            inputMode="decimal"
                            placeholder="e.g. 200"
                            value={adminDiscountAmount}
                            onChange={(event) =>
                              setAdminDiscountAmount(
                                event.target.value.replace(/[^\d.]/g, ''),
                              )
                            }
                          />
                          {adminDiscountExceedsTotal ? (
                            <p className="text-destructive text-sm">
                              Discount cannot exceed actual total fee.
                            </p>
                          ) : null}
                        </div>

                        <div className="flex items-center justify-between border-b border-blue-100 pb-2 text-green-800">
                          <span>Discount amount</span>
                          <span className="font-semibold">
                            Rs {formatAmount(String(adminDiscountValue))}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1 text-base">
                          <span className="font-bold text-foreground">
                            Final Payable
                          </span>
                          <span className="font-bold text-primary">
                            Rs {formatAmount(String(finalPayableAmount))}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        {feeQuote.memberDiscountApplied ? (
                          <div className="alert-success-sm">
                            Member Discount {feeQuote.memberDiscountPercent}%
                            applied
                          </div>
                        ) : null}

                        <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                          <span className="text-foreground">
                            Registration Fee
                          </span>
                          <span className="font-semibold text-foreground">
                            {feeQuote.memberDiscountApplied ? (
                              <>
                                <span className="text-muted-foreground line-through">
                                  Rs{' '}
                                  {formatAmount(
                                    feeQuote.originalRegistrationFee,
                                  )}
                                </span>{' '}
                                Rs {formatAmount(feeQuote.registrationFee)}
                              </>
                            ) : (
                              <>Rs {formatAmount(feeQuote.registrationFee)}</>
                            )}
                          </span>
                        </div>
                        <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                          <span className="text-foreground">
                            Enrollment Fee ({feeQuote.periodName})
                          </span>
                          <span className="font-semibold text-foreground">
                            {feeQuote.memberDiscountApplied ? (
                              <>
                                <span className="text-muted-foreground line-through">
                                  Rs{' '}
                                  {formatAmount(feeQuote.originalEnrollmentFee)}
                                </span>{' '}
                                Rs {formatAmount(feeQuote.enrollmentFee)}
                              </>
                            ) : (
                              <>Rs {formatAmount(feeQuote.enrollmentFee)}</>
                            )}
                          </span>
                        </div>
                        {feeQuote.memberDiscountApplied ? (
                          <div className="flex items-center justify-between border-b border-blue-100 pb-2 text-green-800">
                            <span>You save</span>
                            <span className="font-semibold">
                              Rs {formatAmount(feeQuote.memberDiscountAmount)}
                            </span>
                          </div>
                        ) : null}
                        <div className="flex items-center justify-between pt-1 text-base">
                          <span className="font-bold text-foreground">
                            Total Payable
                          </span>
                          <span className="font-bold text-primary">
                            {feeQuote.memberDiscountApplied ? (
                              <>
                                <span className="text-sm font-medium text-muted-foreground line-through">
                                  Rs {formatAmount(feeQuote.originalTotalFee)}
                                </span>{' '}
                                Rs {formatAmount(feeQuote.totalFee)}
                              </>
                            ) : (
                              <>Rs {formatAmount(feeQuote.totalFee)}</>
                            )}
                          </span>
                        </div>
                      </>
                    )}

                    {canRenewEnrollment ? (
                      <RenewalCoverageNotice
                        coverageStart={feeQuote.projectedCoverageStart}
                        coverageEnd={feeQuote.projectedCoverageEnd}
                        periodName={feeQuote.periodName}
                        awaitingPeriodSelection={!feeQuote.projectedCoverageStart}
                      />
                    ) : null}
                  </div>
                ) : null}
              </div>

              {alreadyEnrolled && !canRenewEnrollment ? (
                <div className="alert-warning">
                  This <strong>Aadhar</strong> already has an active paid seat in
                  the selected sport. You can still enroll{' '}
                  <strong>another family member</strong> (different Aadhar) on the
                  same mobile, or pick a <strong>different sport</strong> for this
                  student.{' '}
                  <Link to="/my-enrollments" className="text-link">
                    My Enrollments
                  </Link>
                </div>
              ) : null}

              {canRenewEnrollment ? (
                <div className="alert-info text-sm">
                  {alreadyEnrolled
                    ? 'Today is the last day of your current period (or it has ended). Renew below — one-time registration fee is not charged again. New validity starts the day after your previous end date, even if you pay later.'
                    : 'Renewal: pick a new payment period below (registration fee waived). Validity continues from the day after your previous end date, not the payment day.'}{' '}
                  {isLoggedInEnrollment && renewEnrollmentIdFromEligibility ? (
                    <>
                      Or use{' '}
                      <Link
                        to="/renew/$enrollmentId"
                        params={{
                          enrollmentId: String(renewEnrollmentIdFromEligibility),
                        }}
                        className="text-link font-medium"
                      >
                        quick renew
                      </Link>{' '}
                      without OTP.
                    </>
                  ) : null}
                </div>
              ) : null}

              <TermsAndConditionsAcceptance
                idPrefix="enrollment"
                accepted={termsAccepted}
                onAcceptedChange={setTermsAccepted}
              />

              {checkoutWait ? (
                <PaymentCheckoutWaitMessage
                  message={checkoutWait.message}
                  expiresAt={checkoutWait.expiresAt}
                />
              ) : null}

              {submitError ? (
                <p className="alert-error">{submitError}</p>
              ) : null}

              {submitSuccess ? (
                <p className="alert-success">{submitSuccess}</p>
              ) : null}

              {paymentRequired ? (
                <div className="space-y-4 rounded-lg border border-primary/40 bg-primary/5 p-5">
                  {canRenewEnrollment && feeQuote ? (
                    <RenewalCoverageNotice
                      coverageStart={feeQuote.projectedCoverageStart}
                      coverageEnd={feeQuote.projectedCoverageEnd}
                      periodName={feeQuote.periodName}
                      awaitingPeriodSelection={!feeQuote.projectedCoverageStart}
                    />
                  ) : null}
                  <div>
                    <h3 className="text-base font-semibold text-foreground">
                      Payment required
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      The amount below is calculated from your selected sport,
                      period, and discounts. Nothing is saved until payment
                      succeeds. You will be redirected to HDFC SmartGateway to
                      pay, then enrollment is created automatically.
                    </p>
                  </div>
                  <Field label="Amount to pay (INR)">
                    <Input
                      id="enrollmentPayAmount"
                      readOnly
                      placeholder="Select a fee plan to see the amount"
                      value={
                        feeQuote
                          ? `Rs ${formatAmount(String(displayPayableAmount))}`
                          : ''
                      }
                      className="bg-background font-semibold text-primary"
                    />
                  </Field>
                </div>
              ) : feeQuote && displayPayableAmount <= 0 ? (
                <p className="alert-info text-sm">
                  No payment is due for this enrollment. Click below to complete
                  enrollment.
                </p>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  disabled={
                    submitMutation.isPending ||
                    (alreadyEnrolled && !canRenewEnrollment) ||
                    eligibilityQuery.isFetching ||
                    !verificationToken ||
                    !canCalculateFees ||
                    !feeQuote ||
                    adminDiscountExceedsTotal ||
                    sports.length === 0 ||
                    !termsAccepted
                  }
                >
                  {submitMutation.isPending
                    ? paymentRequired
                      ? 'Preparing payment...'
                      : 'Completing enrollment...'
                    : paymentRequired
                      ? `Pay Rs ${formatAmount(String(displayPayableAmount))} & Enroll`
                      : 'Complete Enrollment'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ to: '/sports' })}
                >
                  Back to Sports
                </Button>
              </div>
            </>
          ) : null}
        </form>
      </PageContainer>
    </>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {hint && !error ? (
        <p className="text-muted-foreground text-xs">{hint}</p>
      ) : null}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ExistingUserDetailsPanel } from '@/features/public/components/existing-user-details-panel';
import { PageBanner } from '@/features/public/components/page-banner';
import { OtpVerification } from '@/features/auth/components/otp-verification';
import { ApiError } from '@/lib/api/client';
import { getBookingSports } from '@/lib/api/booking/booking-sports';
import { getBookingSportsSubCategories } from '@/lib/api/booking/booking-sports-sub-categories';
import { getPublicBookingSlots } from '@/lib/api/booking/booking-slots';
import {
  calculateBookingFees,
  checkSlotAvailability,
  getHouseholdBookingOptions,
  initiateBookingVerification,
  submitPublicBooking,
} from '@/lib/api/booking/bookings';
import {
  canEditEnrollmentMobile,
} from '@/lib/auth/permissions';
import { useAadharUserLookup } from '@/lib/hooks/use-aadhar-user-lookup';
import {
  AADHAR_NO_LENGTH,
  aadharNoField,
  digitsOnlyField,
  isValidAadharNo,
  MOBILE_NO_LENGTH,
  mobileNoField,
} from '@/lib/validation/identity';
import { useAuthStore } from '@/stores/auth.store';
import {
  BookingSlotAvailabilityPanel,
  isSlotPickerReadyForBooking,
} from '@/features/booking/public/components/booking-slot-availability-panel';
import {
  formatBookingDateInputValue,
  formatPublicSlotLabel,
} from '@/lib/format/booking-slot';

const bookingSchema = z.object({
  aadharNo: aadharNoField,
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be at most 80 characters'),
  mobileNo: mobileNoField,
  sportsId: z.string().min(1, 'Please select a sport'),
  categoryId: z.string(),
  slotId: z.string(),
  bookingDate: z.string().min(1, 'Please select a booking date'),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

type BookingStep = 'slots' | 'mobile' | 'otp' | 'details';

function formatAmount(amount: string) {
  const numericAmount = Number(amount);
  return Number.isNaN(numericAmount)
    ? amount
    : numericAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
}

export function BookingPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const search = useSearch({ from: '/public/bookings' });
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const authUser = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);

  const { data: sports = [] } = useQuery({
    queryKey: ['public-booking-sports'],
    queryFn: getBookingSports,
  });
  const { data: subCategories = [] } = useQuery({
    queryKey: ['public-booking-sub-categories'],
    queryFn: getBookingSportsSubCategories,
  });

  const [step, setStep] = useState<BookingStep>(() =>
    search.fromSlots && search.slotId ? 'mobile' : 'slots',
  );
  const [slotsStepError, setSlotsStepError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mobileStepError, setMobileStepError] = useState<string | null>(null);
  const [mobileStepInfo, setMobileStepInfo] = useState<string | null>(null);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [verifiedMobile, setVerifiedMobile] = useState<string | null>(null);
  const [selectedProfileUserId, setSelectedProfileUserId] = useState<
    number | null
  >(null);
  const [selectedProfileFamilyMemberId, setSelectedProfileFamilyMemberId] =
    useState<number | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      aadharNo: '',
      name: '',
      mobileNo: '',
      sportsId: '',
      categoryId: '',
      slotId: '',
      bookingDate: formatBookingDateInputValue(new Date()),
    },
  });

  const selectedSportsId = watch('sportsId');
  const selectedCategoryId = watch('categoryId');
  const selectedSlotId = watch('slotId');
  const selectedBookingDate = watch('bookingDate');
  const aadharNo = watch('aadharNo');
  const mobileNo = watch('mobileNo');
  const isValidAadhar = isValidAadharNo(aadharNo);
  const hasAppliedAadharLookup = useRef(false);

  const householdOptionsQuery = useQuery({
    queryKey: ['booking-household-options', verificationToken],
    queryFn: () => getHouseholdBookingOptions(verificationToken!),
    enabled: step === 'details' && Boolean(verificationToken),
    staleTime: 60_000,
  });
  const householdOptions = useMemo(
    () => householdOptionsQuery.data ?? [],
    [householdOptionsQuery.data],
  );
  const selectedProfileOption =
    householdOptions.find(
      (option) =>
        (selectedProfileFamilyMemberId !== null &&
          option.familyMemberId === selectedProfileFamilyMemberId) ||
        (selectedProfileUserId !== null &&
          option.userId === selectedProfileUserId),
    ) ?? null;
  const profileSelectValue = selectedProfileOption
    ? selectedProfileOption.familyMemberId
      ? `f-${selectedProfileOption.familyMemberId}`
      : `u-${selectedProfileOption.userId}`
    : '';

  const aadharLookupQuery = useAadharUserLookup(
    aadharNo,
    verificationToken,
    'booking',
    step === 'details' && Boolean(verificationToken),
  );

  const aadharLinkedToOtherMobile =
    aadharLookupQuery.data?.aadharLinkedToOtherMobile === true;

  const aadharLookupErrorMessage = aadharLinkedToOtherMobile
    ? (aadharLookupQuery.data?.message ??
      'This Aadhar is linked to another mobile number.')
    : null;

  const isExistingUser =
    !aadharLinkedToOtherMobile &&
    Boolean(selectedProfileOption?.userId ?? aadharLookupQuery.data?.found);
  const existingUserProfile = aadharLookupQuery.data?.user ?? null;

  const triggerAadharLookup = () => {
    if (!isValidAadhar || step !== 'details' || !verificationToken) {
      return;
    }

    void aadharLookupQuery.refetch();
  };

  const isLoggedInBooking = isAuthenticated && Boolean(authUser?.mobileNo);
  const canEditMobile = canEditEnrollmentMobile(authUser);
  const isMobileFieldDisabled =
    step === 'otp' || (isLoggedInBooking && !canEditMobile);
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
    if (!isLoggedInBooking || canEditMobile || !authUser?.mobileNo) {
      return;
    }

    if (mobileNo !== authUser.mobileNo) {
      setValue('mobileNo', authUser.mobileNo);
    }
  }, [isLoggedInBooking, canEditMobile, authUser?.mobileNo, mobileNo, setValue]);

  const filteredCategories = useMemo(
    () =>
      subCategories.filter(
        (category) => String(category.sportsId) === selectedSportsId,
      ),
    [subCategories, selectedSportsId],
  );

  const requiresSubCategory = filteredCategories.length > 0;

  const canLoadSlots =
    (step === 'slots' || step === 'details') &&
    Boolean(selectedSportsId) &&
    Boolean(selectedBookingDate) &&
    (!requiresSubCategory || Boolean(selectedCategoryId));

  const { data: availableSlots = [] } = useQuery({
    queryKey: [
      'public-booking-slots',
      selectedSportsId,
      requiresSubCategory ? selectedCategoryId : 'none',
      selectedBookingDate,
    ],
    queryFn: () =>
      getPublicBookingSlots(
        Number(selectedSportsId),
        requiresSubCategory && selectedCategoryId
          ? Number(selectedCategoryId)
          : null,
        selectedBookingDate,
      ),
    enabled: canLoadSlots,
    retry: 2,
    refetchOnMount: 'always',
    staleTime: 0,
  });

  const slotsReadyForBooking = isSlotPickerReadyForBooking(
    {
      sportsId: selectedSportsId,
      categoryId: selectedCategoryId,
      bookingDate: selectedBookingDate,
      slotId: selectedSlotId,
    },
    requiresSubCategory,
    availableSlots.length,
  );

  const requiresSlot = availableSlots.length > 0;

  useEffect(() => {
    hasAppliedAadharLookup.current = false;
  }, [aadharNo]);

  useEffect(() => {
    if (
      step !== 'details' ||
      !aadharLookupQuery.data?.found ||
      !aadharLookupQuery.data.user ||
      hasAppliedAadharLookup.current
    ) {
      return;
    }

    setValue('name', aadharLookupQuery.data.user.name);
    setValue('mobileNo', aadharLookupQuery.data.user.mobileNo);
    hasAppliedAadharLookup.current = true;
  }, [aadharLookupQuery.data, setValue, step]);

  useEffect(() => {
    if (sports.length === 0) {
      return;
    }

    const sportFromSearch =
      search.sportId &&
      sports.some((sport) => sport.sportsId === search.sportId)
        ? String(search.sportId)
        : null;

    if (sportFromSearch) {
      setValue('sportsId', sportFromSearch);
    } else if (!selectedSportsId && step === 'slots') {
      setValue('sportsId', String(sports[0].sportsId));
    }

    if (search.bookingDate) {
      setValue('bookingDate', search.bookingDate);
    }

    if (search.categoryId) {
      setValue('categoryId', String(search.categoryId));
    }

    if (search.slotId) {
      setValue('slotId', String(search.slotId));
    }
  }, [
    sports,
    search.sportId,
    search.bookingDate,
    search.categoryId,
    search.slotId,
    selectedSportsId,
    setValue,
    step,
  ]);

  useEffect(() => {
    if (step !== 'details' && step !== 'slots') {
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
    if (step !== 'details' && step !== 'slots') {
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
    Boolean(selectedBookingDate) &&
    (!requiresSubCategory || Boolean(selectedCategoryId)) &&
    (!requiresSlot || Boolean(selectedSlotId));

  const feeQuoteQuery = useQuery({
    queryKey: [
      'booking-fee-quote',
      verificationToken,
      selectedSportsId,
      requiresSubCategory ? selectedCategoryId : 'none',
    ],
    queryFn: () =>
      calculateBookingFees({
        sportsId: Number(selectedSportsId),
        categoryId: requiresSubCategory ? Number(selectedCategoryId) : null,
        verificationToken: verificationToken!,
      }),
    enabled: canCalculateFees,
  });

  const initiateVerificationMutation = useMutation({
    mutationFn: initiateBookingVerification,
  });

  const resetVerification = () => {
    setVerificationToken(null);
    setVerifiedMobile(null);
    setSelectedProfileUserId(null);
    setSelectedProfileFamilyMemberId(null);
    setStep('mobile');
    setMobileStepError(null);
    setMobileStepInfo(null);
  };

  const handleProfileSelection = (value: string) => {
    if (!value) {
      setSelectedProfileUserId(null);
      setSelectedProfileFamilyMemberId(null);
      setValue('aadharNo', '');
      setValue('name', '');
      if (verifiedMobile) {
        setValue('mobileNo', verifiedMobile);
      }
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

    setSelectedProfileUserId(option?.userId ?? null);
    setSelectedProfileFamilyMemberId(option?.familyMemberId ?? null);
    setValue('aadharNo', option?.aadharNo ?? '');
    setValue('name', option?.name ?? '');
    setValue('mobileNo', verifiedMobile ?? mobileNo);
    hasAppliedAadharLookup.current = false;
  };

  const handleChangeMobile = () => {
    resetVerification();
  };

  const handleSlotsContinue = () => {
    setSlotsStepError(null);

    if (!slotsReadyForBooking) {
      setSlotsStepError(
        'Choose sport, date, and an available slot before continuing.',
      );
      return;
    }

    setStep('mobile');
  };

  const selectedSlotLabel = availableSlots.find(
    (slot) => String(slot.slotId) === selectedSlotId,
  );
  const selectedSportName =
    sports.find((sport) => String(sport.sportsId) === selectedSportsId)
      ?.sportsName ?? 'Sport';

  const handleMobileContinue = async () => {
    setMobileStepError(null);
    setMobileStepInfo(null);
    setSubmitError(null);

    const isValid = await trigger('mobileNo');
    if (!isValid) {
      return;
    }

    if (
      isLoggedInBooking &&
      !canEditMobile &&
      authUser?.mobileNo &&
      mobileNo.trim() !== authUser.mobileNo
    ) {
      setMobileStepError(
        'You can only book using your logged-in mobile number.',
      );
      return;
    }

    try {
      const response = await initiateVerificationMutation.mutateAsync({
        mobileNo: mobileNo.trim(),
      });
      setMobileStepInfo(response.infoMessage);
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
    setValue('mobileNo', mobileNo.trim());
    setStep('details');
    setMobileStepError(null);
    setSubmitError(null);
    void queryClient.invalidateQueries({ queryKey: ['public-booking-slots'] });
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    setSubmitSuccess(null);

    if (step !== 'details' || !verificationToken || !verifiedMobile) {
      setSubmitError('Please complete mobile verification before submitting booking.');
      return;
    }

    if (values.mobileNo.trim() !== verifiedMobile) {
      setSubmitError('Mobile number changed. Please verify your mobile number again.');
      resetVerification();
      return;
    }

    if (
      isLoggedInBooking &&
      !canEditMobile &&
      authUser?.mobileNo &&
      values.mobileNo.trim() !== authUser.mobileNo
    ) {
      setSubmitError('You can only book using your logged-in mobile number.');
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
        requiresSlot
          ? 'Please select a slot for the chosen sport.'
          : 'No time slot is available for the chosen sport and date. Please contact the administrator.',
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const availability = await checkSlotAvailability({
        sportsId: Number(values.sportsId),
        slotId: Number(values.slotId),
        bookingDate: values.bookingDate,
      });

      if (!availability.available) {
        setSubmitError(
          availability.message ??
            'This slot is already booked for the selected date.',
        );
        return;
      }

      const bookingPayload = {
        verificationToken,
        aadharNo: values.aadharNo.trim(),
        mobileNo: values.mobileNo.trim(),
        name: values.name.trim(),
        sportsId: Number(values.sportsId),
        bookingDate: values.bookingDate,
        categoryId: requiresSubCategory ? Number(values.categoryId) : null,
        slotId: Number(values.slotId),
      };

      const saved = await submitPublicBooking(bookingPayload);

      if (saved.user) {
        login(saved.user);
      }

      await navigate({ to: '/my-bookings' });
      return;
    } catch (error) {
      setSubmitError(
        error instanceof ApiError
          ? error.message
          : 'Unable to submit booking. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  });

  const feeQuote = feeQuoteQuery.data;

  return (
    <>
      <PageBanner
        title="Facility Booking"
        subtitle="Check slot availability, then send a request for admin approval. Pay only after approval."
      />

      <PageContainer width="wide">
        <form
          onSubmit={onSubmit}
          className="mx-auto max-w-3xl space-y-8 rounded-xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-8"
        >
          {step === 'slots' ? (
            <>
              <div>
                <h2 className="text-xl font-bold text-neutral-900">
                  Check slot availability
                </h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Select sport and date first. You can only continue when a slot
                  is free.{' '}
                  <Link to="/slot-availability" className="text-link font-medium">
                    Open full slot availability page
                  </Link>
                </p>
              </div>

              <BookingSlotAvailabilityPanel
                layout="compact"
                value={{
                  sportsId: selectedSportsId,
                  categoryId: selectedCategoryId,
                  bookingDate: selectedBookingDate,
                  slotId: selectedSlotId,
                }}
                onChange={(patch) => {
                  if (patch.sportsId !== undefined) {
                    setValue('sportsId', patch.sportsId);
                  }
                  if (patch.categoryId !== undefined) {
                    setValue('categoryId', patch.categoryId);
                  }
                  if (patch.bookingDate !== undefined) {
                    setValue('bookingDate', patch.bookingDate);
                  }
                  if (patch.slotId !== undefined) {
                    setValue('slotId', patch.slotId);
                  }
                }}
              />

              {slotsStepError ? (
                <p className="alert-error text-sm">{slotsStepError}</p>
              ) : null}

              <Button
                type="button"
                disabled={!slotsReadyForBooking}
                onClick={handleSlotsContinue}
              >
                Continue to mobile verification
              </Button>
            </>
          ) : null}

          {step === 'mobile' || step === 'otp' ? (
            <>
              <div>
                <h2 className="text-xl font-bold text-neutral-900">Mobile Verification</h2>
                <p className="mt-1 text-sm text-neutral-600">
                  {isLoggedInBooking && !canEditMobile
                    ? 'Booking will use your logged-in mobile number.'
                    : 'Enter the mobile number for OTP verification before completing your booking.'}
                </p>
              </div>

              <Field label="Phone Number" error={errors.mobileNo?.message}>
                <Input
                  id="mobileNo"
                  placeholder="10-digit mobile number"
                  disabled={isMobileFieldDisabled}
                  readOnly={isLoggedInBooking && !canEditMobile}
                  {...digitsOnlyField(register('mobileNo'), MOBILE_NO_LENGTH)}
                />
              </Field>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-950">
                <p className="font-semibold">Selected slot</p>
                <p className="mt-1">
                  {selectedSportName} · {selectedBookingDate}
                  {selectedSlotLabel
                    ? ` · ${formatPublicSlotLabel(selectedSlotLabel)}`
                    : ''}
                </p>
                <Button
                  type="button"
                  variant="link"
                  className="text-emerald-900 h-auto p-0"
                  onClick={() => setStep('slots')}
                >
                  Change slot
                </Button>
              </div>

              {step === 'mobile' ? (
                <div className="space-y-4">
                  {mobileStepError ? (
                    <p className="alert-error">
                      {mobileStepError}
                    </p>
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
                  {mobileStepInfo ? (
                    <p className="alert-info">
                      {mobileStepInfo}
                    </p>
                  ) : null}

                  <OtpVerification
                    mobileNo={mobileNo}
                    purpose="booking"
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
                  Mobile <span className="font-semibold">{verifiedMobile}</span> verified.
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

              {householdOptions.length > 0 ? (
                <div className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4 sm:p-5">
                  <div className="space-y-2">
                    <Label htmlFor="bookFor">
                      Who is this booking for? (linked to this mobile)
                    </Label>
                    <select
                      id="bookFor"
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
                      value={profileSelectValue}
                      onChange={(event) =>
                        handleProfileSelection(event.target.value)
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
                  <p className="text-sm text-muted-foreground">
                    Pick a linked account to pre-fill Aadhar and name, or choose
                    someone else and enter details manually.
                  </p>
                </div>
              ) : null}

              <div>
                <h2 className="text-xl font-bold text-neutral-900">Booking Details</h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Enter Aadhar and name. Details are checked automatically when
                  you enter a valid 12-digit Aadhar.
                </p>
              </div>

              <Field label="Aadhar Number" error={errors.aadharNo?.message}>
                <Input
                  id="aadharNo"
                  placeholder="12-digit Aadhar number"
                  readOnly={Boolean(selectedProfileOption)}
                  disabled={Boolean(selectedProfileOption)}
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
                  <p className="text-sm text-neutral-600">Looking up user details...</p>
                ) : null}
                {aadharLookupErrorMessage && !selectedProfileOption ? (
                  <p className="text-destructive text-sm" role="alert">
                    {aadharLookupErrorMessage}
                  </p>
                ) : null}
                {isExistingUser ? (
                  <p className="text-sm text-green-700">
                    Existing user found. Details below are read only.
                  </p>
                ) : null}
                {aadharLookupQuery.isFetched &&
                isValidAadhar &&
                !aadharLookupQuery.data?.found &&
                !aadharLinkedToOtherMobile &&
                !selectedProfileOption ? (
                  <p className="text-sm text-neutral-600">
                    No existing user found. A new external user will be created on booking.
                  </p>
                ) : null}
              </Field>

              <Field label="Name" error={errors.name?.message}>
                <Input
                  id="name"
                  placeholder="Full name"
                  readOnly={isExistingUser || Boolean(selectedProfileOption)}
                  disabled={isExistingUser || Boolean(selectedProfileOption)}
                  {...register('name')}
                />
              </Field>

              <Field label="Mobile Number" error={errors.mobileNo?.message}>
                <Input
                  id="mobileNo"
                  placeholder="10-digit mobile number"
                  readOnly={isExistingUser || Boolean(verifiedMobile)}
                  disabled={isExistingUser}
                  {...digitsOnlyField(register('mobileNo'), MOBILE_NO_LENGTH)}
                />
              </Field>

              {existingUserProfile ? (
                <ExistingUserDetailsPanel profile={existingUserProfile} />
              ) : null}

              <BookingSelectionSummary
                sportName={selectedSportName}
                bookingDate={selectedBookingDate}
                slotLabel={
                  selectedSlotLabel
                    ? formatPublicSlotLabel(selectedSlotLabel)
                    : '—'
                }
                onChangeSlot={() => setStep('slots')}
              />

              <div className="rounded-xl surface-highlight border p-6">
                <h3 className="text-lg font-bold text-neutral-900">Fee Summary</h3>
                <p className="mt-1 text-sm text-neutral-600">
                  Amounts are calculated on the server based on your selections.
                </p>

                {feeQuoteQuery.isLoading && canCalculateFees ? (
                  <p className="mt-4 text-sm text-neutral-600">Calculating fees...</p>
                ) : null}

                {feeQuoteQuery.isError && canCalculateFees ? (
                  <p className="alert-warning mt-4 text-sm">
                    Fee estimate could not be loaded. You can still send your
                    request — the final amount is confirmed when admin approves.
                  </p>
                ) : null}

                {feeQuoteQuery.isError ? (
                  <p className="mt-4 text-sm text-red-600">
                    {feeQuoteQuery.error instanceof ApiError
                      ? feeQuoteQuery.error.message
                      : 'Unable to calculate fees for the selected options.'}
                  </p>
                ) : null}

                {!canCalculateFees ? (
                  <p className="mt-4 text-sm text-neutral-600">
                    Select sport, booking date
                    {requiresSubCategory ? ', and sub-category' : ''}
                    {requiresSlot ? ', and slot' : ''} to view fees.
                  </p>
                ) : null}

                {feeQuote ? (
                  <div className="mt-4 space-y-3 text-sm">
                    {feeQuote.memberDiscountApplied ? (
                      <div className="alert-success-sm">
                        Member Discount {feeQuote.memberDiscountPercent}% applied
                      </div>
                    ) : null}

                    <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                      <span className="text-neutral-700">Booking Fee</span>
                      <span className="font-semibold text-neutral-900">
                        Rs {formatAmount(feeQuote.amount)}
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
                      <span className="font-bold text-neutral-900">Total Payable</span>
                      <span className="font-bold text-primary">
                        Rs {formatAmount(feeQuote.totalFee)}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>

              {submitError ? (
                <p className="alert-error">
                  {submitError}
                </p>
              ) : null}

              {submitSuccess ? (
                <p className="alert-success">
                  {submitSuccess}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    !verificationToken ||
                    !canCalculateFees ||
                    sports.length === 0
                  }
                >
                  {isSubmitting
                    ? 'Sending request…'
                    : 'Send request for approval'}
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

function BookingSelectionSummary({
  sportName,
  bookingDate,
  slotLabel,
  onChangeSlot,
}: {
  sportName: string;
  bookingDate: string;
  slotLabel: string;
  onChangeSlot: () => void;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-4 text-sm">
      <p className="font-semibold text-neutral-900">Your booking slot</p>
      <p className="mt-1 text-neutral-700">
        {sportName} · {bookingDate} · {slotLabel}
      </p>
      <Button
        type="button"
        variant="link"
        className="mt-1 h-auto p-0"
        onClick={onChangeSlot}
      >
        Change slot
      </Button>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
    </div>
  );
}

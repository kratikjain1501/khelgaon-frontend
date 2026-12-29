import type { ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PhotoUploadField } from '@/components/media/photo-upload-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type {
  CreateFamilyMemberPayload,
  CreateMemberPayload,
} from '@/lib/api/members';
import {
  AADHAR_NO_LENGTH,
  aadharNoField,
  digitsOnlyField,
  EMERGENCY_NO_MESSAGE,
  EMERGENCY_NO_REGEX,
  MOBILE_NO_LENGTH,
  mobileNoField,
  PINCODE_LENGTH,
  PINCODE_MESSAGE,
  PINCODE_REGEX,
  pincodeField,
} from '@/lib/validation/identity';
import { uploadAdminMedia } from '@/lib/api/media';
import { ApiError } from '@/lib/api/client';
import { BloodGroupInput } from '@/components/forms/blood-group-input';
import { HouseholdContextBanner } from '@/features/members/components/household-context-banner';

const RELATIONSHIPS = [
  'Son',
  'Daughter',
  'Spouse',
  'Father',
  'Mother',
  'Brother',
  'Sister',
  'Other',
] as const;

const selectClassName =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-xs dark:border-border';

const nameField = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(80, 'Name must be at most 80 characters');

const addressField = z
  .string()
  .trim()
  .min(5, 'Address must be at least 5 characters')
  .max(250, 'Address must be at most 250 characters');

const optionalEmergencyNumberField = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || EMERGENCY_NO_REGEX.test(value),
    EMERGENCY_NO_MESSAGE,
  );

const memberSchema = z.object({
  name: nameField,
  fatherName: z
    .string()
    .trim()
    .max(80, "Father's name must be at most 80 characters"),
  aadharNo: aadharNoField,
  mobileNo: mobileNoField,
  pincode: z
    .string()
    .trim()
    .refine((value) => value === '' || PINCODE_REGEX.test(value), PINCODE_MESSAGE),
  emergencyNumber: optionalEmergencyNumberField,
  address: addressField,
});

type MemberFormValues = z.infer<typeof memberSchema>;

const familyMemberSchema = z.object({
  name: nameField,
  relationshipLabel: z.string().min(1, 'Please select the relation'),
  aadharNo: aadharNoField,
  fatherName: z
    .string()
    .trim()
    .min(2, "Father's name must be at least 2 characters")
    .max(80, "Father's name must be at most 80 characters"),
  dateOfBirth: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please select the date of birth')
    .refine(
      (value) => value <= new Date().toISOString().slice(0, 10),
      'Date of birth cannot be in the future',
    ),
  bloodGroup: z
    .string()
    .trim()
    .min(1, 'Please enter the blood group')
    .max(10, 'Blood group must be at most 10 characters'),
  pincode: pincodeField,
  emergencyNumber: optionalEmergencyNumberField,
  address: addressField,
});

type FamilyMemberFormValues = z.infer<typeof familyMemberSchema>;

type FormShellProps = {
  isSubmitting: boolean;
  errorMessage: string | null;
};

type MemberFormProps = FormShellProps & {
  onSubmit: (payload: CreateMemberPayload) => void | Promise<void>;
};

export function MemberForm({
  isSubmitting,
  errorMessage,
  onSubmit,
}: MemberFormProps) {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: '',
      fatherName: '',
      aadharNo: '',
      mobileNo: '',
      pincode: '',
      emergencyNumber: '',
      address: '',
    },
  });

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={handleSubmit(async (values) => {
        setPhotoError(null);
        let photoUrl: string | undefined;

        if (photoFile) {
          setPhotoUploading(true);
          try {
            const uploaded = await uploadAdminMedia(photoFile, 'member');
            photoUrl = uploaded.url;
          } catch (error) {
            setPhotoError(
              error instanceof ApiError
                ? error.message
                : 'Unable to upload the photo.',
            );
            setPhotoUploading(false);
            return;
          }
          setPhotoUploading(false);
        }

        await onSubmit({
          name: values.name,
          aadharNo: values.aadharNo,
          mobileNo: values.mobileNo,
          address: values.address,
          ...(values.fatherName ? { fatherName: values.fatherName } : {}),
          ...(values.pincode ? { pincode: values.pincode } : {}),
          ...(values.emergencyNumber
            ? { emergencyNumber: values.emergencyNumber }
            : {}),
          ...(photoUrl ? { photoUrl } : {}),
        });
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Member Name" error={errors.name?.message}>
          <Input placeholder="Full name" {...register('name')} />
        </Field>
        <Field
          label="Father's Name (optional)"
          error={errors.fatherName?.message}
        >
          <Input placeholder="Father's full name" {...register('fatherName')} />
        </Field>
        <Field label="Aadhar Number" error={errors.aadharNo?.message}>
          <Input
            placeholder="12-digit Aadhar number"
            {...digitsOnlyField(register('aadharNo'), AADHAR_NO_LENGTH)}
          />
        </Field>
        <Field label="Mobile Number" error={errors.mobileNo?.message}>
          <Input
            placeholder="10-digit mobile number"
            {...digitsOnlyField(register('mobileNo'), MOBILE_NO_LENGTH)}
          />
        </Field>
        <Field label="Pincode (optional)" error={errors.pincode?.message}>
          <Input
            placeholder="6-digit pincode"
            {...digitsOnlyField(register('pincode'), PINCODE_LENGTH)}
          />
        </Field>
        <Field
          label="Emergency Number (optional)"
          error={errors.emergencyNumber?.message}
        >
          <Input
            placeholder="Defaults to the mobile number"
            {...digitsOnlyField(register('emergencyNumber'), MOBILE_NO_LENGTH)}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Address" error={errors.address?.message}>
            <Textarea
              rows={2}
              placeholder="Full postal address"
              {...register('address')}
            />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <PhotoUploadField
            id="member-photo"
            label="Member photo (optional)"
            isUploading={photoUploading}
            onFileSelected={async (file) => {
              setPhotoFile(file);
            }}
          />
          {photoError ? (
            <p className="text-destructive text-sm">{photoError}</p>
          ) : null}
        </div>
      </div>

      {errorMessage ? <p className="alert-error-sm">{errorMessage}</p> : null}

      <Button type="submit" disabled={isSubmitting || photoUploading}>
        {isSubmitting ? 'Creating member...' : 'Create member'}
      </Button>
    </form>
  );
}

type FamilyMemberFormProps = FormShellProps & {
  memberName: string;
  memberAadharNo: string;
  /** Household mobile — always stored on the family member record (not editable in this form). */
  memberMobileNo: string;
  onSubmit: (payload: CreateFamilyMemberPayload) => void;
  onCancel?: () => void;
};

export function FamilyMemberForm({
  memberName,
  memberAadharNo,
  memberMobileNo,
  isSubmitting,
  errorMessage,
  onSubmit,
  onCancel,
}: FamilyMemberFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FamilyMemberFormValues>({
    resolver: zodResolver(familyMemberSchema),
    defaultValues: {
      name: '',
      relationshipLabel: RELATIONSHIPS[0],
      aadharNo: '',
      fatherName: '',
      dateOfBirth: '',
      bloodGroup: '',
      pincode: '',
      emergencyNumber: '',
      address: '',
    },
  });

  const bloodGroupValue = watch('bloodGroup');

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={handleSubmit((values) =>
        onSubmit({
          name: values.name,
          relationshipLabel: values.relationshipLabel,
          aadharNo: values.aadharNo,
          fatherName: values.fatherName,
          dateOfBirth: values.dateOfBirth,
          bloodGroup: values.bloodGroup,
          pincode: values.pincode,
          address: values.address,
          ...(values.emergencyNumber
            ? { emergencyNumber: values.emergencyNumber }
            : {}),
        }),
      )}
    >
      <HouseholdContextBanner
        variant="form"
        memberName={memberName}
        memberMobileNo={memberMobileNo}
        memberAadharNo={memberAadharNo}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full Name" error={errors.name?.message}>
          <Input placeholder="Family member's name" {...register('name')} />
        </Field>
        <Field
          label={`Relation to ${memberName}`}
          error={errors.relationshipLabel?.message}
        >
          <select className={selectClassName} {...register('relationshipLabel')}>
            {RELATIONSHIPS.map((relationship) => (
              <option key={relationship} value={relationship}>
                {relationship} of {memberName}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Household login mobile" hint="Shared with the member account for OTP login">
          <Input
            value={memberMobileNo}
            readOnly
            disabled
            className="bg-muted/50 text-foreground"
          />
        </Field>
        <Field label="Aadhar Number" error={errors.aadharNo?.message}>
          <Input
            placeholder="12-digit Aadhar number"
            {...digitsOnlyField(register('aadharNo'), AADHAR_NO_LENGTH)}
          />
        </Field>
        <Field label="Father's Name" error={errors.fatherName?.message}>
          <Input placeholder="Father's full name" {...register('fatherName')} />
        </Field>
        <Field label="Date of Birth" error={errors.dateOfBirth?.message}>
          <Input
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            {...register('dateOfBirth')}
          />
        </Field>
        <Field
          label="Blood Group"
          error={errors.bloodGroup?.message}
          hint="Choose from the list or select Other to type a custom value"
        >
          <BloodGroupInput
            datalistId="family-blood-group-options"
            placeholder="e.g. B+"
            {...register('bloodGroup')}
            value={bloodGroupValue ?? ''}
          />
        </Field>
        <Field label="Pincode" error={errors.pincode?.message}>
          <Input
            placeholder="6-digit pincode"
            {...digitsOnlyField(register('pincode'), PINCODE_LENGTH)}
          />
        </Field>
        <Field
          label="Emergency Number (optional)"
          error={errors.emergencyNumber?.message}
        >
          <Input
            placeholder="Defaults to member's mobile"
            {...digitsOnlyField(register('emergencyNumber'), MOBILE_NO_LENGTH)}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Address" error={errors.address?.message}>
            <Textarea
              rows={2}
              placeholder="Full postal address"
              {...register('address')}
            />
          </Field>
        </div>
      </div>

      {errorMessage ? <p className="alert-error-sm">{errorMessage}</p> : null}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? 'Saving...'
            : `Save under ${memberName}'s household`}
        </Button>
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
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
  children: ReactNode;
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

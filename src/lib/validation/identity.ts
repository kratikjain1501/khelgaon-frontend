import type { ChangeEvent } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { z } from 'zod';

export const MOBILE_NO_LENGTH = 10;
export const AADHAR_NO_LENGTH = 12;
export const PINCODE_LENGTH = 6;

/** Indian mobile number: 10 digits, first digit 6–9. */
export const MOBILE_NO_REGEX = /^[6-9]\d{9}$/;
export const MOBILE_NO_MESSAGE =
  'Mobile number must be 10 digits and start with 6, 7, 8 or 9';

/** Emergency contact may be a landline with STD code, so only the length is enforced. */
export const EMERGENCY_NO_REGEX = /^\d{10}$/;
export const EMERGENCY_NO_MESSAGE = 'Emergency number must be exactly 10 digits';

export const AADHAR_NO_REGEX = /^\d{12}$/;
export const AADHAR_NO_MESSAGE = 'Aadhar number must be exactly 12 digits';

export const PINCODE_REGEX = /^\d{6}$/;
export const PINCODE_MESSAGE = 'Pincode must be exactly 6 digits';

export const mobileNoField = z
  .string()
  .trim()
  .min(1, 'Mobile number is required')
  .regex(MOBILE_NO_REGEX, MOBILE_NO_MESSAGE);

export const aadharNoField = z
  .string()
  .trim()
  .min(1, 'Aadhar number is required')
  .regex(AADHAR_NO_REGEX, AADHAR_NO_MESSAGE);

export const emergencyNumberField = z
  .string()
  .trim()
  .min(1, 'Emergency number is required')
  .regex(EMERGENCY_NO_REGEX, EMERGENCY_NO_MESSAGE);

export const pincodeField = z
  .string()
  .trim()
  .min(1, 'Pincode is required')
  .regex(PINCODE_REGEX, PINCODE_MESSAGE);

export function isValidMobileNo(value: string | null | undefined) {
  return MOBILE_NO_REGEX.test(value?.trim() ?? '');
}

export function isValidAadharNo(value: string | null | undefined) {
  return AADHAR_NO_REGEX.test(value?.trim() ?? '');
}

/** Removes every non-digit character and caps the length. */
export function digitsOnly(value: string, maxLength: number) {
  return value.replace(/\D/g, '').slice(0, maxLength);
}

/**
 * Wraps a react-hook-form registration so the input only accepts digits,
 * shows the numeric keypad on phones, and stops at `maxLength`.
 */
export function digitsOnlyField<TName extends string>(
  registration: UseFormRegisterReturn<TName>,
  maxLength: number,
) {
  return {
    ...registration,
    inputMode: 'numeric' as const,
    maxLength,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      event.target.value = digitsOnly(event.target.value, maxLength);
      return registration.onChange(event);
    },
  };
}

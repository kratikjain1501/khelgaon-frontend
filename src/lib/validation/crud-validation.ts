import { z } from 'zod';

export const VALIDATION = {
  ROLE_NAME: { MIN: 2, MAX: 50 },
  SPORTS_NAME: { MIN: 2, MAX: 80 },
  CAPACITY: { MIN: 1, MAX: 9999 },
  CATEGORY_NAME: { MIN: 2, MAX: 80 },
  SLOT_DESCRIPTION: { MIN: 2, MAX: 120 },
  PERIOD_NAME: { MIN: 2, MAX: 80 },
  MONTHS: { MIN: 1, MAX: 12 },
  AMOUNT: { MIN: 0.01, MAX: 99999999.99 },
  REGISTRATION_FEE: { MIN: 0, MAX: 99999999.99 },
  CONTENT_TITLE: { MIN: 2, MAX: 120 },
  CONTENT_DESCRIPTION: { MIN: 2, MAX: 1000 },
  IMAGE_URL: { MAX: 2048 },
} as const;

export const roleNameField = z
  .string()
  .trim()
  .min(
    VALIDATION.ROLE_NAME.MIN,
    `Role name must be at least ${VALIDATION.ROLE_NAME.MIN} characters`,
  )
  .max(
    VALIDATION.ROLE_NAME.MAX,
    `Role name must be at most ${VALIDATION.ROLE_NAME.MAX} characters`,
  );

export const sportsNameField = z
  .string()
  .trim()
  .min(
    VALIDATION.SPORTS_NAME.MIN,
    `Sport name must be at least ${VALIDATION.SPORTS_NAME.MIN} characters`,
  )
  .max(
    VALIDATION.SPORTS_NAME.MAX,
    `Sport name must be at most ${VALIDATION.SPORTS_NAME.MAX} characters`,
  );

export const capacityField = z
  .number()
  .int('Capacity must be a whole number')
  .min(
    VALIDATION.CAPACITY.MIN,
    `Capacity must be at least ${VALIDATION.CAPACITY.MIN}`,
  )
  .max(
    VALIDATION.CAPACITY.MAX,
    `Capacity must be at most ${VALIDATION.CAPACITY.MAX}`,
  );

export const registrationFeeField = z
  .string()
  .trim()
  .regex(
    /^\d{1,8}(\.\d{1,2})?$|^\d{1,8}$|^0(\.0{1,2})?$/,
    'Registration fee must be a valid number with up to 2 decimal places',
  )
  .refine((value) => {
    const numericFee = Number(value);
    return (
      !Number.isNaN(numericFee) &&
      numericFee >= VALIDATION.REGISTRATION_FEE.MIN &&
      numericFee <= VALIDATION.REGISTRATION_FEE.MAX
    );
  }, `Registration fee must be between ${VALIDATION.REGISTRATION_FEE.MIN} and ${VALIDATION.REGISTRATION_FEE.MAX.toLocaleString('en-IN')}`);

export const categoryNameField = z
  .string()
  .trim()
  .min(
    VALIDATION.CATEGORY_NAME.MIN,
    `Category name must be at least ${VALIDATION.CATEGORY_NAME.MIN} characters`,
  )
  .max(
    VALIDATION.CATEGORY_NAME.MAX,
    `Category name must be at most ${VALIDATION.CATEGORY_NAME.MAX} characters`,
  );

export const sportsIdField = z.string().min(1, 'Please select a sport');

export const periodIdField = z.string().min(1, 'Please select a fee period');

export const amountField = z
  .string()
  .trim()
  .regex(
    /^\d{1,8}(\.\d{1,2})?$|^\d{1,8}$/,
    'Amount must be a valid number with up to 2 decimal places',
  )
  .refine((value) => {
    const numericAmount = Number(value);
    return (
      !Number.isNaN(numericAmount) &&
      numericAmount >= VALIDATION.AMOUNT.MIN &&
      numericAmount <= VALIDATION.AMOUNT.MAX
    );
  }, `Amount must be between ${VALIDATION.AMOUNT.MIN} and ${VALIDATION.AMOUNT.MAX}`);

export const slotDescriptionField = z
  .string()
  .trim()
  .min(
    VALIDATION.SLOT_DESCRIPTION.MIN,
    `Description must be at least ${VALIDATION.SLOT_DESCRIPTION.MIN} characters`,
  )
  .max(
    VALIDATION.SLOT_DESCRIPTION.MAX,
    `Description must be at most ${VALIDATION.SLOT_DESCRIPTION.MAX} characters`,
  );

export const periodNameField = z
  .string()
  .trim()
  .min(
    VALIDATION.PERIOD_NAME.MIN,
    `Period name must be at least ${VALIDATION.PERIOD_NAME.MIN} characters`,
  )
  .max(
    VALIDATION.PERIOD_NAME.MAX,
    `Period name must be at most ${VALIDATION.PERIOD_NAME.MAX} characters`,
  );

export const monthsField = z
  .number()
  .int('Months must be a whole number')
  .min(
    VALIDATION.MONTHS.MIN,
    `Months must be at least ${VALIDATION.MONTHS.MIN}`,
  )
  .max(
    VALIDATION.MONTHS.MAX,
    `Months must be at most ${VALIDATION.MONTHS.MAX}`,
  );

export const isActiveField = z.enum(['1', '0']);

export const contentTitleField = z
  .string()
  .trim()
  .min(
    VALIDATION.CONTENT_TITLE.MIN,
    `Title must be at least ${VALIDATION.CONTENT_TITLE.MIN} characters`,
  )
  .max(
    VALIDATION.CONTENT_TITLE.MAX,
    `Title must be at most ${VALIDATION.CONTENT_TITLE.MAX} characters`,
  );

export const contentDescriptionField = z
  .string()
  .trim()
  .min(
    VALIDATION.CONTENT_DESCRIPTION.MIN,
    `Description must be at least ${VALIDATION.CONTENT_DESCRIPTION.MIN} characters`,
  )
  .max(
    VALIDATION.CONTENT_DESCRIPTION.MAX,
    `Description must be at most ${VALIDATION.CONTENT_DESCRIPTION.MAX} characters`,
  );

export const IMAGE_URL_REGEX = /^https?:\/\/\S+$/i;

/** Optional image link: empty, or a public http(s) URL. */
export const imageUrlField = z
  .string()
  .trim()
  .max(
    VALIDATION.IMAGE_URL.MAX,
    `Image link must be at most ${VALIDATION.IMAGE_URL.MAX} characters`,
  )
  .refine(
    (value) => value === '' || IMAGE_URL_REGEX.test(value),
    'Image link must start with http:// or https://',
  );

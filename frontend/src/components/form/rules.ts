import { z } from 'zod';

/** APEX message of a "Value Required" item. */
export const requiredMessage = (label: string) => `${label} must have some value.`;
export const maxLengthMessage = (label: string, max: number) => `${label} must be at most ${max} characters.`;

/** Required text item with a maximum length. */
export const requiredText = (label: string, max: number) =>
  z.string().min(1, requiredMessage(label)).max(max, maxLengthMessage(label, max));

/** Optional text item with a maximum length; '' means empty (convert with `blankToNull` before sending). */
export const optionalText = (label: string, max: number) => z.string().max(max, maxLengthMessage(label, max));

/** Required number item (`FormNumberField`, numeric `FormSelect` / `LovSelect`). */
export const requiredNumber = (label: string) =>
  z.number({ required_error: requiredMessage(label), invalid_type_error: requiredMessage(label) });

/** Optional number item: number or null. */
export const optionalNumber = () => z.number().nullable();

/** Required select item whose values are strings (e.g. job id, country id, reason). */
export const requiredChoice = (label: string) =>
  z.string({ required_error: requiredMessage(label), invalid_type_error: requiredMessage(label) }).min(1, requiredMessage(label));

/** Optional select item whose values are strings. */
export const optionalChoice = () => z.string().nullable();

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Required date item (`FormDateField`, ISO `YYYY-MM-DD`). */
export const requiredDate = (label: string) =>
  z.string().min(1, requiredMessage(label)).regex(ISO_DATE, `${label} must be a valid date.`);

/** Optional date item: '' or ISO `YYYY-MM-DD`. */
export const optionalDate = (label: string) =>
  z.string().refine((value) => value === '' || ISO_DATE.test(value), `${label} must be a valid date.`);

/** Request body from form values: every '' becomes null (the API stores an empty text as NULL). */
export function blankToNull<T extends Record<string, unknown>>(values: T): { [K in keyof T]: T[K] | null } {
  const result = { ...values } as { [K in keyof T]: T[K] | null };
  for (const key of Object.keys(result) as (keyof T)[]) {
    if (result[key] === '') result[key] = null;
  }
  return result;
}

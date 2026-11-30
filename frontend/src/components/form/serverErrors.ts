import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { errorMessage, isApiError } from '../../api/client';

/**
 * Shows a failed save in a react-hook-form form: the `fieldErrors` of a 400 are set on the fields
 * (names must equal the DTO property names) and the text for the form-level alert is returned
 * (`null` when every error could be attached to a field).
 *
 * `fieldNames` limits the fields that exist in the form; errors of other fields go into the returned text.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldNames?: readonly Path<T>[],
): string | null {
  if (!isApiError(error) || error.fieldErrors.length === 0) return errorMessage(error);
  const unmatched: string[] = [];
  for (const fieldError of error.fieldErrors) {
    if (!fieldNames || (fieldNames as readonly string[]).includes(fieldError.field)) {
      setError(fieldError.field as Path<T>, { type: 'server', message: fieldError.message });
    } else {
      unmatched.push(`${fieldError.field}: ${fieldError.message}`);
    }
  }
  return unmatched.length > 0 ? unmatched.join('; ') : null;
}

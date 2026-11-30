import type { FieldValues } from 'react-hook-form';
import { FormTextField, type FormTextFieldProps } from './FormTextField';

/** Date picker item; the form value is the ISO date `YYYY-MM-DD` the API expects ('' when empty). */
export function FormDateField<T extends FieldValues>(props: Omit<FormTextFieldProps<T>, 'type'>) {
  return <FormTextField {...props} type="date" slotProps={{ inputLabel: { shrink: true }, ...props.slotProps }} />;
}

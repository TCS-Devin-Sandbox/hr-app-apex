import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import TextField, { type TextFieldProps } from '@mui/material/TextField';

export type FormNumberFieldProps<T extends FieldValues> = Omit<TextFieldProps, 'name' | 'value' | 'onChange' | 'onBlur' | 'error' | 'type'> & {
  control: Control<T>;
  name: FieldPath<T>;
};

/** Number item: the form value is a `number`, or `null` when the field is empty. */
export function FormNumberField<T extends FieldValues>({ control, name, helperText, ...props }: FormNumberFieldProps<T>) {
  const { field, fieldState } = useController({ control, name });
  return (
    <TextField
      fullWidth
      size="small"
      {...props}
      type="number"
      name={field.name}
      inputRef={field.ref}
      value={field.value ?? ''}
      onChange={(event) => {
        const text = event.target.value;
        field.onChange(text === '' ? null : Number(text));
      }}
      onBlur={field.onBlur}
      error={fieldState.invalid}
      helperText={fieldState.error?.message ?? helperText}
    />
  );
}

import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import MenuItem from '@mui/material/MenuItem';
import TextField, { type TextFieldProps } from '@mui/material/TextField';

export interface SelectOption {
  value: string | number;
  label: string;
}

export type FormSelectProps<T extends FieldValues> = Omit<TextFieldProps, 'name' | 'value' | 'onChange' | 'onBlur' | 'error' | 'select' | 'children'> & {
  control: Control<T>;
  name: FieldPath<T>;
  options: readonly SelectOption[];
  /** label of the empty entry (APEX "null display value"); omit for a select without an empty entry */
  nullLabel?: string;
  loading?: boolean;
};

/**
 * Select list item. The form value is the option's `value` (number or string), or `null` for the empty entry.
 * A current value that is not among the options stays selectable, as an APEX select list shows it.
 */
export function FormSelect<T extends FieldValues>({ control, name, options, nullLabel, loading, helperText, disabled, ...props }: FormSelectProps<T>) {
  const { field, fieldState } = useController({ control, name });
  const current = field.value as string | number | null | undefined;
  const hasCurrent = current == null || current === '' || options.some((o) => o.value === current);
  return (
    <TextField
      fullWidth
      size="small"
      {...props}
      select
      disabled={disabled || loading}
      name={field.name}
      inputRef={field.ref}
      value={current == null ? '' : current}
      onChange={(event) => {
        const raw: unknown = event.target.value;
        field.onChange(raw === '' ? null : raw);
      }}
      onBlur={field.onBlur}
      error={fieldState.invalid}
      helperText={fieldState.error?.message ?? helperText}
    >
      {nullLabel !== undefined && <MenuItem value="">{nullLabel === '' ? <em>&nbsp;</em> : nullLabel}</MenuItem>}
      {!hasCurrent && <MenuItem value={current as string | number}>{String(current)}</MenuItem>}
      {options.map((option) => (
        <MenuItem key={String(option.value)} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

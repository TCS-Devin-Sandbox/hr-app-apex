import type { FieldValues } from 'react-hook-form';
import { useLov } from '../../api/lovs';
import type { LovName } from '../../api/types';
import { FormSelect, type FormSelectProps } from './FormSelect';

export type LovSelectProps<T extends FieldValues> = Omit<FormSelectProps<T>, 'options' | 'loading'> & {
  /** name of `/api/lovs/{name}` */
  lov: LovName;
};

/** Select list fed by a shared list of values of the backend (`lovs.yaml`). */
export function LovSelect<T extends FieldValues>({ lov, helperText, ...props }: LovSelectProps<T>) {
  const { data, isLoading, isError } = useLov(lov);
  return <FormSelect {...props} options={data ?? []} loading={isLoading} helperText={isError ? 'The list of values could not be loaded' : helperText} />;
}

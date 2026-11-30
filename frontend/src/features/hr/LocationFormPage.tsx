import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import TextField from '@mui/material/TextField';
import { FormDialog, FormNumberField, FormTextField, LovSelect } from '../../components/form';
import { createLocation, deleteLocation, departmentKeys, fetchLocation, locationKeys, updateLocation, type Location, type LocationRequest } from './api';
import { locationFields, locationSchema, type LocationFormValues } from './schemas';
import { useCrudForm } from './useCrudForm';

const EMPTY: LocationFormValues = { streetAddress: '', city: '', postalCode: '', countryId: null, stateProvince: '', latitude: null, longitude: null };

/**
 * APEX page 14, Location Form: modal over Locations for `/locations/:id/edit`.
 * `/locations/new` works but no page links to it (DISCOVERY U2).
 */
export default function LocationFormPage() {
  const form = useForm<LocationFormValues>({ resolver: zodResolver(locationSchema), defaultValues: EMPTY });
  const crud = useCrudForm<LocationFormValues, Location, LocationRequest>({
    form,
    entity: 'Location',
    listPath: '/locations',
    // department cards show the address of their location
    invalidate: [locationKeys.list, departmentKeys.list],
    oneKey: locationKeys.one,
    permission: 'locations.edit',
    fieldNames: locationFields,
    load: fetchLocation,
    toValues: (row) => ({
      streetAddress: row.streetAddress ?? '',
      city: row.city ?? '',
      postalCode: row.postalCode ?? '',
      countryId: row.countryId ?? null,
      stateProvince: row.stateProvince ?? '',
      latitude: row.latitude ?? null,
      longitude: row.longitude ?? null,
    }),
    create: createLocation,
    update: updateLocation,
    remove: deleteLocation,
  });
  const { control } = form;

  return (
    <FormDialog title="Location Form" onClose={crud.close} onSubmit={crud.onSubmit} actions={crud.actions}>
      {crud.alerts}
      {crud.status ?? (
        <>
          {!crud.isNew && <TextField label="Location ID" value={crud.id} size="small" fullWidth slotProps={{ input: { readOnly: true } }} />}
          <FormTextField control={control} name="streetAddress" label="Street Address" />
          <FormTextField control={control} name="city" label="City" required />
          <FormTextField control={control} name="postalCode" label="Postal Code" />
          <LovSelect control={control} name="countryId" label="Country" lov="countries" nullLabel="" />
          <FormTextField control={control} name="stateProvince" label="State Province" />
          <FormNumberField control={control} name="latitude" label="Latitude" slotProps={{ htmlInput: { step: 'any' } }} />
          <FormNumberField control={control} name="longitude" label="Longitude" slotProps={{ htmlInput: { step: 'any' } }} />
        </>
      )}
    </FormDialog>
  );
}

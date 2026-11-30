import { Suspense, lazy, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { fetchLocationFacets, fetchLocations, locationKeys } from './api';
import { ActiveFacets, EMPTY_FACETS, FacetedSearch, facetParams, type FacetDef, type FacetState } from './FacetedSearch';

const LocationsMap = lazy(() => import('./LocationsMap'));

const FACETS: FacetDef[] = [
  { name: 'departmentName', label: 'Department' },
  { name: 'city', label: 'City' },
  { name: 'stateProvince', label: 'State Province' },
  { name: 'countryId', label: 'Country' },
];

/** The map shows the whole result at once: the largest page of the API. */
const MAP_ROWS = 1000;

/**
 * APEX page 11, Locations: faceted search over a map of the locations that have a department;
 * a point opens the Location Form. No Create button (U2).
 */
export default function LocationsPage() {
  const navigate = useNavigate();
  const [facets, setFacets] = useState<FacetState>(EMPTY_FACETS);
  const params = facetParams(facets);

  const list = useQuery({
    queryKey: [...locationKeys.list, params],
    queryFn: ({ signal }) => fetchLocations({ page: 0, size: MAP_ROWS, search: facets.search, filters: facets.selected }, signal),
    placeholderData: keepPreviousData,
  });
  const facetValues = useQuery({
    queryKey: [...locationKeys.facets, params],
    queryFn: ({ signal }) => fetchLocationFacets(params, signal),
    placeholderData: keepPreviousData,
  });

  const points = list.data?.content ?? [];
  const total = list.data?.totalElements;
  const unlocated = points.filter((point) => point.latitude == null || point.longitude == null).length;

  return (
    <>
      <PageHeader title="Locations" />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="flex-start">
        <FacetedSearch facets={FACETS} values={facetValues.data} state={facets} onChange={setFacets} />
        <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
          <ActiveFacets facets={FACETS} state={facets} onChange={setFacets} total={total} />
          {list.isError && <ErrorState error={list.error} onRetry={() => void list.refetch()} />}
          {total !== undefined && total > points.length && (
            <Alert severity="info" sx={{ mb: 1 }}>{`The map shows the first ${points.length} of ${total} rows.`}</Alert>
          )}
          {unlocated > 0 && (
            <Alert severity="info" sx={{ mb: 1 }}>{`${unlocated} ${unlocated === 1 ? 'row has' : 'rows have'} no coordinates and ${unlocated === 1 ? 'is' : 'are'} not on the map.`}</Alert>
          )}
          <Paper variant="outlined" component="section" aria-label="Locations" sx={{ overflow: 'hidden' }}>
            {list.isPending ? (
              <LoadingState />
            ) : (
              <Suspense fallback={<LoadingState />}>
                <LocationsMap points={points} onSelect={(locationId) => navigate(`/locations/${locationId}/edit`)} />
              </Suspense>
            )}
          </Paper>
        </Box>
      </Stack>
      <Outlet />
    </>
  );
}

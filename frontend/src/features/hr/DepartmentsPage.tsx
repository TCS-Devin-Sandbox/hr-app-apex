import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TablePagination from '@mui/material/TablePagination';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PageHeader } from '../../components/PageHeader';
import { departmentKeys, fetchDepartmentFacets, fetchDepartments } from './api';
import { ActiveFacets, EMPTY_FACETS, FacetedSearch, facetParams, type FacetDef, type FacetState } from './FacetedSearch';

const FACETS: FacetDef[] = [
  { name: 'city', label: 'City' },
  { name: 'stateProvince', label: 'State Province' },
  { name: 'countryId', label: 'Country' },
  { name: 'regionName', label: 'Region' },
];

/** P6_ORDER_BY: the select list offers only Department Name (the STATE_PROVINCE order is not selectable, U3). */
const ORDER_BY = [{ value: 'departmentName', label: 'Department Name' }];

/**
 * APEX page 6, Departments: faceted search over department cards; a card opens the Department Form.
 * No Create button (U2). Search, facets, order and paging are query parameters of `/api/departments`.
 */
export default function DepartmentsPage() {
  const [facets, setFacets] = useState<FacetState>(EMPTY_FACETS);
  const [orderBy, setOrderBy] = useState(ORDER_BY[0].value);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const params = facetParams(facets);

  const changeFacets = (next: FacetState) => {
    setFacets(next);
    setPage(0);
  };

  const list = useQuery({
    queryKey: [...departmentKeys.list, { params, orderBy, page, size }],
    queryFn: ({ signal }) => fetchDepartments({ page, size, sort: [{ field: orderBy, direction: 'asc' }], search: facets.search, filters: facets.selected }, signal),
    placeholderData: keepPreviousData,
  });
  const facetValues = useQuery({
    // below the list key: a write that invalidates the list reloads the counts too
    queryKey: [...departmentKeys.facets, params],
    queryFn: ({ signal }) => fetchDepartmentFacets(params, signal),
    placeholderData: keepPreviousData,
  });

  const rows = list.data?.content ?? [];

  return (
    <>
      <PageHeader title="Departments" />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="flex-start">
        <FacetedSearch facets={FACETS} values={facetValues.data} state={facets} onChange={changeFacets} />
        <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
          <ActiveFacets facets={FACETS} state={facets} onChange={changeFacets} total={list.data?.totalElements} />
          <TextField select size="small" label="Order By" value={orderBy} onChange={(event) => setOrderBy(event.target.value)} sx={{ width: 220, mb: 2 }}>
            {ORDER_BY.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
          {list.isPending ? (
            <LoadingState />
          ) : list.isError ? (
            <ErrorState error={list.error} onRetry={() => void list.refetch()} />
          ) : rows.length === 0 ? (
            <Typography color="text.secondary">No data found.</Typography>
          ) : (
            <Stack component="ul" aria-label="Departments" spacing={1} sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {rows.map((row) => (
                <Card key={row.departmentId} component="li" variant="outlined">
                  <CardActionArea component={Link} to={`/departments/${row.departmentId}/edit`} aria-label={row.title ?? undefined} sx={{ p: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <ApartmentOutlined color="action" />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {row.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {row.subtitle}
                        </Typography>
                        <Typography variant="body2">{row.body}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {row.secondaryBody}
                        </Typography>
                      </Box>
                    </Stack>
                  </CardActionArea>
                </Card>
              ))}
            </Stack>
          )}
          <TablePagination
            component="div"
            count={list.data?.totalElements ?? 0}
            page={list.data && list.data.totalElements > 0 ? Math.min(page, Math.max(0, list.data.totalPages - 1)) : 0}
            rowsPerPage={size}
            rowsPerPageOptions={[10, 20, 50, 100]}
            onPageChange={(_event, next) => setPage(next)}
            onRowsPerPageChange={(event) => {
              setSize(Number(event.target.value));
              setPage(0);
            }}
          />
        </Box>
      </Stack>
      <Outlet />
    </>
  );
}

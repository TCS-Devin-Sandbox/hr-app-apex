import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import TextField from '@mui/material/TextField';
import { useLov } from '../../api/lovs';
import { ErrorState } from '../ErrorState';
import { useNotify } from '../Notifications';
import { downloadCsv, toCsv } from './csv';
import type { DataTableColumn, DataTableFilter, DataTableProps } from './types';
import { useTableQuery } from './useTableQuery';

/** Rows fetched for the CSV download: the largest page the API allows. */
const CSV_MAX_ROWS = 1000;

function cellValue<T>(row: T, column: DataTableColumn<T>): unknown {
  return (row as Record<string, unknown>)[column.field];
}

function renderCell<T>(row: T, column: DataTableColumn<T>): ReactNode {
  if (column.render) return column.render(row);
  const value = cellValue(row, column);
  return value == null ? '' : String(value);
}

interface FilterFieldProps {
  filter: DataTableFilter;
  value: string;
  onChange: (value: string) => void;
}

function FilterField({ filter, value, onChange }: FilterFieldProps) {
  const lov = useLov(filter.lov ?? 'jobs', filter.type === 'select' && filter.lov !== undefined);
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const common = { size: 'small' as const, label: filter.label, sx: { width: filter.width ?? 180 } };

  if (filter.type === 'select') {
    const options = filter.options ?? lov.data ?? [];
    return (
      <TextField {...common} select value={value} onChange={(event) => onChange(event.target.value)}>
        <MenuItem value="">
          <em>All</em>
        </MenuItem>
        {options.map((option) => (
          <MenuItem key={String(option.value)} value={String(option.value)}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    );
  }
  if (filter.type === 'date') {
    return <TextField {...common} type="date" value={value} onChange={(event) => onChange(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} />;
  }
  // text and number filters are applied with Enter or when the field loses the focus
  return (
    <TextField
      {...common}
      type={filter.type === 'number' ? 'number' : 'text'}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => draft !== value && onChange(draft)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onChange(draft);
      }}
    />
  );
}

/**
 * Server-side data table (the APEX Interactive Report / Grid): search, filters, column sort and
 * pagination are sent to the backend as `?page=&size=&sort=&search=&<filter>=`; nothing is
 * filtered or sorted in the browser.
 */
export function DataTable<T>(props: DataTableProps<T>) {
  const {
    queryKey,
    fetchPage,
    columns,
    getRowId,
    label,
    defaultSort,
    defaultPageSize = 20,
    pageSizeOptions = [10, 20, 50, 100],
    searchable = true,
    searchPlaceholder = 'Search',
    filterDefs,
    filters,
    syncUrl,
    urlPrefix,
    toolbar,
    onRowClick,
    emptyMessage = 'No data found.',
    csvFileName,
  } = props;

  const notify = useNotify();
  const filterNames = filterDefs?.map((f) => f.name);
  const table = useTableQuery({ defaultSort, defaultPageSize, filterNames, filters, syncUrl, urlPrefix });
  const [searchDraft, setSearchDraft] = useState(table.search);
  useEffect(() => setSearchDraft(table.search), [table.search]);

  const { data, error, isError, isPending, isFetching, refetch } = useQuery({
    queryKey: [...queryKey, table.query],
    queryFn: ({ signal }) => fetchPage(table.query, signal),
    placeholderData: keepPreviousData,
  });

  const rows = data?.content ?? [];
  const activeSort = table.sort[0] ?? defaultSort?.[0];
  const sizeOptions = pageSizeOptions.includes(table.size) ? pageSizeOptions : [...pageSizeOptions, table.size].sort((a, b) => a - b);

  const onSearchKey = (event: KeyboardEvent) => {
    if (event.key === 'Enter') table.setSearch(searchDraft);
  };

  const download = async () => {
    try {
      const all = await fetchPage({ ...table.query, page: 0, size: CSV_MAX_ROWS });
      const csv = toCsv(
        columns.map((c) => c.header),
        all.content.map((row) => columns.map((c) => (c.csvValue ? c.csvValue(row) : cellValue(row, c)))),
      );
      downloadCsv(csvFileName ?? 'download', csv);
    } catch (downloadError) {
      notify.error(downloadError);
    }
  };

  const hasToolbar = searchable || (filterDefs?.length ?? 0) > 0 || toolbar || csvFileName;

  return (
    <Paper variant="outlined">
      {hasToolbar && (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center" sx={{ p: 1.5 }}>
          {searchable && (
            <>
              <TextField
                size="small"
                type="search"
                placeholder={searchPlaceholder}
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                onKeyDown={onSearchKey}
                slotProps={{ htmlInput: { 'aria-label': 'Search' } }}
                sx={{ width: 240 }}
              />
              <Button variant="outlined" onClick={() => table.setSearch(searchDraft)}>
                Go
              </Button>
            </>
          )}
          {filterDefs?.map((filter) => (
            <FilterField key={filter.name} filter={filter} value={table.filterValues[filter.name] ?? ''} onChange={(value) => table.setFilter(filter.name, value)} />
          ))}
          {(table.search !== '' || Object.keys(table.filterValues).length > 0 || table.sort.length > 0) && (
            <Button onClick={table.reset}>Reset</Button>
          )}
          <Box sx={{ flex: 1 }} />
          {csvFileName && (
            <Button variant="outlined" onClick={download}>
              Download
            </Button>
          )}
          {toolbar}
        </Stack>
      )}
      <Box sx={{ height: 4 }}>{isFetching && <LinearProgress aria-label="Loading" />}</Box>
      {isError && (
        <Box sx={{ p: 1.5 }}>
          <ErrorState error={error} onRetry={() => void refetch()} />
        </Box>
      )}
      <TableContainer>
        <Table size="small" aria-label={label}>
          <TableHead>
            <TableRow>
              {columns.map((column) => {
                const sortField = column.sortField ?? column.field;
                const active = activeSort?.field === sortField;
                return (
                  <TableCell
                    key={column.field}
                    align={column.align}
                    sx={{ width: column.width, fontWeight: 600, whiteSpace: 'nowrap' }}
                    sortDirection={active ? activeSort.direction : false}
                  >
                    {column.sortable ? (
                      <TableSortLabel active={active} direction={active ? activeSort.direction : 'asc'} onClick={() => table.toggleSort(sortField)}>
                        {column.header}
                      </TableSortLabel>
                    ) : (
                      column.header
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={getRowId(row)}
                hover
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                sx={onRowClick ? { cursor: 'pointer' } : undefined}
              >
                {columns.map((column) => (
                  <TableCell key={column.field} align={column.align}>
                    {renderCell(row, column)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {!isPending && !isError && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={data?.totalElements ?? 0}
        page={data && data.totalElements > 0 ? Math.min(table.page, Math.max(0, data.totalPages - 1)) : 0}
        rowsPerPage={table.size}
        rowsPerPageOptions={sizeOptions}
        onPageChange={(_event, page) => table.setPage(page)}
        onRowsPerPageChange={(event) => table.setSize(Number(event.target.value))}
      />
    </Paper>
  );
}

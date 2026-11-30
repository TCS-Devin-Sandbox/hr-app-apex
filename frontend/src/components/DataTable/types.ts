import type { ReactNode } from 'react';
import type { ListQuery, LovName, Page, QueryParams, SortItem } from '../../api/types';
import type { SelectOption } from '../form/FormSelect';

export interface DataTableColumn<T> {
  /** DTO property shown in the column; also the key of the column */
  field: string;
  header: string;
  /** true: the header sorts by `sortField ?? field` (must be a sort property of the endpoint) */
  sortable?: boolean;
  sortField?: string;
  align?: 'left' | 'right' | 'center';
  width?: number | string;
  /** cell content; default: the value of `field` as text */
  render?: (row: T) => ReactNode;
  /** value for the CSV download; default: the raw value of `field` */
  csvValue?: (row: T) => string | number | null | undefined;
}

/** A filter shown above the table; its value is sent as the query parameter `name`. */
export interface DataTableFilter {
  /** query parameter of the endpoint, e.g. `departmentId`, `hireDateFrom` */
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select';
  /** select: static options ... */
  options?: readonly SelectOption[];
  /** ... or a list of values of the backend */
  lov?: LovName;
  width?: number;
}

export interface DataTableProps<T> {
  /** react-query key of the list, e.g. `['employees']`; invalidate it after a write to reload the table */
  queryKey: readonly unknown[];
  /** loads one page, normally `(query, signal) => api.getPage<Dto>('/employees', query, { signal })` */
  fetchPage: (query: ListQuery, signal?: AbortSignal) => Promise<Page<T>>;
  columns: readonly DataTableColumn<T>[];
  getRowId: (row: T) => string | number;
  /** accessible name of the table */
  label: string;
  /** sort sent while the user has not chosen one; omit to use the endpoint's default */
  defaultSort?: SortItem[];
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  /** show the search box (query parameter `search`); default true */
  searchable?: boolean;
  searchPlaceholder?: string;
  filterDefs?: readonly DataTableFilter[];
  /** fixed extra query parameters controlled by the page (facets, parent id, ...) */
  filters?: QueryParams;
  /** keep page / size / sort / search / filters in the URL query string; default false */
  syncUrl?: boolean;
  /** prefix of the URL parameters when a page has more than one URL-synced table */
  urlPrefix?: string;
  /** extra buttons at the right of the toolbar (Create ...) */
  toolbar?: ReactNode;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  /** file name of the CSV download (DISCOVERY U1); omit to hide the Download button */
  csvFileName?: string;
}

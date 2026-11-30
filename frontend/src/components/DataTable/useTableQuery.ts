import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ListQuery, QueryParams, SortItem } from '../../api/types';

export interface TableQueryOptions {
  defaultSort?: SortItem[];
  defaultPageSize?: number;
  /** names of the user-editable filters (query parameters) */
  filterNames?: readonly string[];
  /** fixed extra query parameters */
  filters?: QueryParams;
  syncUrl?: boolean;
  urlPrefix?: string;
}

export interface TableQuery {
  page: number;
  size: number;
  /** sort chosen by the user (empty: default) */
  sort: SortItem[];
  search: string;
  filterValues: Record<string, string>;
  /** what is sent to the backend */
  query: ListQuery;
  setPage(page: number): void;
  setSize(size: number): void;
  /** header click: none -> asc -> desc -> none */
  toggleSort(field: string): void;
  setSearch(search: string): void;
  setFilter(name: string, value: string): void;
  reset(): void;
}

type Raw = Record<string, string>;

function parseSort(text: string | undefined): SortItem[] {
  if (!text) return [];
  const [field, direction] = text.split(',');
  return field ? [{ field, direction: direction === 'desc' ? 'desc' : 'asc' }] : [];
}

/**
 * State of a server-side table: page, size, sort, search and filters, kept in component state or
 * (syncUrl) in the URL query string. Any change except the page itself goes back to the first page.
 */
export function useTableQuery(options: TableQueryOptions = {}): TableQuery {
  const { defaultSort, defaultPageSize = 20, filterNames, filters, syncUrl = false, urlPrefix = '' } = options;
  const [local, setLocal] = useState<Raw>({});
  const [searchParams, setSearchParams] = useSearchParams();

  const keys = useMemo(() => ['page', 'size', 'sort', 'search', ...(filterNames ?? [])], [filterNames]);

  const raw = useMemo<Raw>(() => {
    if (!syncUrl) return local;
    const values: Raw = {};
    for (const key of keys) {
      const value = searchParams.get(urlPrefix + key);
      if (value !== null && value !== '') values[key] = value;
    }
    return values;
  }, [syncUrl, local, searchParams, keys, urlPrefix]);

  const update = useCallback(
    (changes: Record<string, string | undefined>, replaceAll = false) => {
      const apply = (current: Raw): Raw => {
        const next: Raw = replaceAll ? {} : { ...current };
        for (const [key, value] of Object.entries(changes)) {
          if (value === undefined || value === '') delete next[key];
          else next[key] = value;
        }
        return next;
      };
      if (!syncUrl) {
        setLocal(apply);
        return;
      }
      setSearchParams(
        (previous) => {
          const current: Raw = {};
          for (const key of keys) {
            const value = previous.get(urlPrefix + key);
            if (value !== null) current[key] = value;
          }
          const next = apply(current);
          const params = new URLSearchParams(previous);
          for (const key of keys) params.delete(urlPrefix + key);
          for (const [key, value] of Object.entries(next)) params.set(urlPrefix + key, value);
          return params;
        },
        { replace: true },
      );
    },
    [syncUrl, setSearchParams, keys, urlPrefix],
  );

  const page = Math.max(0, Number.parseInt(raw.page ?? '0', 10) || 0);
  const size = Math.max(1, Number.parseInt(raw.size ?? '', 10) || defaultPageSize);
  const sort = useMemo(() => parseSort(raw.sort), [raw.sort]);
  const search = raw.search ?? '';

  const filterValues = useMemo(() => {
    const values: Record<string, string> = {};
    for (const name of filterNames ?? []) {
      if (raw[name] !== undefined) values[name] = raw[name];
    }
    return values;
  }, [filterNames, raw]);

  const query = useMemo<ListQuery>(() => {
    const effectiveSort = sort.length > 0 ? sort : defaultSort;
    return {
      page,
      size,
      sort: effectiveSort && effectiveSort.length > 0 ? effectiveSort : undefined,
      search: search || undefined,
      filters: { ...filters, ...filterValues },
    };
  }, [page, size, sort, defaultSort, search, filters, filterValues]);

  return {
    page,
    size,
    sort,
    search,
    filterValues,
    query,
    setPage: (value) => update({ page: value > 0 ? String(value) : undefined }),
    setSize: (value) => update({ size: value === defaultPageSize ? undefined : String(value), page: undefined }),
    toggleSort: (field) => {
      const current = sort[0];
      let next: string | undefined;
      if (!current || current.field !== field) next = `${field},asc`;
      else if (current.direction === 'asc') next = `${field},desc`;
      update({ sort: next, page: undefined });
    },
    setSearch: (value) => update({ search: value.trim(), page: undefined }),
    setFilter: (name, value) => update({ [name]: value, page: undefined }),
    reset: () => update({}, true),
  };
}

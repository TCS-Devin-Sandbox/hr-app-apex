import { computed } from '@angular/core';
import { ApiService, Choice, Query, ReadEndpoint } from '../core/services/api.service';
import { read } from './read';

type FacetValue = { value: string; count: number };
export function facets(api: ApiService, endpoint: ReadEndpoint, query: () => Query) {
  const resource = read<Record<string, FacetValue[]>>(api, endpoint, () => ({ query: query() }));
  return computed<Record<string, Choice[]>>(() =>
    Object.fromEntries(Object.entries(resource.value() ?? {}).map(([key, values]) => [
      key, values.map(({ value, count }) => ({ value, label: `${value} (${count})` })),
    ])));
}

import { computed } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiService, Query, ReadEndpoint } from '../core/services/api.service';

export type ReadOptions = { path?: Record<string, string | number>; query?: Query };

export function read<T>(api: ApiService, endpoint: ReadEndpoint, params: () => ReadOptions | undefined = () => ({})) {
  const resource = rxResource<T, ReadOptions | undefined>({
    params,
    stream: ({ params }) => api.call<T>(endpoint, params),
  });
  return { value: computed(() => resource.hasValue() ? resource.value() : undefined),
    error: resource.error, isLoading: resource.isLoading, reload: () => resource.reload() };
}

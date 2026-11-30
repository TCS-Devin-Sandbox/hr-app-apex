import { useQuery } from '@tanstack/react-query';
import { api } from './client';
import type { LovItem, LovName } from './types';

export const lovQueryKey = (name: LovName) => ['lov', name] as const;

export function fetchLov(name: LovName, signal?: AbortSignal): Promise<LovItem[]> {
  return api.get<LovItem[]>(`/lovs/${name}`, { signal });
}

/** A list of values of `/api/lovs/{name}`, cached for five minutes. */
export function useLov(name: LovName, enabled = true) {
  return useQuery({
    queryKey: lovQueryKey(name),
    queryFn: ({ signal }) => fetchLov(name, signal),
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}

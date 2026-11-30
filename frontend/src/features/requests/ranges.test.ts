import { describe, expect, it } from 'vitest';
import { DUE_RANGES, INITIATED_RANGES, dueFilters, initiatedFilters } from './ranges';

const now = new Date(2024, 2, 10, 12, 0, 0);

describe('range facets', () => {
  it('maps the Due ranges to dueFrom / dueTo', () => {
    expect(dueFilters(undefined, now)).toEqual({});
    expect(dueFilters(DUE_RANGES[0], now)).toEqual({ dueFrom: undefined, dueTo: '2024-03-10T12:00:00' });
    expect(dueFilters(DUE_RANGES[2], now)).toEqual({ dueFrom: '2024-03-10T13:00:00', dueTo: '2024-03-11T12:00:00' });
    expect(dueFilters(DUE_RANGES[5], now)).toEqual({ dueFrom: '2024-04-09T12:00:00', dueTo: undefined });
  });

  it('maps the Initiated ranges (hours ago) to createdFrom / createdTo', () => {
    expect(initiatedFilters(INITIATED_RANGES[0], now)).toEqual({ createdFrom: '2024-03-10T11:00:00', createdTo: undefined });
    expect(initiatedFilters(INITIATED_RANGES[1], now)).toEqual({ createdFrom: '2024-03-09T12:00:00', createdTo: '2024-03-10T11:00:00' });
    expect(initiatedFilters(INITIATED_RANGES[4], now)).toEqual({ createdFrom: undefined, createdTo: '2024-02-09T12:00:00' });
  });
});

import type { Role } from '../api/types';

/** Roles are ordered: ADMIN includes MANAGER includes EMPLOYEE (DISCOVERY 12.3). */
const RANK: Record<Role, number> = { EMPLOYEE: 1, MANAGER: 2, ADMIN: 3 };

export function roleIncludes(actual: Role | null | undefined, required: Role): boolean {
  return actual != null && RANK[actual] >= RANK[required];
}

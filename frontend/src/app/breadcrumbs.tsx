import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useMatches } from 'react-router-dom';
import MuiBreadcrumbs from '@mui/material/Breadcrumbs';
import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';

/** One entry of breadcrumbs.yaml. `label: null` = set by the page with `useBreadcrumbLabel`. */
export interface Crumb {
  label: string | null;
  path?: string;
}

// Entries of the breadcrumb "Breadcrumb" (breadcrumbs.yaml); no entry has Home as parent.
const HOME: Crumb = { label: 'Home', path: '/' };
const EMPLOYEES: Crumb = { label: 'Employees', path: '/employees' };
const DEPARTMENTS: Crumb = { label: 'Departments', path: '/departments' };
const JOBS: Crumb = { label: 'Job Titles', path: '/jobs' };
const REQUESTS: Crumb = { label: 'Requests', path: '/requests' };

/** Trail per page; used as `handle: { crumbs }` of the routes. Overlay routes inherit the trail of their list page. */
export const crumbs = {
  home: [HOME],
  employees: [EMPLOYEES],
  hierarchy: [EMPLOYEES, { label: 'Hierarchy', path: '/employees/hierarchy' }],
  quickEdit: [EMPLOYEES, { label: 'Quick Edit', path: '/employees/quick-edit' }],
  /** page 5: `&P5_FIRST_NAME. &P5_LAST_NAME.`, no parent entry */
  employeeDetails: [{ label: null }],
  departments: [DEPARTMENTS],
  locations: [DEPARTMENTS, { label: 'Locations', path: '/locations' }],
  jobs: [JOBS],
  charts: [JOBS, { label: 'Charts', path: '/jobs/charts' }],
  requests: [REQUESTS],
  calendar: [REQUESTS, { label: 'Calendar', path: '/requests/calendar' }],
  tasks: [REQUESTS, { label: 'Tasks', path: '/tasks' }],
  workflows: [REQUESTS, { label: 'Workflows', path: '/workflows' }],
} satisfies Record<string, Crumb[]>;

interface LabelContextValue {
  label: string | null;
  setLabel: (label: string | null) => void;
}

const LabelContext = createContext<LabelContextValue | null>(null);

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [label, setLabel] = useState<string | null>(null);
  const value = useMemo(() => ({ label, setLabel }), [label]);
  return <LabelContext.Provider value={value}>{children}</LabelContext.Provider>;
}

/** Sets the text of the dynamic breadcrumb entry of the current page (Employee Details: "First Last"). */
export function useBreadcrumbLabel(label: string | null | undefined): void {
  const context = useContext(LabelContext);
  const setLabel = context?.setLabel;
  useEffect(() => {
    if (!setLabel) return;
    setLabel(label ?? null);
    return () => setLabel(null);
  }, [setLabel, label]);
}

/** Breadcrumb of the current route (deepest route with `handle.crumbs`). */
export function Breadcrumbs() {
  const matches = useMatches();
  const dynamicLabel = useContext(LabelContext)?.label ?? null;
  const trail = [...matches].reverse().find((match) => (match.handle as { crumbs?: Crumb[] } | undefined)?.crumbs)?.handle as { crumbs: Crumb[] } | undefined;
  if (!trail) return null;
  const entries = trail.crumbs.map((crumb) => ({ ...crumb, label: crumb.label ?? dynamicLabel ?? '' }));
  return (
    <MuiBreadcrumbs aria-label="Breadcrumb" sx={{ mb: 2 }}>
      {entries.map((entry, index) =>
        index < entries.length - 1 && entry.path ? (
          <MuiLink key={index} component={Link} to={entry.path} underline="hover" color="inherit">
            {entry.label}
          </MuiLink>
        ) : (
          <Typography key={index} color="text.primary" aria-current="page">
            {entry.label}
          </Typography>
        ),
      )}
    </MuiBreadcrumbs>
  );
}

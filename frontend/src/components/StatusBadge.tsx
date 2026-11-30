import Chip, { type ChipProps } from '@mui/material/Chip';

type Color = NonNullable<ChipProps['color']>;

// Request status (DISCOVERY 12.2), task state / outcome and workflow / activity state (12.1).
const COLORS: Record<string, Color> = {
  // requests.status
  Draft: 'default',
  Submitted: 'info',
  'Under Review': 'warning',
  Approved: 'success',
  Rejected: 'error',
  // tasks.state
  UNASSIGNED: 'warning',
  ASSIGNED: 'info',
  COMPLETED: 'success',
  CANCELLED: 'default',
  // tasks.outcome
  APPROVED: 'success',
  REJECTED: 'error',
  // workflow_instances.state, workflow_activities.state
  ACTIVE: 'info',
  SUSPENDED: 'warning',
  TERMINATED: 'default',
  FAULTED: 'error',
  WAITING: 'warning',
};

/** "UNDER_REVIEW" -> "Under Review"; mixed-case values are shown as stored. */
export function statusLabel(status: string): string {
  if (status !== status.toUpperCase()) return status;
  return status
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

interface StatusBadgeProps {
  status: string | null | undefined;
  size?: ChipProps['size'];
}

/** Colored badge for a request status, task state / outcome or workflow / activity state. */
export function StatusBadge({ status, size = 'small' }: StatusBadgeProps) {
  if (status == null || status === '') return null;
  return <Chip size={size} color={COLORS[status] ?? 'default'} label={statusLabel(status)} data-status={status} />;
}

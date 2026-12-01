import { Endpoint, Row } from '../../core/services/api.service';
import { Field } from '../../shared/models';

// APEX: f101 P7 task operation buttons, with process success/error messages,
// export/f101/readable/application/pages/p00007.yaml:2739,3480,4047,4090,4113,4139,4165,4191,4218,4245,4272,4299,4326,4353,4380,4433.
// ASSUMPTION: A12 (the task DTO supplies participant-scoped allowedOperations).
export type Action = { key: string; endpoint: Endpoint; label: string; fields?: readonly Field[]; validationMessage?: string };

export const taskActions: readonly Action[] = [
  { key: 'CLAIM', endpoint: 'claim', label: 'Claim Task' },
  { key: 'APPROVE', endpoint: 'approve', label: 'Approve' },
  { key: 'REJECT', endpoint: 'reject', label: 'Reject' },
  { key: 'RELEASE', endpoint: 'release', label: 'Release' },
  { key: 'DELEGATE', endpoint: 'delegate', label: 'Delegate', fields: [{ key: 'newOwner', label: 'New Owner', kind: 'select' }] },
  { key: 'SET_PRIORITY', endpoint: 'priority', label: 'Change Priority', fields: [{ key: 'priority', label: 'New Priority', kind: 'select', numberValue: true, lov: 'task-priorities' }] },
  // APEX: f101 P7 P7_NEW_DUE_DATE, export/f101/readable/application/pages/p00007.yaml:2110–2159.
  { key: 'SET_DUE_DATE', endpoint: 'dueDate', label: 'Change Due Date', fields: [{ key: 'dueOn', label: 'New Due Date', kind: 'datetime', format: 'YYYY-MM-DD HH24:MI' }] },
  { key: 'REQUEST_INFORMATION', endpoint: 'requestInformation', label: 'Request Information', fields: [{ key: 'text', label: 'Message', kind: 'textarea', max: 4000 }] },
  { key: 'SUBMIT_INFORMATION', endpoint: 'submitInformation', label: 'Submit Information', fields: [{ key: 'text', label: 'Message', kind: 'textarea', max: 4000 }] },
  { key: 'INVITE_PARTICIPANT', endpoint: 'inviteParticipant', label: 'Invite Participant', fields: [{ key: 'newPotentialOwner', label: 'New Potential Owner', kind: 'text', max: 100 }], validationMessage: 'Please provide a new potential owner' },
  // ASSUMPTION: A37 (the API does not expose the removable-participant LOV).
  { key: 'REMOVE_PARTICIPANT', endpoint: 'removeParticipant', label: 'Remove Participant', fields: [{ key: 'potentialOwner', label: 'Potential Owner', kind: 'text' }] },
  { key: 'UPDATE_PARAMETER', endpoint: 'updateParameter', label: 'Edit', fields: [{ key: 'parameter', label: 'Parameter', kind: 'select' }, { key: 'newValue', label: 'New Value', kind: 'text', max: 100 }], validationMessage: 'Please provide a new parameter value' },
  { key: 'CANCEL', endpoint: 'cancelTask', label: 'Cancel Task' },
];

export function allowed(actions: readonly Action[], row?: Row) {
  const operations = row?.['allowedOperations'];
  return Array.isArray(operations) ? actions.filter(action => operations.includes(action.key)) : [];
}

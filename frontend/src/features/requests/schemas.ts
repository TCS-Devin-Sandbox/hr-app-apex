import { z } from 'zod';
import { requiredChoice, requiredDate, requiredNumber, requiredText } from '../../components/form';

/**
 * Page 16: the only validations are "value required" on Employee, Reason, Start Date and End Date.
 * There is deliberately no "end date >= start date" rule (DISCOVERY p16, quirk W3).
 */
export const requestSchema = z.object({
  employeeId: requiredNumber('Employee'),
  reason: requiredChoice('Reason'),
  startDate: requiredDate('Start Date'),
  endDate: requiredDate('End Date'),
});
export type RequestFormValues = z.input<typeof requestSchema>;
export const requestFieldNames = ['employeeId', 'reason', 'startDate', 'endDate'] as const;

/** Page 7, P7_COMMENT_TEXT: textarea, max 2000; an empty comment is not sent (client condition "item is not null"). */
export const commentSchema = z.object({ text: requiredText('Comment', 2000) });
export type CommentFormValues = z.input<typeof commentSchema>;

/** Page 7, popup Delegate: P7_NEW_OWNER (select list without null value). */
export const delegateSchema = z.object({ newOwner: requiredChoice('New Owner') });
export type DelegateFormValues = z.input<typeof delegateSchema>;

/** Page 7, popup Priority: P7_NEW_PRIORITY 1..5. */
export const prioritySchema = z.object({ priority: requiredNumber('New Priority') });
export type PriorityFormValues = z.input<typeof prioritySchema>;

/** Page 7, popup Due: P7_NEW_DUE_DATE `YYYY-MM-DD HH24:MI` with a clear button ('' clears the due date). */
export const dueDateSchema = z.object({
  dueOn: z.string().refine((value) => value === '' || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value), 'New Due Date must be a valid date.'),
});
export type DueDateFormValues = z.input<typeof dueDateSchema>;

/** Page 19, popup Edit Variable: P19_NEW_VALUE, textarea max 4000, value not required. */
export const variableSchema = z.object({ value: z.string().max(4000, 'New Value must be at most 4000 characters.') });
export type VariableFormValues = z.input<typeof variableSchema>;

import { api, type ListQuery, type Schemas } from '../../api';

export type RequestRow = Schemas['RequestDto'];
export type RequestInput = Schemas['RequestInput'];
export type Task = Schemas['TaskDto'];
export type TaskDetail = Schemas['TaskDetailDto'];
export type TaskActionResult = Schemas['TaskActionResult'];
export type TaskComment = Schemas['CommentDto'];
export type TaskHistory = Schemas['HistoryDto'];
export type TaskDelegate = Schemas['DelegateDto'];
export type TaskOperation = NonNullable<Task['allowedOperations']>[number];
export type Workflow = Schemas['WorkflowDto'];
export type WorkflowDetail = Schemas['WorkflowDetailDto'];
export type WorkflowActivity = Schemas['ActivityDto'];
export type WorkflowAudit = Schemas['AuditDto'];
export type WorkflowVariable = Schemas['VariableDto'];
export type WorkflowActionResult = Schemas['WorkflowActionResult'];
export type WorkflowOperation = NonNullable<Workflow['allowedOperations']>[number];

// ---- requests (pages 15, 16) ----

export const requestKeys = {
  list: ['requests'] as const,
  one: (id: number) => ['requests', 'one', id] as const,
};

export const fetchRequests = (query: ListQuery, signal?: AbortSignal) => api.getPage<RequestRow>('/requests', query, { signal });
export const fetchRequest = (id: number, signal?: AbortSignal) => api.get<RequestRow>(`/requests/${id}`, { signal });
/** submit=false: "Save Only" (stays Draft); submit=true: "Submit Request" (starts the workflow). */
export const createRequest = (body: RequestInput, submit: boolean) => api.post<RequestRow>('/requests', body, { params: { submit } });
export const updateRequest = (id: number, body: RequestInput, submit: boolean) =>
  api.put<RequestRow>(`/requests/${id}`, body, { params: { submit } });
export const deleteRequest = (id: number, rowVersion: string | null | undefined) =>
  api.delete(`/requests/${id}`, { params: { rowVersion } });

// ---- tasks (pages 21, 7) ----

export const taskKeys = {
  list: ['tasks'] as const,
  one: (id: number) => ['tasks', 'one', id] as const,
  comments: (id: number) => ['tasks', 'one', id, 'comments'] as const,
  history: (id: number) => ['tasks', 'one', id, 'history'] as const,
  delegates: (id: number) => ['tasks', 'one', id, 'delegates'] as const,
};

export type TaskAction = 'claim' | 'release' | 'approve' | 'reject' | 'cancel';

export const fetchTasks = (query: ListQuery, signal?: AbortSignal) => api.getPage<Task>('/tasks', query, { signal });
export const fetchTask = (id: number, signal?: AbortSignal) => api.get<TaskDetail>(`/tasks/${id}`, { signal });
export const fetchTaskComments = (id: number, signal?: AbortSignal) => api.get<TaskComment[]>(`/tasks/${id}/comments`, { signal });
export const fetchTaskHistory = (id: number, signal?: AbortSignal) => api.get<TaskHistory[]>(`/tasks/${id}/history`, { signal });
export const fetchTaskDelegates = (id: number, signal?: AbortSignal) => api.get<TaskDelegate[]>(`/tasks/${id}/delegates`, { signal });
export const runTaskAction = (id: number, action: TaskAction) => api.post<TaskActionResult>(`/tasks/${id}/${action}`);
export const delegateTask = (id: number, newOwner: string) => api.post<TaskActionResult>(`/tasks/${id}/delegate`, { newOwner });
export const setTaskPriority = (id: number, priority: number) => api.post<TaskActionResult>(`/tasks/${id}/priority`, { priority });
export const setTaskDueDate = (id: number, dueOn: string | null) => api.post<TaskActionResult>(`/tasks/${id}/due-date`, { dueOn });
export const addTaskComment = (id: number, text: string) => api.post<TaskComment>(`/tasks/${id}/comments`, { text });

// ---- workflows (pages 18, 19) ----

export const workflowKeys = {
  list: ['workflows'] as const,
  one: (id: number) => ['workflows', 'one', id] as const,
  audit: (id: number, activityId: number) => ['workflows', 'one', id, 'audit', activityId] as const,
};

export type WorkflowAction = 'suspend' | 'resume' | 'terminate' | 'retry';

export const fetchWorkflows = (query: ListQuery, signal?: AbortSignal) => api.getPage<Workflow>('/workflows', query, { signal });
export const fetchWorkflow = (id: number, signal?: AbortSignal) => api.get<WorkflowDetail>(`/workflows/${id}`, { signal });
export const fetchActivityAudit = (id: number, activityId: number, signal?: AbortSignal) =>
  api.get<WorkflowAudit[]>(`/workflows/${id}/activities/${activityId}/audit`, { signal });
export const runWorkflowAction = (id: number, action: WorkflowAction) => api.post<WorkflowActionResult>(`/workflows/${id}/${action}`);
export const updateWorkflowVariable = (id: number, staticId: string, value: string) =>
  api.put<WorkflowVariable>(`/workflows/${id}/variables/${encodeURIComponent(staticId)}`, { value });

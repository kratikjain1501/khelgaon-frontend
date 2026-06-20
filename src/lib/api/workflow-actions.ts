import { apiFetch } from '@/lib/api/client';

export interface WorkflowAction {
  id: number;
  name: string;
  code: string | null;
  isSystem: number;
}

export interface CreateWorkflowActionRequest {
  name: string;
}

export interface UpdateWorkflowActionRequest {
  name?: string;
}

export function getWorkflowActions() {
  return apiFetch<WorkflowAction[]>('/workflow-actions');
}

export function getWorkflowAction(id: number) {
  return apiFetch<WorkflowAction>(`/workflow-actions/${id}`);
}

export function createWorkflowAction(payload: CreateWorkflowActionRequest) {
  return apiFetch<WorkflowAction>('/workflow-actions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateWorkflowAction(
  id: number,
  payload: UpdateWorkflowActionRequest,
) {
  return apiFetch<WorkflowAction>(`/workflow-actions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteWorkflowAction(id: number) {
  return apiFetch<WorkflowAction>(`/workflow-actions/${id}`, {
    method: 'DELETE',
  });
}

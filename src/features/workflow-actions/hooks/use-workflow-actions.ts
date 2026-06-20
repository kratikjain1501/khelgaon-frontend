import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createWorkflowAction,
  deleteWorkflowAction,
  getWorkflowAction,
  getWorkflowActions,
  updateWorkflowAction,
  type CreateWorkflowActionRequest,
  type UpdateWorkflowActionRequest,
} from '@/lib/api/workflow-actions';
import { withMutationToast } from '@/lib/mutation-toast';

export const workflowActionsQueryKey = ['workflow-actions'] as const;

export function workflowActionQueryKey(id: number) {
  return ['workflow-actions', id] as const;
}

export function useWorkflowActionsList() {
  return useQuery({
    queryKey: workflowActionsQueryKey,
    queryFn: getWorkflowActions,
  });
}

export function useWorkflowAction(id: number | null) {
  return useQuery({
    queryKey: workflowActionQueryKey(id ?? 0),
    queryFn: () => getWorkflowAction(id!),
    enabled: id !== null,
  });
}

export function useCreateWorkflowAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateWorkflowActionRequest) =>
      createWorkflowAction(payload),
    ...withMutationToast({
      successMessage: 'Workflow action created successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: workflowActionsQueryKey });
      },
    }),
  });
}

export function useUpdateWorkflowAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateWorkflowActionRequest;
    }) => updateWorkflowAction(id, payload),
    ...withMutationToast({
      successMessage: 'Workflow action updated successfully',
      onSuccess: (_data, variables) => {
        void queryClient.invalidateQueries({ queryKey: workflowActionsQueryKey });
        void queryClient.invalidateQueries({
          queryKey: workflowActionQueryKey(variables.id),
        });
      },
    }),
  });
}

export function useDeleteWorkflowAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteWorkflowAction(id),
    ...withMutationToast({
      successMessage: 'Workflow action deleted successfully',
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: workflowActionsQueryKey });
      },
    }),
  });
}

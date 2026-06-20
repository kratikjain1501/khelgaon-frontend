import { zodResolver } from '@hookform/resolvers/zod';
import { GitBranch, PencilLine } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { WorkflowAction } from '@/lib/api/workflow-actions';

const workflowActionNameField = z
  .string()
  .trim()
  .min(2, 'Action name must be at least 2 characters')
  .max(80, 'Action name must be at most 80 characters');

const workflowActionFormSchema = z.object({
  name: workflowActionNameField,
});

export type WorkflowActionFormValues = z.infer<typeof workflowActionFormSchema>;

type WorkflowActionFormPanelProps = {
  mode: 'create' | 'edit';
  editingAction: WorkflowAction | null;
  isSubmitting: boolean;
  onSubmit: (values: WorkflowActionFormValues) => Promise<void>;
  onCancelEdit?: () => void;
};

export function WorkflowActionFormPanel({
  mode: _mode,
  editingAction,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: WorkflowActionFormPanelProps) {
  const isEditMode = editingAction !== null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WorkflowActionFormValues>({
    resolver: zodResolver(workflowActionFormSchema),
    defaultValues: {
      name: '',
    },
  });

  useEffect(() => {
    if (editingAction) {
      reset({ name: editingAction.name });
      return;
    }

    reset({ name: '' });
  }, [editingAction, reset]);

  return (
    <Card id="crud-form-panel">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isEditMode ? (
            <PencilLine className="size-5" />
          ) : (
            <GitBranch className="size-5" />
          )}
          {isEditMode ? 'Edit Workflow Action' : 'Create Workflow Action'}
        </CardTitle>
        <CardDescription>
          {isEditMode
            ? 'Update the display label shown in booking screens. System action IDs and codes stay unchanged.'
            : 'Add a workflow action for booking lifecycle events.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="name">Action Name</Label>
            <Input
              id="name"
              placeholder="e.g. Confirmed, Cancelled"
              maxLength={80}
              {...register('name')}
            />
            {errors.name ? (
              <p className="text-destructive text-sm">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? isEditMode
                  ? 'Updating...'
                  : 'Creating...'
                : isEditMode
                  ? 'Update'
                  : 'Create Action'}
            </Button>

            {isEditMode && onCancelEdit ? (
              <Button type="button" variant="outline" onClick={onCancelEdit}>
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { SubtaskAssignees } from "@/components/tasks/SubtaskAssignees";
import { TaskDialogFooterBar } from "@/components/tasks/TaskDialogFooter";
import { TaskPrioritySelect } from "@/components/tasks/TaskPrioritySelect";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { SAVE_TASK } from "@/constants/tasks/taskForm";
import { cn } from "@/lib/utils";
import { createSubtask, updateTask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { toSubtaskData } from "@/utils/tasks/subtaskFormData";
import { emptySubtaskFormValues, subtaskToFormValues } from "@/utils/tasks/subtaskFormUtils";

// The fields and buttons inside SubtaskDialog. subtask: null adds a new one to parentTask
export function SubtaskForm({ subtask, parentTask, onClose, onDelete }) {
  const queryClient = useQueryClient();
  // The version is kept as it was when the form opened, so a save can't hide what someone else changed since
  const [values, setValues] = useState(() => (subtask ? subtaskToFormValues(subtask) : emptySubtaskFormValues()));
  const change = (field, value) => setValues((current) => ({ ...current, [field]: value }));

  // Save the subtask using the tasks API
  const saveMutation = useMutation({
    mutationKey: SAVE_TASK,
    mutationFn: (data) =>
      subtask ? updateTask(subtask.id, { ...data, version: values.version }) : createSubtask(parentTask.id, data),
    onSuccess: async (_answer, data) => {
      showToast("success", `"${data.title}" ${subtask ? "updated" : "created"} successfully.`);
      await refreshTasks(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;
  const subtaskData = toSubtaskData(values);

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{subtask ? "Edit Subtask" : "Add Subtask"}</DialogTitle>
        <DialogDescription>
          Explain what is needed, assign project teammates, set priority, and set an ETA.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
        <label className="block text-xs font-semibold text-muted-foreground">
          Title
          <input
            value={values.title}
            onChange={(event) => change("title", event.target.value)}
            className={cn(formFieldClassName, "mt-2")}
            placeholder="Subtask title"
            disabled={isSaving}
          />
        </label>

        <label className="block text-xs font-semibold text-muted-foreground">
          Description
          <textarea
            value={values.description}
            onChange={(event) => change("description", event.target.value)}
            className={cn(formFieldClassName, "mt-2 min-h-20 resize-y")}
            placeholder="What does this subtask require?"
            disabled={isSaving}
          />
        </label>

        {/* A subtask is on the same project as its task */}
        <SubtaskAssignees
          task={subtask ?? parentTask}
          value={values.assigneeKeys}
          onChange={(keys) => change("assigneeKeys", keys)}
          disabled={isSaving}
        />

        <label className="block text-xs font-semibold text-muted-foreground">
          Priority
          <div className="mt-2">
            <TaskPrioritySelect
              value={values.priority}
              onChange={(priority) => change("priority", priority)}
              disabled={isSaving}
            />
          </div>
        </label>

        <PostDateTimePicker
          label="ETA"
          value={values.eta}
          onChange={(eta) => change("eta", eta)}
          required
          disabled={isSaving}
        />
      </div>

      <TaskDialogFooterBar
        isEditing={subtask !== null}
        isSaving={isSaving}
        canSave={subtaskData.ok}
        showDelete
        onDeleteClick={onDelete}
        onSave={() => saveMutation.mutate(subtaskData.value)}
      />
    </>
  );
}

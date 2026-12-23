import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { FormSheet } from "@/components/shared/FormSheet";
import { SubtaskAssignees } from "@/components/tasks/SubtaskAssignees";
import { TaskPrioritySelect } from "@/components/tasks/TaskPrioritySelect";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { TASK_FIELD_LABEL_CLASS } from "@/constants/tasks/taskForm";
import { cn } from "@/lib/utils";
import { createSubtask, updateTask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { emptySubtaskFormValues, subtaskToFormValues, toSubtaskData } from "@/utils/tasks/subtaskFormUtils";

// Adds or edits a subtask. subtask: null adds a new one to parentTask. Show it only while it is open
export function SubtaskFormSheet({ subtask, parentTask, onClose }) {
  const queryClient = useQueryClient();
  // The version is kept as it was when the form opened, so a save can't hide what someone else changed since
  const [savedValues] = useState(() => (subtask ? subtaskToFormValues(subtask) : emptySubtaskFormValues()));
  const [values, setValues] = useState(savedValues);
  const change = (field, value) => setValues((current) => ({ ...current, [field]: value }));

  // Save the subtask using the tasks API
  const saveMutation = useMutation({
    mutationFn: (data) =>
      subtask ? updateTask(subtask.id, { ...data, version: values.version }) : createSubtask(parentTask.id, data),
    onSuccess: async (_answer, data) => {
      showToast("success", `"${data.title}" ${subtask ? "updated" : "added"}.`);
      await refreshTasks(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;
  const subtaskData = toSubtaskData(values);

  return (
    <FormSheet
      title={subtask ? "Edit subtask" : "Add subtask"}
      description={`Part of ${parentTask.title}`}
      hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={subtaskData.ok}
      saveLabel={subtask ? "Save" : "Add subtask"}
      onSave={() => subtaskData.ok && saveMutation.mutate(subtaskData.value)}
      onClose={onClose}
    >
      <label className={TASK_FIELD_LABEL_CLASS}>
        What needs to be done? *
        <input
          value={values.title}
          onChange={(event) => change("title", event.target.value)}
          placeholder="Cut the clip"
          disabled={isSaving}
          className={formFieldClassName}
        />
      </label>
      <label className={TASK_FIELD_LABEL_CLASS}>
        Description
        <textarea
          value={values.description}
          onChange={(event) => change("description", event.target.value)}
          placeholder="What the person needs to know"
          disabled={isSaving}
          className={cn(formFieldClassName, "min-h-20 resize-y")}
        />
      </label>
      {/* A subtask is on the same project as its task */}
      <SubtaskAssignees
        task={subtask ?? parentTask}
        value={values.assigneeKeys}
        onChange={(keys) => change("assigneeKeys", keys)}
        disabled={isSaving}
      />
      <PostDateTimePicker label="Due *" value={values.eta} onChange={(due) => change("eta", due)} required disabled={isSaving} />
      <div className="space-y-2">
        <p className={TASK_FIELD_LABEL_CLASS}>Priority</p>
        <TaskPrioritySelect value={values.priority} onChange={(priority) => change("priority", priority)} disabled={isSaving} />
      </div>
    </FormSheet>
  );
}

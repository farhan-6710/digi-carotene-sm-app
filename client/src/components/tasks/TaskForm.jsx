import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { TaskFormFields } from "@/components/tasks/TaskFormFields";
import { TaskFormFooter } from "@/components/tasks/TaskFormFooter";
import { TaskOverdueConfirm } from "@/components/tasks/TaskOverdueConfirm";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { useTaskProjects } from "@/hooks/tasks/useTaskProjects";
import { createTask, updateTask } from "@/services/tasks/tasksService";
import { parseProjectKey } from "@/utils/projects/projectKindUtils";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import {
  applyTaskFormFieldChange,
  emptyTaskFormValues,
  isFormDuePast,
  taskToFormValues,
  toTaskData,
} from "@/utils/tasks/taskFormUtils";
import { getProjectAssociatedMemberIds } from "@/utils/tasks/taskProjectUtils";

// The fields and buttons inside TaskFormDialog. task: null adds a new one
export function TaskForm({ task, projectKey, onClose, onDelete }) {
  const queryClient = useQueryClient();
  // The version of the task is kept as it was when the form opened, so a save can't hide what someone else changed since
  const [values, setValues] = useState(() =>
    task ? taskToFormValues(task) : { ...emptyTaskFormValues(), projectKey },
  );
  const [isOverdueOpen, setIsOverdueOpen] = useState(false);

  // The people of the chosen project, who can be assigned. null without a project
  const { projects } = useTaskProjects();
  const chosen = parseProjectKey(values.projectKey);
  const project = chosen ? projects[chosen.kind].find((item) => item.id === chosen.id) : undefined;
  const projectMemberIds = useMemo(() => (project ? getProjectAssociatedMemberIds(project) : null), [project]);

  // Save the task using the tasks API
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: (data) => (task ? updateTask(task.id, { ...data, version: values.version }) : createTask(data)),
    onSuccess: async (_answer, data) => {
      showToast("success", `"${data.title}" ${task ? "updated" : "created"} successfully.`);
      await refreshTasks(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;
  const taskData = toTaskData(values);

  // A new task whose ETA has passed is asked first. It is still allowed
  function save() {
    if (!task && isFormDuePast(values, new Date())) setIsOverdueOpen(true);
    else saveMutation.mutate(taskData.value);
  }

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{task ? "Edit Task" : "Add Task"}</DialogTitle>
        <DialogDescription>
          Tie the task to a project, assign one or more people, set priority, and set an ETA deadline.
        </DialogDescription>
      </DialogHeader>

      <TaskFormFields
        isSaving={isSaving}
        values={values}
        projectMemberIds={projectMemberIds}
        onFieldChange={(field, value) => setValues((current) => applyTaskFormFieldChange(current, field, value))}
      />

      <TaskFormFooter
        isEditing={task !== null}
        isSaving={isSaving}
        canSave={taskData.ok}
        onDeleteClick={onDelete}
        onSave={save}
      />
      <TaskOverdueConfirm
        open={isOverdueOpen}
        onOpenChange={setIsOverdueOpen}
        onConfirm={() => saveMutation.mutate(taskData.value)}
      />
    </>
  );
}

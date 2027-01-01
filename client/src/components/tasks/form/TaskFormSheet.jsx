import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { FormSheet } from "@/components/shared/FormSheet";
import { TaskFormFields } from "@/components/tasks/form/TaskFormFields";
import { TaskFormMoreFields } from "@/components/tasks/form/TaskFormMoreFields";
import { useTaskProjects } from "@/hooks/tasks/useTaskProjects";
import { createTask, updateTask } from "@/services/tasks/tasksService";
import { parseProjectKey } from "@/utils/projects/projectKind";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import {
  applyTaskFormFieldChange,
  emptyTaskFormValues,
  isFormDuePast,
  taskToFormValues,
  toTaskData,
} from "@/utils/tasks/taskForm";
import { getProjectMemberIds } from "@/utils/tasks/taskProjects";

// Adds or edits a task: the needed fields first, the rest under "More details". task: null adds a new one, on the
// project of projectKey if there is one. Show it only while it is open
export function TaskFormSheet({ task, projectKey = "", onClose }) {
  const queryClient = useQueryClient();
  // The version of the task is kept as it was when the form opened, so a save can't hide what someone else changed since
  const [savedValues] = useState(() =>
    task ? taskToFormValues(task) : { ...emptyTaskFormValues(), projectKey },
  );
  const [values, setValues] = useState(savedValues);
  const [isAskingLate, setIsAskingLate] = useState(false);

  // The people of the chosen project, who can be assigned. null without a project
  const { projects } = useTaskProjects();
  const chosen = parseProjectKey(values.projectKey);
  const project = chosen ? projects[chosen.kind].find((item) => item.id === chosen.id) : undefined;
  const projectMemberIds = useMemo(() => (project ? getProjectMemberIds(project) : null), [project]);

  // Save the task using the tasks API
  const saveMutation = useMutation({
    mutationFn: (data) => (task ? updateTask(task.id, { ...data, version: values.version }) : createTask(data)),
    onSuccess: async (_answer, data) => {
      showToast("success", `"${data.title}" ${task ? "updated" : "added"}.`);
      await refreshTasks(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;
  const taskData = toTaskData(values);

  // A new task whose due time has passed is asked first. It is still allowed
  function save() {
    if (!taskData.ok) return;
    if (!task && isFormDuePast(values, new Date())) setIsAskingLate(true);
    else saveMutation.mutate(taskData.value);
  }

  const fieldProps = {
    values,
    projectMemberIds,
    onFieldChange: (field, value) => setValues((current) => applyTaskFormFieldChange(current, field, value)),
    disabled: isSaving,
  };

  return (
    <>
      <FormSheet
        title={task ? "Edit task" : "Add a task"}
        description={task ? `${task.key} · ${task.title}` : "Give work to someone on a project. Your team can follow it."}
        hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
        isSaving={isSaving}
        canSave={taskData.ok}
        saveLabel={task ? "Save" : "Add task"}
        onSave={save}
        onClose={onClose}
      >
        <TaskFormFields {...fieldProps} />
        <TaskFormMoreFields {...fieldProps} isEditing={task !== null} />
      </FormSheet>
      <ConfirmationModal
        open={isAskingLate}
        onOpenChange={setIsAskingLate}
        icon={Clock}
        type="warning"
        title="Add a late task?"
        description="This due time has already passed, so the task will be late from the start."
        confirmLabel="Add task"
        onConfirm={() => {
          setIsAskingLate(false);
          saveMutation.mutate(taskData.value);
        }}
      />
    </>
  );
}

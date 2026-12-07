import { Pencil } from "lucide-react";

import { SubtasksSection } from "@/features/tasks-management/components/SubtasksSection";
import { TaskChat } from "@/features/tasks-management/components/TaskChat";
import { TaskDetailSummary } from "@/features/tasks-management/components/TaskDetailSummary";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import {
  buildSubtaskDetailPath,
  TASKS_MANAGEMENT_PATH,
} from "@/features/tasks-management/constants/routes";
import type { TaskDetailContentProps } from "@/features/tasks-management/types/taskDetail";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { navigateBackOrFallback } from "@/shared/utils/navigateBackOrFallback";
import { Button } from "@/shared/ui/button";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function TaskDetailContent({
  task, messages, chatParticipants, chatSubtasks, teamMemberId, canEdit,
  isLoading, error, chatThreadProps, dialog, openEditDialog, reload, navigate, location,
}: TaskDetailContentProps) {
  return (
    <PageContent>
      <PageHeader
        heading={task.title}
        description="Review this task and chat with everyone involved."
        backButton={<BackLinkButton to={TASKS_MANAGEMENT_PATH} label="Back to tasks" />}
        actions={
          canEdit ? (
            <Button type="button" variant="outline" className="rounded-full"
              onClick={() => openEditDialog(task)}>
              <Pencil className="mr-2 size-4" />
              Edit
            </Button>
          ) : null
        }
      />
      {error ? <ErrorBanner message={error} /> : null}
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:items-stretch">
        <TaskDetailSummary task={task} />
        <TaskChat
          messages={messages}
          currentTeamMemberId={teamMemberId}
          chatParticipants={chatParticipants}
          subtasks={chatSubtasks}
          {...chatThreadProps}
          onRefresh={() => void reload()}
          isRefreshing={isLoading}
        />
      </div>
      <SubtasksSection
        parentTask={task}
        buildDetailPath={(id) => buildSubtaskDetailPath(task.id, id)}
      />
      {canEdit ? (
        <TaskDialog
          {...dialog}
          onDelete={
            dialog.onDelete
              ? async () => {
                  await dialog.onDelete?.();
                  navigateBackOrFallback(navigate, location, TASKS_MANAGEMENT_PATH);
                }
              : undefined
          }
        />
      ) : null}
    </PageContent>
  );
}

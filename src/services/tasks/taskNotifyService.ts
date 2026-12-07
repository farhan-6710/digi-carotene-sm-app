import type { Task } from "@/features/tasks-management/types/types";
import { createNotifications } from "@/services/notifications/notificationsService";
import { fetchAdminTeamMembers } from "@/services/team/teamMembersService";

/** Notifies assignees, tagged members, the project manager and admins (not the creator). */
export async function notifyTaskCreated(task: Task, taggedTeamMemberIds: string[]): Promise<void> {
  const recipientIds = new Set<string>();
  for (const assignee of task.assignees) {
    if (assignee.team_member_id) recipientIds.add(assignee.team_member_id);
  }
  for (const id of taggedTeamMemberIds) {
    recipientIds.add(id);
  }

  const managerId = task.projects?.manager_id;
  if (managerId) {
    recipientIds.add(managerId);
  }

  for (const admin of await fetchAdminTeamMembers()) {
    recipientIds.add(admin.id);
  }

  recipientIds.delete(task.created_by_team_member_id);

  if (recipientIds.size === 0) return;

  const raiserName = task.created_by?.member_name ?? "A teammate";
  const projectLabel = task.projects?.project_name ?? "a project";
  const flags = [
    task.priority === "high"
      ? "High priority"
      : task.priority === "low"
        ? "Low priority"
        : null,
    task.eta_date && task.eta_time
      ? `ETA ${task.eta_date} · ${task.eta_time}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  await createNotifications(
    [...recipientIds].map((recipientTeamMemberId) => ({
      recipientTeamMemberId,
      notificationType: "task" as const,
      title: "New task",
      message: `${raiserName} raised “${task.title}” on ${projectLabel}${flags ? ` (${flags})` : ""}.`,
      relatedId: task.id,
    })),
  );
}

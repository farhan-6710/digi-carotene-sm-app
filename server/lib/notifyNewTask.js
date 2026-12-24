import { formatDay } from "./dates";
import { saveNotifications } from "./saveNotifications";
import { TASK_COLUMNS, toTask } from "./taskRow";

const PRIORITY_TEXTS = { high: "High priority", low: "Low priority" };

// "Asha raised “Banner” on Summer campaign (High priority · due 31 Dec 2026, 5:00 PM)."
function toMessage(task) {
  const raiser = task.created_by?.member_name ?? "A teammate";
  const project = task.projects?.project_name ?? "a project";
  const details = [PRIORITY_TEXTS[task.priority], `due ${formatDay(task.eta_date)}, ${task.eta_time}`].filter(Boolean).join(" · ");
  return `${raiser} raised “${task.title}” on ${project} (${details}).`;
}

// Tell the assignees, the followers, the project manager and the admins about a new task, not the one who raised it.
// The task is already saved, so a failure here is only logged: people would save the task again
export async function notifyNewTask(supabase, taskId) {
  try {
    const { data } = await supabase.from("dc_tasks").select(TASK_COLUMNS).eq("id", taskId).single().throwOnError();
    const { data: admins } = await supabase.from("dc_team_members").select("id").eq("team_role", "admin").throwOnError();
    const task = toTask(data);
    const people = [
      ...task.assignees.map((assignee) => assignee.team_member_id),
      ...task.followers.map((follower) => follower.id),
      task.projects?.manager_id,
      ...admins.map((admin) => admin.id),
    ];
    const recipients = [...new Set(people)].filter((id) => id && id !== task.created_by_team_member_id);
    if (!recipients.length) return;

    const message = toMessage(task);
    await saveNotifications(
      supabase,
      recipients.map((id) => ({
        recipient_team_member_id: id,
        notification_type: "task",
        title: "New task",
        message,
        related_id: task.id,
      })),
    );
  } catch (error) {
    console.error(`Notifications of a new task failed: ${error.message}`);
  }
}

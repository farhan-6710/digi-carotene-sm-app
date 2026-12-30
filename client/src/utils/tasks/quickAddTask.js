import { projectKeyToTaskProjectIds } from "@/utils/projects/projectKindUtils";
import { isTaskOverdue, toTaskDueColumns } from "@/utils/tasks/rescheduleUtils";

const lettersAndDigits = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

// The people named with @ in a phrase. `@sri` finds the one person whose name has a word starting with it, `@me` is the
// signed-in person. problems: the names that fit nobody or several people
export function findMentionedPeople(mentions, members, meId) {
  const ids = [];
  const problems = [];

  for (const mention of mentions) {
    if (mention.toLowerCase() === "me" && meId) {
      ids.push(meId);
      continue;
    }
    const wanted = lettersAndDigits(mention);
    const matches = members.filter((member) =>
      member.member_name.split(/\s+/).some((word) => lettersAndDigits(word).startsWith(wanted)),
    );
    if (matches.length === 1) ids.push(matches[0].id);
    else problems.push(matches.length === 0 ? `No one is called @${mention}.` : `Several people match @${mention}.`);
  }
  return { ids: [...new Set(ids)], problems };
}

// A phrase, the people it names and the chosen project, ready to save. Nobody named means the signed-in person
export function toQuickAddTask(parsed, mentionIds, projectKey, meId) {
  const projectIds = projectKeyToTaskProjectIds(projectKey);
  if (!projectIds) return { ok: false, error: "Select a project." };
  const fallback = meId ? [meId] : [];
  const assignees = mentionIds.length > 0 ? mentionIds : fallback;
  if (assignees.length === 0) return { ok: false, error: "Name someone with @." };

  return {
    ok: true,
    value: {
      ...projectIds,
      title: parsed.title,
      assignee_ids: assignees,
      priority: parsed.priority ?? "medium",
      ...toTaskDueColumns(parsed.due.date, parsed.due.time),
      ...(parsed.type ? { type: parsed.type } : {}),
    },
  };
}

// Past dates only warn; the task is still created
export const isQuickAddDuePast = (parsed, now) =>
  isTaskOverdue({ eta_date: parsed.due.date, eta_time: parsed.due.time, status: "todo" }, now);

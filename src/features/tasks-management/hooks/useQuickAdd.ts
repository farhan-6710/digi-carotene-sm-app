import { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TASKS_CHANGED_EVENT } from "@/features/tasks-management/constants/taskEvents";
import { buildQuickAddInput, isQuickAddDuePast } from "@/features/tasks-management/utils/quickAddInput";
import { resolveMentions } from "@/features/tasks-management/utils/quickAddMentions";
import { parseQuickAdd } from "@/features/tasks-management/utils/quickAddParser";
import { createTask } from "@/services/tasks/taskMutationsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Type a phrase, see what it means, press Enter. The dialog closes at once; the result arrives as a toast. */
export function useQuickAdd() {
  const { teamMemberId } = useAuth();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [projectKey, setProjectKey] = useState("");
  const { items: members, handleOpenChange: loadMembers } = useLazyEntityList(fetchTeamMembers, { preload: false });

  useEffect(() => {
    if (open) loadMembers(true);
  }, [open, loadMembers]);

  const parsed = useMemo(() => parseQuickAdd(text, new Date()), [text]);
  const mentions = useMemo(
    () => (parsed.ok ? resolveMentions(parsed.value.mentions, members, teamMemberId) : { ids: [], problems: [] }),
    [members, parsed, teamMemberId],
  );
  const assigneeNames = members.filter((member) => mentions.ids.includes(member.id)).map((member) => member.member_name);
  const input = parsed.ok ? buildQuickAddInput(parsed.value, mentions.ids, projectKey, teamMemberId) : null;

  const submit = () => {
    if (!input?.ok || !teamMemberId || mentions.problems.length > 0) return;
    setOpen(false);
    setText("");
    createTask(input.value, teamMemberId)
      .then((task) => {
        showToast("success", `${task.key} created: "${task.title}".`);
        window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
      })
      .catch((error) => showToast("error", errorMessage(error, "Could not create the task.")));
  };

  const openWith = (phrase: string, project: string) => {
    setText(phrase);
    if (project) setProjectKey(project);
    setOpen(true);
  };

  return {
    open,
    setOpen,
    openWith,
    text,
    setText,
    projectKey,
    setProjectKey,
    parsed,
    assigneeNames,
    problems: mentions.problems,
    isPast: parsed.ok && isQuickAddDuePast(parsed.value, new Date()),
    canSubmit: Boolean(input?.ok) && mentions.problems.length === 0,
    submit,
  };
}

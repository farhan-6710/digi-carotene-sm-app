import { useQuery } from "@tanstack/react-query";

import { QuickAddChips } from "@/components/tasks/quick-add/QuickAddChips";
import { TaskProjectSelect } from "@/components/tasks/form/TaskProjectSelect";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { parseQuickAdd } from "@/utils/tasks/quickAddParser";
import { findMentionedPeople, isQuickAddDuePast, toQuickAddTask } from "@/utils/tasks/quickAddTask";

// A task in one line, with what it was understood as below it. onSubmit gets the task, ready to save
export function QuickAddDialog({ open, onOpenChange, text, onTextChange, projectKey, onProjectChange, onSubmit }) {
  const { teamMemberId } = useAuth();

  // Fetch the people that can be named with @, using the team members API
  const membersQuery = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers, enabled: open });
  const members = membersQuery.data ?? [];

  const parsed = parseQuickAdd(text, new Date());
  const mentions = parsed.ok ? findMentionedPeople(parsed.value.mentions, members, teamMemberId) : { ids: [], problems: [] };
  const task = parsed.ok ? toQuickAddTask(parsed.value, mentions.ids, projectKey, teamMemberId) : null;
  const canSubmit = Boolean(task?.ok) && mentions.problems.length === 0;
  const submit = () => canSubmit && onSubmit(task.value);

  // Without the team nobody can be found, so say that and not that a name is wrong
  let problems = mentions.problems;
  if (membersQuery.isLoadingError) problems = ["The team could not be loaded, so nobody can be named with @."];
  else if (membersQuery.isPending && problems.length > 0) problems = ["Loading the team…"];

  const preview = parsed.ok ? (
    <QuickAddChips
      parsed={parsed.value}
      assigneeNames={members.filter((member) => mentions.ids.includes(member.id)).map((member) => member.member_name)}
      problems={problems}
      isPast={isQuickAddDuePast(parsed.value, new Date())}
    />
  ) : (
    <p className="text-xs text-destructive">{parsed.error}</p>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Quick add</DialogTitle>
          <DialogDescription>
            Write it in one line: <code>Menu design @Sriram tomorrow 5pm !high #design</code>
          </DialogDescription>
        </DialogHeader>
        <Input
          autoFocus
          aria-label="Task"
          value={text}
          placeholder="Task name, @person, due date"
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && submit()}
        />
        {text.trim() ? preview : null}
        <TaskProjectSelect value={projectKey} onChange={onProjectChange} />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={!canSubmit} onClick={submit}>
            Create task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

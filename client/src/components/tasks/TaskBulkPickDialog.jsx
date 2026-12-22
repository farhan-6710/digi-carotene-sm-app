import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { BULK_ASSIGN_MODES, BULK_DUE_MODES, BULK_PICK_TITLES } from "@/constants/tasks/taskBulk";
import { TaskProjectSelect } from "@/components/tasks/TaskProjectSelect";
import { toBulkValues, EMPTY_PICK_STATE } from "@/utils/tasks/taskBulkValues";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { ComboBox } from "@/components/shared/ComboBox";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { Input } from "@/components/ui/input";

// One question for all selected tasks: a person, a project or a due date. Show it only while there is something to pick
export function TaskBulkPickDialog({ kind, count, isSaving, onApply, onClose }) {
  const [state, setState] = useState(EMPTY_PICK_STATE);
  const picksPerson = kind === "assignee" || kind === "reviewer";

  // Fetch the teammates using the team members API
  const membersQuery = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers, enabled: picksPerson });
  const patch = (next) => setState((current) => ({ ...current, ...next }));
  const values = toBulkValues(kind, state);

  return (
    <ConfirmationModal
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={`${BULK_PICK_TITLES[kind]} for ${count} ${count === 1 ? "task" : "tasks"}`}
      description={kind === "due" ? "Closed tasks keep their date." : "Tasks you cannot change are skipped and listed after."}
      confirmLabel="Apply"
      loading={isSaving}
      onConfirm={() => values && onApply(values)}
    >
      {kind === "assignee" ? (
        <SegmentedControl label="Assignee mode" items={[...BULK_ASSIGN_MODES]} value={state.assignMode} onChange={(assignMode) => patch({ assignMode })} />
      ) : null}
      {picksPerson ? (
        <ComboBox
          value={state.personId}
          onChange={(personId) => patch({ personId })}
          options={(membersQuery.data ?? []).map((member) => ({ value: member.id, label: member.member_name }))}
          isLoading={membersQuery.isPending}
          emptyMessage={membersQuery.isLoadingError ? "The team could not be loaded." : undefined}
          placeholder="Select a person"
          listTitle="Select a person"
          mode="value"
          openDownward
        />
      ) : null}
      {kind === "project" ? <TaskProjectSelect value={state.projectKey} onChange={(projectKey) => patch({ projectKey })} /> : null}
      {kind === "due" ? (
        <>
          <SegmentedControl label="Due mode" items={[...BULK_DUE_MODES]} value={state.dueMode} onChange={(dueMode) => patch({ dueMode })} />
          {state.dueMode === "set" ? (
            <Input type="date" value={state.date} onChange={(event) => patch({ date: event.target.value })} />
          ) : (
            <Input inputMode="numeric" placeholder="Days, e.g. +3 or -2" value={state.shift} onChange={(event) => patch({ shift: event.target.value })} />
          )}
        </>
      ) : null}
    </ConfirmationModal>
  );
}

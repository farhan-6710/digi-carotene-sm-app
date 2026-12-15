import { useState } from "react";

import { BULK_ASSIGN_MODES, BULK_DUE_MODES } from "@/features/tasks-management/constants/taskBulk";
import { TaskProjectSelect } from "@/features/tasks-management/components/TaskProjectSelect";
import type { TaskBulkPickDialogProps } from "@/features/tasks-management/types/taskBulk";
import { buildPickPayload, EMPTY_PICK_STATE } from "@/features/tasks-management/utils/taskBulkPayload";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { ComboBox } from "@/shared/components/ComboBox";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { SegmentedControl } from "@/shared/components/SegmentedControl";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";
import { Input } from "@/shared/ui/input";

const TITLES = { assignee: "Assignee", reviewer: "Reviewer", project: "Project", due: "Due date" } as const;

/** One question for the whole selection: a person, a project or a due date. Mount it only while open. */
export function TaskBulkPickDialog({ kind, count, isBusy, onApply, onClose }: TaskBulkPickDialogProps) {
  const [state, setState] = useState(EMPTY_PICK_STATE);
  const { items: people, isLoading } = useLazyEntityList(fetchTeamMembers, { preload: kind === "assignee" || kind === "reviewer" });
  const patch = (next: Partial<typeof state>) => setState((current) => ({ ...current, ...next }));
  const payload = buildPickPayload(kind, state);

  return (
    <ConfirmationModal
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={`${TITLES[kind]} for ${count} ${count === 1 ? "task" : "tasks"}`}
      description={kind === "due" ? "Closed tasks keep their date." : "Tasks you cannot change are skipped and listed after."}
      confirmLabel="Apply"
      loading={isBusy}
      onConfirm={async () => {
        if (payload && (await onApply(kind, payload))) onClose();
      }}
    >
      {kind === "assignee" ? (
        <SegmentedControl label="Assignee mode" items={[...BULK_ASSIGN_MODES]} value={state.assignMode} onChange={(assignMode) => patch({ assignMode })} />
      ) : null}
      {kind === "assignee" || kind === "reviewer" ? (
        <ComboBox
          value={state.personId}
          onChange={(personId) => patch({ personId })}
          options={people.map((member) => ({ value: member.id, label: member.member_name }))}
          isLoading={isLoading}
          placeholder="Select a person"
          listTitle="Select a person"
          mode="value"
          openDownward
        />
      ) : null}
      {kind === "project" ? <TaskProjectSelect value={state.projectKey} onChange={({ projectKey }) => patch({ projectKey })} preload /> : null}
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

import { useState } from "react";

import { BULK_ASSIGN_MODES, BULK_DUE_MODES, BULK_PICK_TITLES } from "@/constants/tasks/taskBulk";
import { TaskProjectSelect } from "@/components/tasks/TaskProjectSelect";
import { buildPickPayload, EMPTY_PICK_STATE } from "@/utils/tasks/taskBulkPayload";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { ComboBox } from "@/components/shared/ComboBox";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { useLazyEntityList } from "@/hooks/shared/useLazyEntityList";
import { Input } from "@/components/ui/input";

/** One question for the whole selection: a person, a project or a due date. Mount it only while open. */
export function TaskBulkPickDialog({ kind, count, isBusy, onApply, onClose }) {
  const [state, setState] = useState(EMPTY_PICK_STATE);
  const { items: people, isLoading } = useLazyEntityList(fetchTeamMembers, { preload: kind === "assignee" || kind === "reviewer" });
  const patch = (next) => setState((current) => ({ ...current, ...next }));
  const payload = buildPickPayload(kind, state);

  return (
    <ConfirmationModal
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={`${BULK_PICK_TITLES[kind]} for ${count} ${count === 1 ? "task" : "tasks"}`}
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

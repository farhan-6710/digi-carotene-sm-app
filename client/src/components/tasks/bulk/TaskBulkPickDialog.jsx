import { useState } from "react";
import { CalendarDays, FolderKanban, UserPlus, UserStar } from "lucide-react";

import { TeamMemberSelect } from "@/components/team/TeamMemberSelect";
import { TaskProjectSelect } from "@/components/tasks/form/TaskProjectSelect";
import { toBulkValues, EMPTY_PICK_STATE } from "@/utils/tasks/taskBulk";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { DatePicker } from "@/components/shared/DatePicker";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { Input } from "@/components/ui/input";
import { showToast } from "@/utils/shared/showToast";

const TITLES = {
  assignee: "Assign", reviewer: "Set the reviewer of", project: "Move to a project:", due: "Change the due date of",
};

const ICONS = { assignee: UserPlus, reviewer: UserStar, project: FolderKanban, due: CalendarDays };

const ASSIGN_MODES = [
  { id: "replace", label: "Replace assignees" },
  { id: "add", label: "Add assignees" },
];

const DUE_MODES = [
  { id: "set", label: "Set date" },
  { id: "shift", label: "Shift by days" },
];

const MISSING_MESSAGES = {
  assignee: "Pick a person.",
  reviewer: "Pick a person.",
  project: "Pick a project.",
  due: "Pick a date, or a number of days from -365 to 365.",
};

// One question for all selected tasks: a person, a project or a due date. Show it only while there is something to pick
export function TaskBulkPickDialog({ kind, count, isSaving, onApply, onClose }) {
  const [state, setState] = useState(EMPTY_PICK_STATE);
  const picksPerson = kind === "assignee" || kind === "reviewer";
  const picksDate = kind === "due" && state.dueMode === "set";
  const picksDays = kind === "due" && state.dueMode === "shift";

  const patch = (next) => setState((current) => ({ ...current, ...next }));
  const values = toBulkValues(kind, state);

  return (
    <ConfirmationModal
      open
      onOpenChange={onClose}
      icon={ICONS[kind]}
      title={`${TITLES[kind]} ${count} ${count === 1 ? "task" : "tasks"}`}
      description={kind === "due" ? "Closed tasks keep their date." : "Tasks that you may not change stay as they are. You see which ones."}
      confirmLabel="Apply"
      loading={isSaving}
      onConfirm={() => (values ? onApply(values) : showToast("error", MISSING_MESSAGES[kind]))}
    >
      {kind === "assignee" ? (
        <ViewSwitch label="Assign mode" items={ASSIGN_MODES} value={state.assignMode} onChange={(assignMode) => patch({ assignMode })} />
      ) : null}
      {picksPerson ? (
        <TeamMemberSelect
          value={state.personId}
          onChange={(personId) => patch({ personId })}
          placeholder="Select a person"
          openDownward
        />
      ) : null}
      {kind === "project" ? <TaskProjectSelect value={state.projectKey} onChange={(projectKey) => patch({ projectKey })} /> : null}
      {kind === "due" ? (
        <ViewSwitch label="Date change" items={DUE_MODES} value={state.dueMode} onChange={(dueMode) => patch({ dueMode })} />
      ) : null}
      {picksDate ? <DatePicker value={state.date} onChange={(date) => patch({ date })} disabled={isSaving} /> : null}
      {picksDays ? (
        <Input aria-label="Days" inputMode="numeric" placeholder="Days, such as +3 or -2" value={state.shift} onChange={(event) => patch({ shift: event.target.value })} />
      ) : null}
    </ConfirmationModal>
  );
}

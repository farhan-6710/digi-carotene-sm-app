import { ProjectFormGroup } from "@/components/projects/ProjectFormGroup";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { PROJECT_STATUS_LABELS } from "@/constants/projects/projectStatus";

// The status in the form of a saved project. It says what happens to the team before it is saved.
// statuses: those of this kind of project
export function ProjectStatusField({ statuses, value, savedValue, onChange, disabled }) {
  const isClosing = savedValue === "active" && value !== "active";
  const isReopening = savedValue !== "active" && value === "active";

  return (
    <ProjectFormGroup title="Status">
      <ViewSwitch
        label="Status"
        items={statuses.map((status) => ({ id: status, label: PROJECT_STATUS_LABELS[status], disabled }))}
        value={value}
        onChange={onChange}
      />
      <p className="text-xs text-muted-foreground" role="status">
        {isClosing ? "The work of the whole team ends when you save. Its history stays." : null}
        {isReopening ? "The old team does not come back by itself. Pick the team members above." : null}
      </p>
    </ProjectFormGroup>
  );
}

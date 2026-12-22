import { useMemo } from "react";
import { FolderKanban } from "lucide-react";

import { ComboBox } from "@/components/shared/ComboBox";
import { useTaskProjects } from "@/hooks/tasks/useTaskProjects";
import { buildTaskProjectOptions } from "@/utils/tasks/taskProjectOptionUtils";

// Picks the project of a task, from the active projects of all three kinds
export function TaskProjectSelect({ value, onChange, disabled = false }) {
  const { projects, isLoading, isMissingSome } = useTaskProjects();
  const { sm, dev, other } = projects;
  const options = useMemo(
    () =>
      buildTaskProjectOptions({ sm, dev, other }).map((option) => ({
        ...option,
        icon: <FolderKanban className="size-3.5 opacity-70" />,
      })),
    [sm, dev, other],
  );

  return (
    <>
      <ComboBox
        value={value}
        onChange={(projectKey) => onChange(projectKey ?? "")}
        options={options}
        isLoading={isLoading}
        disabled={disabled}
        placeholder="Select a project"
        listTitle="Select a project"
        emptyMessage="No active projects found."
        noMatchMessage="No matching projects."
        mode="value"
      />
      {isMissingSome ? (
        <p className="mt-1 text-xs text-destructive">Some projects could not be loaded. Close this and try again.</p>
      ) : null}
    </>
  );
}

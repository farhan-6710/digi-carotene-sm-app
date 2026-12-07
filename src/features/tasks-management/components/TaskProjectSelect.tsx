import { FolderKanban } from "lucide-react";

import { parseProjectKey } from "@/features/sm-projects/utils/projectKindUtils";
import { useTaskProjectOptions } from "@/features/tasks-management/hooks/useTaskProjectOptions";
import type { TaskProjectSelectProps } from "@/features/tasks-management/types/taskSelects";
import { ComboBox } from "@/shared/components/ComboBox";

export function TaskProjectSelect({
  value,
  onChange,
  disabled = false,
  preload = false,
}: TaskProjectSelectProps) {
  const { options, isLoading, resolveClientId, handleOpenChange } = useTaskProjectOptions(preload);

  return (
    <ComboBox
      value={value}
      onChange={(projectKey) => {
        if (!parseProjectKey(projectKey)) {
          onChange({ projectKey: "", clientId: null });
          return;
        }
        onChange({ projectKey, clientId: resolveClientId(projectKey) });
      }}
      options={options.map((option) => ({
        ...option,
        icon: <FolderKanban className="size-3.5 opacity-70" />,
      }))}
      isLoading={isLoading}
      disabled={disabled}
      placeholder="Select a project"
      listTitle="Select a project"
      emptyMessage="No active projects found."
      noMatchMessage="No matching projects."
      mode="value"
      onOpenChange={handleOpenChange}
    />
  );
}

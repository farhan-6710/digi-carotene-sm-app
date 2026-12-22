import { FolderKanban } from "lucide-react";

import { parseProjectKey } from "@/utils/projects/projectKindUtils";
import { useTaskProjectOptions } from "@/hooks/tasks/useTaskProjectOptions";
import { ComboBox } from "@/components/shared/ComboBox";

export function TaskProjectSelect({
  value,
  onChange,
  disabled = false,
  preload = false,
}) {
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

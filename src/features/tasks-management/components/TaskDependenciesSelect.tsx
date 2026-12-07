import type { TaskDependenciesSelectProps } from "@/features/tasks-management/types/taskSelects";
import { useTaskPeopleOptions } from "@/features/tasks-management/hooks/useTaskPeopleOptions";
import { parseTaskAssignee } from "@/features/tasks-management/utils/taskAssigneeUtils";
import { MultiSelect } from "@/shared/components/MultiSelect";

export function TaskDependenciesSelect({
  value,
  onChange,
  allowedMemberIds,
  allowedClientId,
  excludeKeys = [],
  disabled = false,
  preload = false,
}: TaskDependenciesSelectProps) {
  const { options, isLoading, hasScope, handleOpenChange } = useTaskPeopleOptions({
    allowedMemberIds,
    allowedClientId,
    value,
    preload,
  });

  const handleChange = (keys: string[]) => {
    // V1: at most one client dependency (single DB column).
    let clientKey: string | null = null;
    const teamKeys: string[] = [];
    for (const key of keys) {
      const parsed = parseTaskAssignee(key);
      if (!parsed) continue;
      if (parsed.kind === "team") {
        teamKeys.push(key);
      } else {
        clientKey = key;
      }
    }
    onChange(clientKey ? [...teamKeys, clientKey] : teamKeys);
  };

  return (
    <MultiSelect
      value={value}
      onChange={handleChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled || !hasScope}
      label="Dependencies"
      placeholder={
        hasScope
          ? "Add project teammates or client"
          : "Select a project first"
      }
      emptyMessage={
        hasScope
          ? "No project teammates or client available."
          : "Select a project first."
      }
      excludeValues={excludeKeys}
      onOpenChange={handleOpenChange}
    />
  );
}

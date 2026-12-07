import type { TaskAssigneesSelectProps } from "@/features/tasks-management/types/taskSelects";
import { useTaskPeopleOptions } from "@/features/tasks-management/hooks/useTaskPeopleOptions";
import { MultiSelect } from "@/shared/components/MultiSelect";

export function TaskAssigneesSelect({
  value,
  onChange,
  allowedMemberIds,
  allowedClientId = null,
  allowedClientIds = [],
  excludeKeys = [],
  disabled = false,
  preload = false,
}: TaskAssigneesSelectProps) {
  const { options, isLoading, hasScope, handleOpenChange } = useTaskPeopleOptions({
    allowedMemberIds,
    allowedClientId,
    allowedClientIds,
    value,
    preload,
  });

  return (
    <MultiSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled || !hasScope}
      label="Assign to"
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

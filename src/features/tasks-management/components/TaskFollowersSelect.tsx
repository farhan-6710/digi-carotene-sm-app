import type { TaskFollowersSelectProps } from "@/features/tasks-management/types/taskSelects";
import { useTaskPeopleOptions } from "@/features/tasks-management/hooks/useTaskPeopleOptions";
import { MultiSelect } from "@/shared/components/MultiSelect";

export function TaskFollowersSelect({
  value,
  onChange,
  allowedMemberIds,
  excludeKeys = [],
  disabled = false,
  preload = false,
}: TaskFollowersSelectProps) {
  const { options, isLoading, hasScope, handleOpenChange } = useTaskPeopleOptions({
    allowedMemberIds,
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
      label="Followers"
      placeholder={
        hasScope
          ? "Add project teammates"
          : "Select a project first"
      }
      emptyMessage={
        hasScope
          ? "No project teammates available."
          : "Select a project first."
      }
      excludeValues={excludeKeys}
      onOpenChange={handleOpenChange}
    />
  );
}

import { useTaskPeopleOptions } from "@/hooks/tasks/useTaskPeopleOptions";
import { MultiSelect } from "@/components/shared/MultiSelect";

export function TaskFollowersSelect({
  value,
  onChange,
  allowedMemberIds,
  excludeKeys = [],
  disabled = false,
  preload = false,
}) {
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

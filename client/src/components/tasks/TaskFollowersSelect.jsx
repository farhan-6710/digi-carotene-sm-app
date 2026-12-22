import { MultiSelect } from "@/components/shared/MultiSelect";
import { useTaskPeopleOptions } from "@/hooks/tasks/useTaskPeopleOptions";

// Picks who follows a task, from the teammates on its project
export function TaskFollowersSelect({ value, onChange, allowedMemberIds, excludeKeys = [], disabled = false }) {
  const { options, isLoading, hasProject, emptyMessage } = useTaskPeopleOptions({ allowedMemberIds, value });

  return (
    <MultiSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled || !hasProject}
      label="Followers"
      placeholder={hasProject ? "Add project teammates" : "Select a project first"}
      emptyMessage={emptyMessage}
      excludeValues={excludeKeys}
    />
  );
}

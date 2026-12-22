import { MultiSelect } from "@/components/shared/MultiSelect";
import { useTaskPeopleOptions } from "@/hooks/tasks/useTaskPeopleOptions";

// Picks who does a task, from the teammates on its project
export function TaskAssigneesSelect({ value, onChange, allowedMemberIds, excludeKeys = [], disabled = false }) {
  const { options, isLoading, hasProject, emptyMessage } = useTaskPeopleOptions({ allowedMemberIds, value });

  return (
    <MultiSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled || !hasProject}
      label="Assign to"
      placeholder={hasProject ? "Add project teammates" : "Select a project first"}
      emptyMessage={emptyMessage}
      excludeValues={excludeKeys}
    />
  );
}

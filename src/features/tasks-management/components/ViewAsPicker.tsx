import type { ViewAsPickerProps } from "@/features/tasks-management/types/myTasks";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { FilterSelect } from "@/shared/components/FilterSelect";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

/** Admins and managers: whose tasks My Tasks shows. */
export function ViewAsPicker({ value, selfId, onChange }: ViewAsPickerProps) {
  const { items, isLoading } = useLazyEntityList(fetchTeamMembers, { preload: true });
  const names = new Map(items.map((member) => [member.id, member.member_name]));
  const ids = value && !names.has(value) ? [value, ...names.keys()] : [...names.keys()];

  return (
    <FilterSelect
      label="View tasks of"
      value={value}
      options={ids}
      optionLabel={(id) => `Viewing: ${id === selfId ? "Me" : (names.get(id) ?? "…")}`}
      onChange={(id) => onChange(id === selfId ? "" : id)}
      isActive={value !== selfId}
      disabled={isLoading}
    />
  );
}

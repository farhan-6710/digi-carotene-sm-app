import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

// For who may read all tasks: whose tasks My Tasks shows
export function ViewAsPicker({ value, selfId, onChange }) {
  const members = usePickerOptions(QUERY_KEYS.TEAM_MEMBERS, fetchTeamMembers);
  const names = new Map(members.items.map((member) => [member.id, member.member_name]));
  const ids = names.has(value) ? [...names.keys()] : [value, ...names.keys()];

  return (
    <FilterSelect
      hasNameInside
      size="default"
      label="Viewing"
      value={value}
      options={ids.map((id) => ({ value: id, label: id === selfId ? "Me" : (names.get(id) ?? "…") }))}
      onChange={(id) => onChange(id === selfId ? "" : id)}
      defaultValue={selfId}
      onOpenChange={members.onOpenChange}
      disabled={members.isLoading}
    />
  );
}

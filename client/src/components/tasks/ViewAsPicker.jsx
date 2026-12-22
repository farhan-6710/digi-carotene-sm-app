import { useQuery } from "@tanstack/react-query";

import { FilterSelect } from "@/components/shared/FilterSelect";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

/** Admins and managers: whose tasks My Tasks shows. */
export function ViewAsPicker({ value, selfId, onChange }) {
  // Fetch the teammates using the team members API
  const membersQuery = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });
  const names = new Map((membersQuery.data ?? []).map((member) => [member.id, member.member_name]));
  const ids = names.has(value) ? [...names.keys()] : [value, ...names.keys()];

  return (
    <FilterSelect
      label="View tasks of"
      value={value}
      options={ids}
      optionLabel={(id) => `Viewing: ${id === selfId ? "Me" : (names.get(id) ?? "…")}`}
      onChange={(id) => onChange(id === selfId ? "" : id)}
      isActive={value !== selfId}
      disabled={membersQuery.isPending}
    />
  );
}

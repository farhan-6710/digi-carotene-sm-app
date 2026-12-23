import { FilterMenu } from "@/components/shared/FilterMenu";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { ME_FILTER_VALUE, NO_REVIEWER_VALUE } from "@/constants/tasks/taskFilters";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

// The filters of the people of a task: who does it, who reviews it and who raised it
export function TaskPeopleFilters({ filters, onChange, hasAssignee }) {
  const { teamMemberId } = useAuth();
  const members = usePickerOptions(QUERY_KEYS.TEAM_MEMBERS, fetchTeamMembers);
  // "Me" comes first, so leave the own name out
  const others = members.items.filter((member) => member.id !== teamMemberId);
  const people = [
    { value: ME_FILTER_VALUE, label: "Me" },
    ...others.map((member) => ({ value: member.id, label: member.member_name })),
  ];

  return (
    <>
      {hasAssignee ? (
        <FilterMenu
          label="Who does it"
          options={people}
          value={filters.assignees}
          onChange={(assignees) => onChange({ ...filters, assignees })}
          onOpenChange={members.onOpenChange}
        />
      ) : null}
      <FilterMenu
        label="Reviewer"
        options={[{ value: NO_REVIEWER_VALUE, label: "No reviewer" }, ...people]}
        value={filters.reviewers}
        onChange={(reviewers) => onChange({ ...filters, reviewers })}
        onOpenChange={members.onOpenChange}
      />
      <FilterMenu
        label="Raised by"
        options={people}
        value={filters.raisedBy}
        onChange={(raisedBy) => onChange({ ...filters, raisedBy })}
        onOpenChange={members.onOpenChange}
      />
    </>
  );
}

import { FilterSelect } from "@/components/shared/FilterSelect";
import { SCOPE_ALL, SCOPE_ME } from "@/constants/follow-ups/followUps";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";

// Whose follow-ups to show. scope: "me", "all" or the id of a member
export function FollowUpsOwnerFilter({ scope, onChange, disabled }) {
  const { teamMemberId } = useAuth();
  const { ownerOptions, memberName, isLoading } = useCrmMembers();
  const people = [
    { value: SCOPE_ME, label: "Me" },
    { value: SCOPE_ALL, label: "Everyone" },
    ...ownerOptions.filter((option) => option.value !== teamMemberId),
  ];
  // Someone who left the team can still be in the address or in the settings
  const isListed = people.some((option) => option.value === scope);
  const options = isListed ? people : [...people, { value: scope, label: memberName(scope) }];

  return <FilterSelect label="Owner" value={scope} options={options} onChange={onChange} disabled={disabled || isLoading} />;
}

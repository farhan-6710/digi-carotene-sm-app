import { ComboBox } from "@/components/shared/ComboBox";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

// Picks one person of the team
export function TeamMemberSelect({ value, onChange, placeholder, openDownward }) {
  const members = usePickerOptions(QUERY_KEYS.TEAM_MEMBERS, fetchTeamMembers);

  return (
    <ComboBox
      value={value}
      onChange={onChange}
      options={members.items.map((member) => ({ value: member.id, label: member.member_name }))}
      isLoading={members.isLoading}
      placeholder={placeholder}
      listTitle={placeholder}
      emptyMessage={members.isLoadingError ? "The team could not be loaded." : undefined}
      mode="value"
      openDownward={openDownward}
      onOpenChange={members.onOpenChange}
    />
  );
}

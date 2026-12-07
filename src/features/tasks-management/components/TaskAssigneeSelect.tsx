import { UserRound } from "lucide-react";
import { useMemo } from "react";

import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { ComboBox } from "@/shared/components/ComboBox";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

type TaskAssigneeSelectProps = {
  value: string;
  onChange: (memberId: string) => void;
  disabled?: boolean;
  preload?: boolean;
};

export function TaskAssigneeSelect({
  value,
  onChange,
  disabled = false,
  preload = false,
}: TaskAssigneeSelectProps) {
  const { items: members, isLoading, handleOpenChange } = useLazyEntityList(
    fetchTeamMembers,
    { preload },
  );

  const options = useMemo(
    () =>
      members.map((member) => ({
        value: member.id,
        label: member.member_name,
        icon: <UserRound className="size-3.5 opacity-70" />,
      })),
    [members],
  );

  return (
    <ComboBox
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled}
      placeholder="Assign to"
      listTitle="Assign to teammate"
      emptyMessage="No team members found."
      noMatchMessage="No matching team members."
      mode="value"
      onOpenChange={handleOpenChange}
    />
  );
}

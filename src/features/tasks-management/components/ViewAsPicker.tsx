import type { ViewAsPickerProps } from "@/features/tasks-management/types/myTasks";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { ComboBox } from "@/shared/components/ComboBox";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

export function ViewAsPicker({ value, onChange }: ViewAsPickerProps) {
  const { items } = useLazyEntityList(fetchTeamMembers, { preload: true });

  return (
    <div className="w-full sm:w-56">
      <ComboBox
        value={value}
        onChange={(next) => onChange(next ?? "")}
        options={items.map((member) => ({ value: member.id, label: member.member_name }))}
        placeholder="View as"
        listTitle="View tasks of"
        mode="value"
      />
    </div>
  );
}

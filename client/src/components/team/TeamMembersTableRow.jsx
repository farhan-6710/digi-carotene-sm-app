import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { buildTeamMemberDetailPath } from "@/constants/routes/teamMembersRoutes";
import { cn } from "@/lib/utils";
import { isFlaggedAdmin } from "@/utils/team/adminSecurityUtils";
import { getRoleName } from "@/utils/team/teamMemberDisplayUtils";

// One team member in the list. A click opens the team member. isAdmin: the person looking may change the team
export function TeamMembersTableRow({ member, gridClass, isAdmin, isSelected, onToggleSelect }) {
  return (
    <DataTableRow
      to={buildTeamMemberDetailPath(member.id)}
      className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", gridClass)}
    >
      {isAdmin ? (
        <RowCheckbox
          checked={isSelected}
          onCheckedChange={onToggleSelect}
          ariaLabel={`Select ${member.member_name}`}
        />
      ) : null}
      <div>
        <div className="flex items-center gap-3">
          <PersonAvatar name={member.member_name} />
          <div className="min-w-0">
            <span className="block font-semibold">{member.member_name}</span>
            <span className="block text-xs font-normal wrap-anywhere text-muted-foreground">{member.email}</span>
          </div>
        </div>
      </div>
      <div>
        <span className="block">{getRoleName(member.role)}</span>
        {!member.role && isAdmin ? <span className="block text-xs text-attention-text">Give them a role</span> : null}
        {member.on_leave ? <span className="block text-xs text-muted-foreground">On leave</span> : null}
        {isFlaggedAdmin(member) ? (
          <span className="block text-xs text-attention-text">No company email</span>
        ) : null}
      </div>
      <div>{member.mobile_number || <EmptyCell />}</div>
    </DataTableRow>
  );
}

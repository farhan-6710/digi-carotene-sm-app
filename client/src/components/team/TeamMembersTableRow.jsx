import {
  teamMemberRoleBadgeClass,
  teamMemberRoleLabel,
} from "@/constants/team/teamMemberRoles";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { stopRowClick } from "@/utils/shared/stopRowClick";
import { cn } from "@/lib/utils";
import { buildTeamMemberDetailPath } from "@/constants/routes/teamMembersRoutes";
import {
  TEAM_DIRECTORY_BULK_ROW_GRID_CLASS,
  TEAM_DIRECTORY_ROW_GRID_CLASS,
} from "@/constants/team/teamDirectory";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { ShieldAlert } from "lucide-react";
import { isFlaggedAdmin } from "@/utils/team/adminSecurityUtils";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { RowEditButton } from "@/components/shared/RowEditButton";

export function TeamMembersTableRow({
  member,
  canEdit,
  canDelete = false,
  selected = false,
  onToggleSelect,
  onEditMember,
}) {
  return (
    <DataTableRow
      to={buildTeamMemberDetailPath(member.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete
          ? TEAM_DIRECTORY_BULK_ROW_GRID_CLASS
          : TEAM_DIRECTORY_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
        <RowCheckbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(member.id)}
          ariaLabel={`Select ${member.member_name}`}
        />
      ) : null}
      <div className="text-sm font-medium text-foreground">
        {member.member_name}
      </div>

      <div className="text-sm text-muted-foreground">
        <a
          href={`mailto:${member.email}`}
          className="text-primary hover:underline"
          onClick={stopRowClick}
        >
          {member.email}
        </a>
      </div>

      <div className="text-sm text-muted-foreground">
        {member.mobile_number || (
          <EmptyCell />
        )}
      </div>

      <div className="flex flex-wrap gap-1 text-sm text-muted-foreground">
        <span
          className={cn(
            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
            teamMemberRoleBadgeClass(member.team_role),
          )}
        >
          {teamMemberRoleLabel(member.team_role)}
        </span>
        {member.on_leave ? (
          <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold">
            On leave
          </span>
        ) : null}
        {isFlaggedAdmin(member) ? (
          <span
            className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300"
            title="Admin email is not on the company domain"
          >
            <ShieldAlert className="size-3" />
            Email domain
          </span>
        ) : null}
      </div>

      <div className="flex justify-end gap-2 text-right">
        {canEdit ? (
          <RowEditButton label="Edit" onClick={() => onEditMember(member)} />
        ) : null}
      </div>
    </DataTableRow>
  );
}

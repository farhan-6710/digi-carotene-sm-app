import {
  teamMemberRoleBadgeClass,
  teamMemberRoleLabel,
} from "@/features/team-management/constants/teamMemberRoles";
import type { TeamMembersTableRowProps } from "@/features/team-management/types/components";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { stopDirectoryRowNav } from "@/shared/utils/directoryTableRow";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { buildTeamMemberDetailPath } from "@/features/team-management/constants/routes";
import {
  TEAM_DIRECTORY_BULK_ROW_GRID_CLASS,
  TEAM_DIRECTORY_ROW_GRID_CLASS,
} from "@/features/team-management/constants/teamDirectory";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { Pencil, ShieldAlert } from "lucide-react";
import { isFlaggedAdmin } from "@/features/team-management/utils/adminSecurityUtils";

export function TeamMembersTableRow({
  member,
  canEdit,
  canDelete = false,
  selected = false,
  onToggleSelect,
  onEditMember,
}: TeamMembersTableRowProps) {
  return (
    <DirectoryTableRow
      to={buildTeamMemberDetailPath(member.id)}
      className={cn(
        "grid items-center gap-2 px-6 py-4 sm:gap-4",
        canDelete
          ? TEAM_DIRECTORY_BULK_ROW_GRID_CLASS
          : TEAM_DIRECTORY_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
        <DirectoryBulkCheckbox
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
          onClick={stopDirectoryRowNav}
        >
          {member.email}
        </a>
      </div>

      <div className="text-sm text-muted-foreground">
        {member.mobile_number || (
          <span className="text-muted-foreground/50">—</span>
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
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={(event) => {
              stopDirectoryRowNav(event);
              onEditMember(member);
            }}
          >
            <Pencil className="size-3.5" />
            <span className="sr-only">Edit</span>
          </Button>
        ) : null}
      </div>
    </DirectoryTableRow>
  );
}

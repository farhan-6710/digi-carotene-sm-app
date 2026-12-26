import { Trash2 } from "lucide-react";
import { Link } from "react-router";

import { RowEditButton } from "@/components/shared/RowEditButton";
import { Button } from "@/components/ui/button";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";
import { cn } from "@/lib/utils";
import { describeRole } from "@/utils/roles/rolePermissions";

// One role in the list: its name, who has it, what it opens, and the buttons. The Admin role has none
export function RolesTableRow({ role, gridClass, onEdit, onDelete }) {
  return (
    <div className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", gridClass)}>
      <div className="font-semibold wrap-anywhere">{role.name}</div>
      <div>
        {role.member_count === 0 ? (
          <span className="text-muted-foreground">Nobody</span>
        ) : (
          <Link to={`${TEAM_PATH}?role=${role.id}`} className="underline decoration-1 underline-offset-4 hover:decoration-2">
            {role.member_count} {role.member_count === 1 ? "person" : "people"}
          </Link>
        )}
      </div>
      <div className="text-muted-foreground max-md:basis-full!">
        {describeRole(role)}
        {role.is_admin ? " This role always stays as it is." : null}
      </div>
      <div className="flex justify-end">
        {role.is_admin ? null : (
          <>
            <RowEditButton label={`Edit ${role.name}`} onClick={onEdit} />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${role.name}`}
              className="text-muted-foreground hover:text-destructive"
              onClick={onDelete}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

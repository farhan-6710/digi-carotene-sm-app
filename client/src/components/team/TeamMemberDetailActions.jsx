import { useState } from "react";
import { ListTodo, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router";

import { DeleteTeamMemberDialog } from "@/components/team/DeleteTeamMemberDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { VIEW_AS_PARAM } from "@/constants/tasks/taskFilters";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// The buttons at the top of the team member page: their tasks, Edit, and the "More" menu with Delete
export function TeamMemberDetailActions({ member, onEdit, onDeleted }) {
  const { role, can } = usePermissions();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      {isAdminOrManagerRole(role) ? (
        <Button asChild variant="outline">
          <Link to={`${TASKS_PATH}?${VIEW_AS_PARAM}=${member.id}`}>
            <ListTodo aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Tasks</span>
          </Link>
        </Button>
      ) : null}
      {can("team.update") ? (
        <Button type="button" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          Edit
        </Button>
      ) : null}
      {can("team.delete") ? (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline">
                <MoreHorizontal aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">More</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem className="text-destructive" onSelect={() => setIsDeleteOpen(true)}>
                <Trash2 className="size-4" aria-hidden="true" />
                Delete team member
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DeleteTeamMemberDialog
            member={member}
            open={isDeleteOpen}
            onOpenChange={setIsDeleteOpen}
            onDeleted={onDeleted}
          />
        </>
      ) : null}
    </>
  );
}

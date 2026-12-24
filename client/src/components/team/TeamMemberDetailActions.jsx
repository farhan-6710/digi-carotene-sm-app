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

// The buttons at the top of the team member page: their tasks, Edit, and the "More" menu with Delete.
// On a phone the tasks are in the "More" menu, so a long name keeps its room
export function TeamMemberDetailActions({ member, onEdit, onDeleted }) {
  const { role, can } = usePermissions();
  const canSeeTasks = isAdminOrManagerRole(role);
  const canDelete = can("team.delete");
  const tasksPath = `${TASKS_PATH}?${VIEW_AS_PARAM}=${member.id}`;
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      {canSeeTasks ? (
        <Button asChild variant="outline" className="max-sm:hidden">
          <Link to={tasksPath}>
            <ListTodo aria-hidden="true" />
            Tasks
          </Link>
        </Button>
      ) : null}
      {can("team.update") ? (
        <Button type="button" variant="outline" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Edit</span>
        </Button>
      ) : null}
      {canSeeTasks || canDelete ? (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" className={canDelete ? undefined : "sm:hidden"}>
                <MoreHorizontal aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">More</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {canSeeTasks ? (
                <DropdownMenuItem asChild className="sm:hidden">
                  <Link to={tasksPath}>
                    <ListTodo className="size-4" aria-hidden="true" />
                    Tasks
                  </Link>
                </DropdownMenuItem>
              ) : null}
              {canDelete ? (
                <DropdownMenuItem className="text-destructive" onSelect={() => setIsDeleteOpen(true)}>
                  <Trash2 className="size-4" aria-hidden="true" />
                  Delete team member
                </DropdownMenuItem>
              ) : null}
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

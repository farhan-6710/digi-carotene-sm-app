import { useState } from "react";
import { ListTodo, Mail, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router";

import { MoreMenu } from "@/components/shared/MoreMenu";
import { DeleteTeamMemberDialog } from "@/components/team/DeleteTeamMemberDialog";
import { InviteTeamMemberDialog } from "@/components/team/InviteTeamMemberDialog";
import { Button } from "@/components/ui/button";
import { usePermission } from "@/hooks/shared/usePermission";
import { buildMemberTasksPath } from "@/utils/team/teamMemberWorkload";

// The buttons at the top of the team member page: their tasks, Edit, and then Invite and Delete.
// On a phone they are only icons, so a long name keeps its room
export function TeamMemberDetailActions({ member, onEdit, onDeleted }) {
  const { isAdmin, getScope } = usePermission();
  const canSeeTasks = getScope("tasks.read") === "all";
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      {canSeeTasks ? (
        <Button asChild variant="outline">
          <Link to={buildMemberTasksPath(member.id)}>
            <ListTodo aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Tasks</span>
          </Link>
        </Button>
      ) : null}
      {isAdmin ? (
        <Button type="button" variant="outline" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Edit</span>
        </Button>
      ) : null}
      <MoreMenu
        actions={[
          isAdmin ? { label: "Invite to portal", Icon: Mail, onSelect: () => setIsInviteOpen(true) } : null,
          isAdmin
            ? { label: "Delete team member", Icon: Trash2, onSelect: () => setIsDeleteOpen(true), isDelete: true }
            : null,
        ]}
      />

      <InviteTeamMemberDialog member={member} open={isInviteOpen} onOpenChange={setIsInviteOpen} />
      <DeleteTeamMemberDialog member={member} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={onDeleted} />
    </>
  );
}

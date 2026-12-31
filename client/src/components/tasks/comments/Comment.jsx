import { useRef, useState } from "react";
import { format } from "date-fns";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";

import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { CommentForm } from "@/components/tasks/comments/CommentForm";
import { CommentText } from "@/components/tasks/comments/CommentText";
import { DeleteCommentDialog } from "@/components/tasks/comments/DeleteCommentDialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/auth/useAuth";
import { useTaskAccess } from "@/hooks/tasks/useTaskAccess";
import { updateTaskComment } from "@/services/tasks/taskCommentsService";
import { skipFocusAfterClick } from "@/utils/shared/skipFocusAfterClick";

// One comment or reply: who wrote it and when, and the text. Its author can edit and delete it, who manages the
// task can delete every one
export function Comment({ comment, task, people, tasksByKey }) {
  const { teamMemberId, clientId } = useAuth();
  const { managesTask } = useTaskAccess();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const commentRef = useRef(null);

  const isMine = teamMemberId
    ? comment.author_team_member_id === teamMemberId
    : comment.author_client_id === clientId;
  const authorName = comment.author?.member_name ?? comment.author_client?.client_name ?? "Someone";

  // When the menu closes after Edit, the cursor goes to the text and not back to the menu button
  function focusAfterMenu(event) {
    if (!isEditing) return skipFocusAfterClick(event);
    event.preventDefault();
    commentRef.current.querySelector("textarea").focus();
  }

  return (
    <div ref={commentRef} className="flex gap-2.5">
      <PersonAvatar name={authorName} className="size-7" />
      <div className="min-w-0 flex-1">
        <div className="flex min-h-7 items-center gap-1">
          <p className="min-w-0 flex-1 text-xs text-muted-foreground">
            <span className="mr-1.5 text-sm font-semibold text-foreground">{isMine ? "You" : authorName}</span>
            {comment.author_client && !isMine ? "Client · " : null}
            <span className="whitespace-nowrap">{format(new Date(comment.created_at), "MMM d, h:mm a")}</span>
            {comment.edited_at ? " · edited" : null}
          </p>
          {isMine ? (
            <OwnCommentMenu
              authorName={authorName}
              onEdit={() => setIsEditing(true)}
              onDelete={() => setIsDeleteOpen(true)}
              onCloseAutoFocus={focusAfterMenu}
            />
          ) : null}
          {!isMine && managesTask(task) ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="touch-area relative text-destructive"
              aria-label={`Delete the comment of ${authorName}`}
              onClick={() => setIsDeleteOpen(true)}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          ) : null}
        </div>
        {isEditing ? (
          <CommentForm
            taskId={task.id}
            people={people}
            label="Edit your comment"
            saveLabel="Save"
            savedMessage="Comment saved."
            firstText={comment.body}
            save={(data) => updateTaskComment(comment.id, data)}
            onSaved={() => setIsEditing(false)}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <CommentText text={comment.body} names={people.map((person) => person.member_name)} tasksByKey={tasksByKey} />
        )}
      </div>
      <DeleteCommentDialog commentId={comment.id} taskId={task.id} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} />
    </div>
  );
}

// Edit and Delete for the author of the comment
function OwnCommentMenu({ authorName, onEdit, onDelete, onCloseAutoFocus }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" className="touch-area relative" aria-label={`More for the comment of ${authorName}`}>
          <Ellipsis aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onCloseAutoFocus={onCloseAutoFocus}>
        <DropdownMenuItem onSelect={onEdit}>
          <Pencil aria-hidden="true" /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem className="text-destructive" onSelect={onDelete}>
          <Trash2 aria-hidden="true" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

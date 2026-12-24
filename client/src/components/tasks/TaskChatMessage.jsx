import { format } from "date-fns";
import { Ellipsis, Pencil, Reply, Trash2 } from "lucide-react";

import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { AttachmentItem } from "@/components/tasks/AttachmentItem";
import { TaskChatMessageBody } from "@/components/tasks/TaskChatMessageBody";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// One message: who and when, the text and its files, with Reply, and Edit and Delete in a menu
export function TaskChatMessage({
  message, isMine, isEditing, isDeletedMarker = false, canDelete, participantNames, subtaskTitles, keyInfo, attachments,
  disabled = false, onReply, onEdit, onDelete,
}) {
  if (isDeletedMarker) return <p className="text-muted-foreground italic">Comment deleted</p>;

  const authorName = message.author?.member_name ?? message.author_client?.client_name ?? "Someone";

  return (
    <div data-comment-id={message.id} className={cn("flex gap-2.5 rounded-md", isEditing && "ring-2 ring-primary ring-offset-4 ring-offset-card")}>
      <PersonAvatar name={authorName} className="size-7" />
      <div className="min-w-0 flex-1">
        <div className="flex min-h-7 items-center gap-1">
          <p className="min-w-0 flex-1 text-xs text-muted-foreground">
            <span className="mr-1.5 inline-block text-sm font-semibold text-foreground">{isMine ? "You" : authorName}</span>
            {message.author_client && !isMine ? "Client · " : null}
            <span className="whitespace-nowrap">{format(new Date(message.created_at), "MMM d, h:mm a")}</span>
            {message.edited_at ? " · edited" : null}
          </p>
          {onReply ? (
            <Button type="button" variant="ghost" size="icon-sm" className="touch-area relative" disabled={disabled} onClick={onReply} title="Reply" aria-label={`Reply to ${authorName}`}>
              <Reply aria-hidden="true" />
            </Button>
          ) : null}
          {isMine || canDelete ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="icon-sm" className="touch-area relative" disabled={disabled} aria-label={`More for the comment of ${authorName}`}>
                  <Ellipsis aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {isMine ? (
                  <DropdownMenuItem onSelect={onEdit}>
                    <Pencil aria-hidden="true" /> Edit
                  </DropdownMenuItem>
                ) : null}
                {canDelete ? (
                  <DropdownMenuItem className="text-destructive" onSelect={onDelete}>
                    <Trash2 aria-hidden="true" /> Delete
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
        <TaskChatMessageBody body={message.body} participantNames={participantNames} subtaskTitles={subtaskTitles} keyInfo={keyInfo} />
        {attachments?.length > 0 ? (
          <ul className="mt-2 space-y-1.5">
            {attachments.map((item) => <AttachmentItem key={item.id} attachment={item} compact />)}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

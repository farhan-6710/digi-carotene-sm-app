import { format } from "date-fns";
import { Pencil, Reply, Trash2 } from "lucide-react";

import { AttachmentItem } from "@/features/tasks-management/components/AttachmentItem";
import { TaskChatMessageBody } from "@/features/tasks-management/components/TaskChatMessageBody";
import type { TaskChatMessageProps } from "@/features/tasks-management/types/taskChat";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function TaskChatMessage({
  message,
  isMine,
  isEditing,
  isDeletedMarker = false,
  canDelete,
  participantNames,
  subtaskTitles,
  keyInfo,
  attachments,
  disabled = false,
  onReply,
  onEdit,
  onDelete,
}: TaskChatMessageProps) {
  if (isDeletedMarker) {
    return <p className="rounded-2xl bg-muted/50 px-3.5 py-2 text-sm italic text-muted-foreground">Comment deleted</p>;
  }

  const authorLabel = isMine ? "You" : (message.author?.member_name ?? message.author_client?.client_name ?? "Someone");
  const iconBtn = cn("size-6", isMine && "text-primary-foreground/80 hover:bg-primary-foreground/15 hover:text-primary-foreground");

  return (
    <div
      data-comment-id={message.id}
      className={cn(
        "max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm sm:max-w-[85%]",
        isMine ? "ml-auto bg-primary text-primary-foreground" : "bg-muted text-foreground",
        isEditing && "ring-2 ring-primary-foreground/40",
      )}
    >
      <div className={cn("mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[11px]", isMine ? "text-primary-foreground/80" : "text-muted-foreground")}>
        <span className="font-semibold">
          {authorLabel}
          {isEditing ? " · Editing" : null}
        </span>
        <div className="flex items-center gap-1">
          <span>
            {format(new Date(message.created_at), "MMM d, h:mm a")}
            {message.edited_at ? " · edited" : null}
          </span>
          {onReply ? (
            <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} className={iconBtn} onClick={onReply} aria-label="Reply">
              <Reply className="size-3" />
            </Button>
          ) : null}
          {isMine ? (
            <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} className={iconBtn} onClick={onEdit} aria-label="Edit message">
              <Pencil className="size-3" />
            </Button>
          ) : null}
          {canDelete ? (
            <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} className={iconBtn} onClick={onDelete} aria-label="Delete message">
              <Trash2 className="size-3" />
            </Button>
          ) : null}
        </div>
      </div>
      <TaskChatMessageBody body={message.body} participantNames={participantNames} subtaskTitles={subtaskTitles} isMine={isMine} keyInfo={keyInfo} />
      {attachments && attachments.length > 0 ? (
        <ul className="mt-2 space-y-1.5">
          {attachments.map((item) => <AttachmentItem key={item.id} attachment={item} compact />)}
        </ul>
      ) : null}
    </div>
  );
}

import { Send } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TaskChatFilePicker } from "@/components/tasks/TaskChatFilePicker";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// The box to write a message, with the files to send, and Send or Save
export function TaskChatComposer({
  textareaRef,
  draft,
  placeholder,
  isEditing,
  replyingToName,
  onCancelReply,
  isSending,
  disabled,
  onDraftChange,
  onCursorChange,
  onKeyDown,
  onSend,
  onCancelEdit,
  pendingFiles = [],
  onPickFiles,
  onRemoveFile,
}) {
  return (
    <>
      {isEditing ? (
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          Editing message — Esc to cancel
        </p>
      ) : null}
      {replyingToName ? (
        <p className="mb-2 flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
          <span className="truncate">Replying to {replyingToName}</span>
          <Button type="button" variant="link" size="inline" className="text-xs" onClick={onCancelReply}>Cancel</Button>
        </p>
      ) : null}
      <textarea
        ref={textareaRef}
        value={draft}
        onChange={(e) => {
          const next = e.target.value;
          const nextCursor = e.target.selectionStart ?? next.length;
          onDraftChange(next);
          onCursorChange(next, nextCursor);
        }}
        onClick={(e) => {
          const nextCursor = e.currentTarget.selectionStart ?? 0;
          onCursorChange(draft, nextCursor);
        }}
        onKeyUp={(e) => {
          const nextCursor = e.currentTarget.selectionStart ?? 0;
          onCursorChange(draft, nextCursor);
        }}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(formFieldClassName, "max-h-32 min-h-20 resize-none")}
      />
      <div className="mt-2 flex items-center justify-end gap-2">
        {onPickFiles && onRemoveFile && !isEditing ? (
          <TaskChatFilePicker files={pendingFiles} disabled={disabled} onPick={onPickFiles} onRemove={onRemoveFile} />
        ) : null}
        {isEditing && onCancelEdit ? (
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={onCancelEdit}
          >
            Cancel
          </Button>
        ) : null}
        <Button
          type="button"
          disabled={disabled || !draft.trim()}
          onClick={onSend}
        >
          {isSending ? (
            <LoadingSpinner size="sm" className="text-current" />
          ) : (
            <Send className="size-4" />
          )}
          {isEditing ? "Save" : "Send"}
        </Button>
      </div>
    </>
  );
}

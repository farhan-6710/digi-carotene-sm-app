import { Send, X } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TaskChatFilePicker } from "@/components/tasks/TaskChatFilePicker";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// The box to write a message, in one line with the paperclip and Send. It grows with the text. Above it: what is being
// edited or answered, and the files to send
export function TaskChatComposer({
  textareaRef, draft, placeholder, isEditing, replyingToName, onCancelReply, isSending, disabled,
  onDraftChange, onCursorChange, onKeyDown, onSend, onCancelEdit, pendingFiles = [], onPickFiles, onRemoveFile,
}) {
  const canAttach = onPickFiles && onRemoveFile && !isEditing;
  const note = isEditing ? "Editing your comment" : replyingToName ? `Replying to ${replyingToName}` : null;
  const showCursor = (event) => {
    if (!disabled) onCursorChange(draft, event.currentTarget.selectionStart ?? 0);
  };

  return (
    <div className="space-y-2">
      {note ? (
        <p className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">{note}</span>
          <Button type="button" variant="link" size="inline" className="text-xs" disabled={disabled} onClick={isEditing ? onCancelEdit : onCancelReply}>
            Cancel
          </Button>
        </p>
      ) : null}
      {canAttach && pendingFiles.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {pendingFiles.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex max-w-full items-center gap-1 rounded-md border pl-2 text-xs">
              <span className="truncate">{file.name}</span>
              <Button type="button" variant="ghost" size="icon-sm" disabled={disabled} aria-label={`Remove ${file.name}`} onClick={() => onRemoveFile(index)}>
                <X aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {/* While it sends, the box is readOnly and not disabled: it keeps the keyboard focus for the next message */}
      <div className="flex items-end gap-1.5">
        {canAttach ? <TaskChatFilePicker disabled={disabled} onPick={onPickFiles} /> : null}
        <textarea
          ref={textareaRef}
          rows={1}
          aria-label={placeholder}
          value={draft}
          onChange={(event) => {
            onDraftChange(event.target.value);
            onCursorChange(event.target.value, event.target.selectionStart ?? event.target.value.length);
          }}
          onClick={showCursor}
          onKeyUp={showCursor}
          onKeyDown={disabled ? undefined : onKeyDown}
          placeholder={placeholder}
          readOnly={disabled}
          aria-disabled={disabled}
          aria-busy={isSending}
          className={cn(formFieldClassName, "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 field-sizing-content max-h-40 min-h-10 min-w-0 flex-1 resize-none")}
        />
        <Button type="button" size={isEditing ? "default" : "icon"} disabled={disabled || !draft.trim()} aria-busy={isSending} title="Send (Enter)" aria-label={isEditing ? "Save" : "Send"} onClick={onSend}>
          {isSending ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isEditing ? "Save" : null}
          {!isEditing && !isSending ? <Send aria-hidden="true" /> : null}
        </Button>
      </div>
    </div>
  );
}

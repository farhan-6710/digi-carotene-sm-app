import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { MentionList } from "@/components/tasks/comments/MentionList";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useMentionPicker } from "@/hooks/tasks/useMentionPicker";
import { cn } from "@/lib/utils";
import { findMentionedIds } from "@/utils/tasks/commentMentions";
import { showToast } from "@/utils/shared/showToast";

// The box to write a comment, a reply or a change. @ opens the people to mention, Ctrl or Cmd + Enter saves.
// save(data) calls the API. onTextChange, onSaved and onCancel are optional
export function CommentForm({
  taskId, people, label, saveLabel, savedMessage, firstText = "", save, onTextChange, onSaved, onCancel,
}) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const [text, setText] = useState(firstText);
  const textareaRef = useRef(null);

  function changeText(nextText) {
    setText(nextText);
    onTextChange?.(nextText);
  }

  const picker = useMentionPicker({
    text,
    onTextChange: changeText,
    people: people.filter((person) => person.id !== teamMemberId),
    textareaRef,
  });

  // Save the comment, then load the comments again. A failure keeps the text
  const saveMutation = useMutation({
    mutationFn: () => save({ body: text.trim(), mentioned_team_member_ids: findMentionedIds(text, people) }),
    onSuccess: async () => {
      showToast("success", savedMessage);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_COMMENTS(taskId) });
      changeText("");
      onSaved?.();
    },
    onError: (error) => showToast("error", error.message),
  });
  const canSave = text.trim() !== "" && !saveMutation.isPending;

  function handleKeyDown(event) {
    if (picker.handleListKey(event)) return;
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && canSave) saveMutation.mutate();
  }

  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSave) saveMutation.mutate();
      }}
    >
      <div className="relative">
        <textarea
          ref={textareaRef}
          rows={2}
          autoFocus={Boolean(onCancel)}
          aria-label={label}
          placeholder={label}
          value={text}
          readOnly={saveMutation.isPending}
          onChange={(event) => {
            changeText(event.target.value);
            picker.lookForMention(event.target);
          }}
          onClick={(event) => picker.lookForMention(event.currentTarget)}
          onKeyDown={handleKeyDown}
          className={cn(formFieldClassName, "mt-0 field-sizing-content max-h-60 min-h-16 resize-none")}
        />
        <MentionList options={picker.options} activeIndex={picker.activeIndex} onChoose={picker.choosePerson} />
      </div>
      <div className="flex justify-end gap-2">
        {onCancel ? (
          <Button type="button" size="sm" variant="outline" disabled={saveMutation.isPending} onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" size="sm" disabled={!canSave}>
          {saveMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {saveLabel}
        </Button>
      </div>
    </form>
  );
}

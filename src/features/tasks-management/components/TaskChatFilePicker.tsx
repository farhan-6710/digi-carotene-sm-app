import { Paperclip, X } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/shared/ui/button";

type TaskChatFilePickerProps = {
  files: File[];
  disabled: boolean;
  onPick: (files: File[]) => void;
  onRemove: (index: number) => void;
};

/** Paperclip for the comment composer, with the chosen files listed above the buttons. */
export function TaskChatFilePicker({ files, disabled, onPick, onRemove }: TaskChatFilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mr-auto flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
      <input
        ref={inputRef} type="file" multiple hidden aria-label="Attach files to this comment"
        onChange={(event) => {
          onPick(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      <Button type="button" variant="outline" size="icon" disabled={disabled} aria-label="Attach files" onClick={() => inputRef.current?.click()}>
        <Paperclip className="size-4" />
      </Button>
      {files.map((file, index) => (
        <span key={`${file.name}-${index}`} className="flex max-w-[10rem] items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs">
          <span className="truncate">{file.name}</span>
          <button type="button" disabled={disabled} aria-label={`Remove ${file.name}`} onClick={() => onRemove(index)}>
            <X className="size-3" />
          </button>
        </span>
      ))}
    </div>
  );
}

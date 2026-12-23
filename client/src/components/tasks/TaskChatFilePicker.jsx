import { Paperclip } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";

// The paperclip next to the box of a comment: chooses files to send with it
export function TaskChatFilePicker({ disabled, onPick }) {
  const inputRef = useRef(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        aria-label="Attach files to this comment"
        onChange={(event) => {
          onPick(Array.from(event.target.files));
          event.target.value = "";
        }}
      />
      <Button type="button" variant="ghost" size="icon" disabled={disabled} title="Attach files" aria-label="Attach files" onClick={() => inputRef.current?.click()}>
        <Paperclip aria-hidden="true" />
      </Button>
    </>
  );
}

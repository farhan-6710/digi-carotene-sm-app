import { useState } from "react";

import { cn } from "@/lib/utils";

// Files dropped anywhere on what is inside are passed on. It gets a ring while files are held over it
export function FileDropZone({ onFiles, disabled, children }) {
  const [isOver, setIsOver] = useState(false);

  // Something else that is dragged, such as a checklist item, is left alone
  const hasFiles = (event) => event.dataTransfer.types.includes("Files");

  return (
    <div
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setIsOver(!disabled);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setIsOver(false);
        if (!disabled && event.dataTransfer.files.length > 0) onFiles(Array.from(event.dataTransfer.files));
      }}
      className={cn("rounded-xl", isOver && "ring-2 ring-primary")}
    >
      {children}
    </div>
  );
}

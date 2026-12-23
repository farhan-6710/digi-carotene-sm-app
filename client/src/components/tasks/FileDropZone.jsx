import { Upload } from "lucide-react";
import { useRef, useState } from "react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// Drop files here or use the button. Works by touch too (the button opens the file picker)
export function FileDropZone({ onFiles, isBusy = false, hint, label = "Add files" }) {
  const inputRef = useRef(null);
  const [isOver, setIsOver] = useState(false);

  const pass = (list) => {
    if (!isBusy && list && list.length > 0) onFiles(Array.from(list));
  };
  const onDrop = (event) => {
    event.preventDefault();
    setIsOver(false);
    pass(event.dataTransfer.files);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={onDrop}
      className={cn(
        "flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground",
        isOver && "border-primary bg-primary/5",
      )}
    >
      <input
        ref={inputRef} type="file" multiple hidden aria-label={label}
        onChange={(event) => {
          pass(event.target.files);
          event.target.value = "";
        }}
      />
      <Button type="button" variant="outline" size="sm" disabled={isBusy} onClick={() => inputRef.current?.click()}>
        {isBusy ? <LoadingSpinner size="sm" className="mr-2 text-current" /> : <Upload className="mr-2 size-4" />}
        {isBusy ? "Uploading..." : label}
      </Button>
      <span>{hint ?? "or drop files here"}</span>
    </div>
  );
}

import { Upload } from "lucide-react";
import { useRef } from "react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";

// Opens the file window of the device, for one or more files
export function AddFilesButton({ onFiles, isUploading }) {
  const inputRef = useRef(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        aria-label="Add files"
        onChange={(event) => {
          const files = Array.from(event.target.files);
          event.target.value = "";
          if (files.length > 0) onFiles(files);
        }}
      />
      <Button type="button" variant="outline" size="sm" className="shrink-0" disabled={isUploading} aria-busy={isUploading} onClick={() => inputRef.current?.click()}>
        {isUploading ? <LoadingSpinner size="sm" className="text-current" /> : <Upload aria-hidden="true" />}
        {isUploading ? "Uploading…" : "Add files"}
      </Button>
    </>
  );
}

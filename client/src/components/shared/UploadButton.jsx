import { useRef } from "react";
import { Upload } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";

// A button that opens the file picker of the device. onPick gets the chosen files as a list. accept: what may be picked.
// Other props go to the button
export function UploadButton({ label, accept, multiple = false, isUploading, onPick, disabled, ...buttonProps }) {
  const inputRef = useRef(null);

  function pickFiles(event) {
    const files = [...event.target.files];
    event.target.value = ""; // so that the same file can be picked again
    if (files.length > 0) onPick(files);
  }

  return (
    <>
      <Button type="button" {...buttonProps} disabled={disabled || isUploading} onClick={() => inputRef.current.click()}>
        {isUploading ? <LoadingSpinner size="sm" className="text-current" /> : <Upload aria-hidden="true" />}
        {isUploading ? "Uploading…" : label}
      </Button>
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} aria-label={label} className="hidden" onChange={pickFiles} />
    </>
  );
}

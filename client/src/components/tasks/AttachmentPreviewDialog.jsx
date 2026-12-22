import { useAttachmentUrl } from "@/hooks/tasks/useAttachmentUrl";
import { fileKind } from "@/utils/tasks/attachmentFiles";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

/** Shows an image, PDF or video from a short-lived link. */
export function AttachmentPreviewDialog({ attachment, open, onOpenChange }) {
  const { url, isLoading, error } = useAttachmentUrl(attachment.storage_path, open);
  const kind = fileKind(attachment.mime_type, attachment.file_name);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[min(100vw-1rem,60rem)]! gap-2 p-3 sm:max-w-[min(100vw-2rem,60rem)]!">
        <DialogTitle className="truncate pr-8 text-sm">{attachment.file_name}</DialogTitle>
        <DialogDescription className="sr-only">Preview of {attachment.file_name}</DialogDescription>
        {isLoading ? <LoadingSpinner /> : null}
        {error ? <p className="text-sm text-destructive">Could not open the file.</p> : null}
        {url && kind === "image" ? <img src={url} alt={attachment.file_name} className="max-h-[75vh] w-full rounded-lg object-contain" /> : null}
        {url && kind === "pdf" ? <iframe src={url} title={attachment.file_name} className="h-[75vh] w-full rounded-lg border-0" /> : null}
        {url && kind === "video" ? <video src={url} controls className="max-h-[75vh] w-full rounded-lg bg-black" /> : null}
      </DialogContent>
    </Dialog>
  );
}

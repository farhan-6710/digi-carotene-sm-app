import { useQuery } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { ATTACHMENT_LINK_FRESH_MS } from "@/constants/tasks/attachments";
import { fetchAttachmentLink } from "@/services/tasks/taskAttachmentsService";
import { fileKind } from "@/utils/tasks/attachmentFiles";

// Shows an image, PDF or video from a short-lived link
export function AttachmentPreviewDialog({ attachment, open, onOpenChange }) {
  // Fetch the link, unless there is one that still works. An old one is not shown while the new one loads
  const { data, isFetching, isError } = useQuery({
    queryKey: QUERY_KEYS.ATTACHMENT_LINK(attachment.id),
    queryFn: () => fetchAttachmentLink(attachment.id),
    enabled: open,
    staleTime: ATTACHMENT_LINK_FRESH_MS,
  });
  const url = isFetching || isError ? null : data?.url;
  const kind = fileKind(attachment.mime_type, attachment.file_name);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[min(100vw-1rem,60rem)]! gap-2 p-3 sm:max-w-[min(100vw-2rem,60rem)]!">
        <DialogTitle className="truncate pr-8 text-sm">{attachment.file_name}</DialogTitle>
        <DialogDescription className="sr-only">Preview of {attachment.file_name}</DialogDescription>
        {isFetching ? <LoadingSpinner /> : null}
        {isError && !isFetching ? <p className="text-sm text-destructive">Could not open the file.</p> : null}
        {url && kind === "image" ? <img src={url} alt={attachment.file_name} className="max-h-[75vh] w-full rounded-lg object-contain" /> : null}
        {url && kind === "pdf" ? <iframe src={url} title={attachment.file_name} className="h-[75vh] w-full rounded-lg border-0" /> : null}
        {url && kind === "video" ? <video src={url} controls className="max-h-[75vh] w-full rounded-lg bg-black" /> : null}
      </DialogContent>
    </Dialog>
  );
}

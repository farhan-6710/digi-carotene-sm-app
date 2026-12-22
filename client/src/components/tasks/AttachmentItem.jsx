import { format } from "date-fns";
import { Download, Trash2 } from "lucide-react";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

import { AttachmentPreviewDialog } from "@/components/tasks/AttachmentPreviewDialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAttachmentLink } from "@/services/tasks/taskAttachmentsService";
import { showToast } from "@/utils/shared/showToast";
import { fileKind, formatFileSize } from "@/utils/tasks/attachmentFiles";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ATTACHMENT_KIND_ICON, ATTACHMENT_LINK_FRESH_MS } from "@/constants/tasks/attachments";

/** One file: thumbnail or icon, name, size, who and when, with preview, download and delete. */
export function AttachmentItem({ attachment, canDelete = false, onDelete, isDeleting = false, compact = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const kind = fileKind(attachment.mime_type, attachment.file_name);
  const Icon = ATTACHMENT_KIND_ICON[kind];
  const canPreview = kind !== "file";

  // Fetch the link for the small picture. It is kept, so a reload of the list does not ask for it again
  const { data: link } = useQuery({
    queryKey: QUERY_KEYS.ATTACHMENT_LINK(attachment.id),
    queryFn: () => fetchAttachmentLink(attachment.id),
    enabled: kind === "image",
    staleTime: ATTACHMENT_LINK_FRESH_MS,
  });

  // Start a download with a new link
  const downloadMutation = useMutation({
    mutationFn: () => fetchAttachmentLink(attachment.id, { download: true }),
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (error) => showToast("error", error.message),
  });
  const download = () => downloadMutation.mutate();
  const open = () => (canPreview ? setIsOpen(true) : download());

  const meta = [
    formatFileSize(attachment.size_bytes),
    compact ? null : attachment.uploader?.member_name,
    compact ? null : format(new Date(attachment.created_at), "MMM d, h:mm a"),
  ].filter(Boolean).join(" · ");

  return (
    <li aria-busy={isDeleting} className={cn("flex items-center gap-2 rounded-lg border border-border bg-card p-1.5 text-foreground", isDeleting && "opacity-60")}>
      <button type="button" onClick={open} aria-label={`Open ${attachment.file_name}`}
        className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground">
        {link ? <img src={link.url} alt="" className="size-full object-cover" /> : <Icon className="size-5" />}
      </button>
      <button type="button" onClick={open} className="min-w-0 flex-1 text-left">
        <span className="block truncate text-sm font-medium">{attachment.file_name}</span>
        <span className="block truncate text-xs text-muted-foreground">{meta}</span>
      </button>
      <Button type="button" variant="ghost" size="icon-xs" aria-label={`Download ${attachment.file_name}`} onClick={download} disabled={downloadMutation.isPending}>
        <Download className="size-4" />
      </Button>
      {isDeleting ? (
        <span role="status" aria-label="Deleting" className="flex size-6 items-center justify-center"><LoadingSpinner size="sm" /></span>
      ) : null}
      {canDelete && onDelete && !isDeleting ? (
        <Button type="button" variant="ghost" size="icon-xs" aria-label={`Delete ${attachment.file_name}`} onClick={() => onDelete(attachment)}>
          <Trash2 className="size-4" />
        </Button>
      ) : null}
      {canPreview ? <AttachmentPreviewDialog attachment={attachment} open={isOpen} onOpenChange={setIsOpen} /> : null}
    </li>
  );
}

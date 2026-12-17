import { format } from "date-fns";
import { Download, Trash2 } from "lucide-react";
import { useState } from "react";
import { AttachmentPreviewDialog } from "@/features/tasks-management/components/AttachmentPreviewDialog";
import { downloadAttachment } from "@/features/tasks-management/hooks/downloadAttachment";
import { useAttachmentUrl } from "@/features/tasks-management/hooks/useAttachmentUrl";
import type { AttachmentItemProps } from "@/features/tasks-management/types/attachments";
import { fileKind, formatFileSize } from "@/features/tasks-management/utils/attachmentFiles";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ATTACHMENT_KIND_ICON } from "@/features/tasks-management/constants/attachments";

/** One file: thumbnail or icon, name, size, who and when, with preview, download and delete. */
export function AttachmentItem({ attachment, canDelete = false, onDelete, isDeleting = false, compact = false }: AttachmentItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const kind = fileKind(attachment.mime_type, attachment.file_name);
  const Icon = ATTACHMENT_KIND_ICON[kind];
  const { url } = useAttachmentUrl(attachment.storage_path, kind === "image");
  const canPreview = kind !== "file";
  const open = () => (canPreview ? setIsOpen(true) : void downloadAttachment(attachment));

  const meta = [
    formatFileSize(attachment.size_bytes),
    compact ? null : attachment.uploader?.member_name,
    compact ? null : format(new Date(attachment.created_at), "MMM d, h:mm a"),
  ].filter(Boolean).join(" · ");

  return (
    <li aria-busy={isDeleting} className={cn("flex items-center gap-2 rounded-lg border border-border bg-card p-1.5 text-foreground", isDeleting && "opacity-60")}>
      <button type="button" onClick={open} aria-label={`Open ${attachment.file_name}`}
        className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground">
        {url ? <img src={url} alt="" className="size-full object-cover" /> : <Icon className="size-5" />}
      </button>
      <button type="button" onClick={open} className="min-w-0 flex-1 text-left">
        <span className="block truncate text-sm font-medium">{attachment.file_name}</span>
        <span className="block truncate text-xs text-muted-foreground">{meta}</span>
      </button>
      <Button type="button" variant="ghost" size="icon-xs" aria-label={`Download ${attachment.file_name}`} onClick={() => void downloadAttachment(attachment)}>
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

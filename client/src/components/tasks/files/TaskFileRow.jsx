import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { Download, File, FileImage, FileText, Trash2 } from "lucide-react";

import { MoreMenu } from "@/components/shared/MoreMenu";
import { useAuth } from "@/hooks/auth/useAuth";
import { useTaskAccess } from "@/hooks/tasks/useTaskAccess";
import { fetchTaskFileLinks } from "@/services/tasks/taskFilesService";
import { showToast } from "@/utils/shared/showToast";
import { formatFileSize, getPreviewKind } from "@/utils/tasks/taskFiles";

const ICONS = { image: FileImage, pdf: FileText };

// One file: its name, size, who added it and when. A click shows a picture or PDF and downloads every other file.
// Who added it and who manages the task can delete it
export function TaskFileRow({ file, task, onPreview, onDelete }) {
  const { teamMemberId, clientId } = useAuth();
  const { managesTask } = useTaskAccess();
  const previewKind = getPreviewKind(file.file_name);
  const Icon = ICONS[previewKind] ?? File;

  const isMine = teamMemberId ? file.author_team_member_id === teamMemberId : file.author_client_id === clientId;
  const authorName = file.author?.member_name ?? file.author_client?.client_name ?? "Someone";

  // Get a new link, then let the browser download it
  const downloadMutation = useMutation({
    mutationFn: () => fetchTaskFileLinks(file.id),
    onSuccess: (links) => window.location.assign(links.download_url),
    onError: (error) => showToast("error", error.message),
  });
  const download = () => downloadMutation.mutate();

  return (
    <li className="flex items-center gap-3">
      <button
        type="button"
        onClick={previewKind ? onPreview : download}
        disabled={downloadMutation.isPending}
        className="group flex min-w-0 flex-1 items-center gap-3 rounded-md py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold wrap-anywhere group-hover:underline">{file.file_name}</span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {formatFileSize(file.size_bytes)} · {isMine ? "You" : authorName}
            {file.author_client && !isMine ? " (client)" : null} ·{" "}
            <span className="whitespace-nowrap">{format(new Date(file.created_at), "MMM d, h:mm a")}</span>
          </span>
        </span>
      </button>
      <MoreMenu
        rowName={file.file_name}
        isBusy={downloadMutation.isPending}
        actions={[
          { label: "Download", name: `Download ${file.file_name}`, Icon: Download, onSelect: download },
          isMine || managesTask(task) ? { label: "Delete", Icon: Trash2, isDelete: true, onSelect: onDelete } : null,
        ]}
      />
    </li>
  );
}

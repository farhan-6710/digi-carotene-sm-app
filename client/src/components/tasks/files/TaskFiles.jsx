import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SectionCard } from "@/components/shared/SectionCard";
import { AddTaskFilesButton } from "@/components/tasks/files/AddTaskFilesButton";
import { DeleteTaskFileDialog } from "@/components/tasks/files/DeleteTaskFileDialog";
import { TaskFilePreview } from "@/components/tasks/files/TaskFilePreview";
import { TaskFileRow } from "@/components/tasks/files/TaskFileRow";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchTaskFiles } from "@/services/tasks/taskFilesService";
import { formatFileSize } from "@/utils/tasks/taskFiles";

const FILES_PAGE_SIZE = 10;

// The files of a task or subtask, for the team and the client portal: add, look at, download and delete them.
// Everyone who can open the task may add files
export function TaskFiles({ task }) {
  const { teamMemberId } = useAuth();
  const [toPreview, setToPreview] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  // Fetch the files using the tasks API
  const filesQuery = useQuery({ queryKey: QUERY_KEYS.TASK_FILES(task.id), queryFn: () => fetchTaskFiles(task.id) });
  const { files = [], limits } = filesQuery.data ?? {};

  const whoSees = task.client_visible ? "The client can see these too." : "Only the team can see these.";
  const description = [
    filesQuery.data && files.length === 0 ? "No files yet." : null,
    teamMemberId ? whoSees : null,
    limits ? `Up to ${formatFileSize(limits.max_bytes)} each.` : null,
  ];

  // Without files the card is only one low row
  let content = null;
  if (filesQuery.isPending) content = <RowsSkeleton rows={2} />;
  if (files.length > 0) {
    content = (
      <PagedList
        isInset
        rows={files}
        pageSize={FILES_PAGE_SIZE}
        renderRow={(file) => (
          <TaskFileRow
            key={file.id}
            file={file}
            task={task}
            onPreview={() => setToPreview(file)}
            onDelete={() => setToDelete(file)}
          />
        )}
      />
    );
  }

  return (
    <>
      <SectionCard
        title="Files"
        count={files.length || undefined}
        description={description.filter(Boolean).join(" ")}
        aside={limits ? <AddTaskFilesButton taskId={task.id} fileCount={files.length} limits={limits} /> : null}
      >
        {filesQuery.isError ? (
          <>
            <ErrorBanner message={filesQuery.error.message} onRetry={() => void filesQuery.refetch()} />
            {content}
          </>
        ) : (
          content
        )}
      </SectionCard>
      <TaskFilePreview file={toPreview} onClose={() => setToPreview(null)} />
      <DeleteTaskFileDialog file={toDelete} taskId={task.id} onClose={() => setToDelete(null)} />
    </>
  );
}

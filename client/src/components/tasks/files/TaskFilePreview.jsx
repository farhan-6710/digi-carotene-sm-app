import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, ExternalLink } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTaskFileLinks } from "@/services/tasks/taskFilesService";
import { getPreviewKind } from "@/utils/tasks/taskFiles";

// Shows a picture or a PDF of a task in a popup. file: null keeps it closed
export function TaskFilePreview({ file, onClose }) {
  return (
    <Dialog open={file !== null} onOpenChange={onClose}>
      <DialogContent aria-describedby={undefined} className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="wrap-anywhere">{file?.file_name}</DialogTitle>
        </DialogHeader>
        {file ? <PreviewContent file={file} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function PreviewContent({ file }) {
  const [isBroken, setIsBroken] = useState(false);

  // Fetch new links each time it opens, because they work only for a few minutes
  const linksQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_FILE_LINKS(file.id),
    queryFn: () => fetchTaskFileLinks(file.id),
    gcTime: 0,
  });
  const links = linksQuery.data;

  if (linksQuery.isPending) {
    return (
      <LoadingSkeleton>
        <div className="h-64 rounded-md bg-muted" />
      </LoadingSkeleton>
    );
  }
  if (!links) return <ErrorBanner message={linksQuery.error.message} onRetry={() => void linksQuery.refetch()} />;

  let preview = <iframe src={links.view_url} title={file.file_name} className="h-[65dvh] w-full rounded-md border" />;
  if (getPreviewKind(file.file_name) === "image") {
    preview = (
      <img
        src={links.view_url}
        alt={file.file_name}
        onError={() => setIsBroken(true)}
        className="mx-auto max-h-[65dvh] min-h-24 max-w-full rounded-md object-contain"
      />
    );
  }

  return (
    <>
      {isBroken ? <ErrorBanner message="This picture can't be shown. Download it instead." /> : preview}
      <DialogFooter>
        {/* A phone shows only the first page of a PDF in a popup */}
        <Button asChild variant="outline">
          <a href={links.view_url} target="_blank" rel="noreferrer">
            <ExternalLink aria-hidden="true" /> Open in a new tab
          </a>
        </Button>
        <Button asChild>
          <a href={links.download_url}>
            <Download aria-hidden="true" /> Download
          </a>
        </Button>
      </DialogFooter>
    </>
  );
}

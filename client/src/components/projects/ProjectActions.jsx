import { Pencil, Trash2 } from "lucide-react";

import { MoreMenu } from "@/components/shared/MoreMenu";
import { Button } from "@/components/ui/button";

// The buttons at the top of the page of a project: Edit, the link for a guest (shareButton), and then its links and Delete.
// links: { label, to, Icon }. Without onEdit or onDelete that action is not there
export function ProjectActions({ editLabel = "Edit", onEdit, shareButton, links = [], onDelete }) {
  return (
    <>
      {onEdit ? (
        <Button type="button" variant="outline" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{editLabel}</span>
        </Button>
      ) : null}
      {shareButton}
      <MoreMenu
        actions={[
          ...links,
          onDelete ? { label: "Delete project", Icon: Trash2, onSelect: onDelete, isDelete: true } : null,
        ]}
      />
    </>
  );
}

import { MoreHorizontal, Pencil } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// The buttons at the top of the page of a project: Edit, the link for a guest (shareButton), and a "More" menu with its links and Delete.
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
      {links.length > 0 || onDelete ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline">
              <MoreHorizontal aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">More</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {links.map(({ label, to, Icon }) => (
              <DropdownMenuItem key={label} asChild>
                <Link to={to}>
                  <Icon aria-hidden="true" />
                  {label}
                </Link>
              </DropdownMenuItem>
            ))}
            {onDelete ? (
              <DropdownMenuItem onSelect={onDelete} className="text-destructive">
                Delete project
              </DropdownMenuItem>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </>
  );
}

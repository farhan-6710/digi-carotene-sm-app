import { History, MoreHorizontal, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// The Edit button of the client page, and a menu with History
export function ClientDetailActions({ canEdit, onEdit, onOpenHistory }) {
  return (
    <div className="flex items-center gap-2">
      {canEdit ? (
        <Button type="button" onClick={onEdit}>
          <Pencil className="mr-2 size-4" />
          Edit Client
        </Button>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="icon" className="size-10" aria-label="More actions">
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={onOpenHistory}>
            <History className="mr-2 size-4" />
            History
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

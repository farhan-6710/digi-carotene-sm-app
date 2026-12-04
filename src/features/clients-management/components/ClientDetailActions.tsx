import { History, MoreHorizontal, Pencil } from "lucide-react";

import type { ClientDetailActionsProps } from "@/features/clients-management/types/components";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

export function ClientDetailActions({ canEdit, onEdit, onOpenHistory }: ClientDetailActionsProps) {
  return (
    <div className="flex items-center gap-2">
      {canEdit ? (
        <Button type="button" className="rounded-full shadow-sm" onClick={onEdit}>
          <Pencil className="mr-2 size-4" />
          Edit Client
        </Button>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="icon" className="size-10 rounded-full" aria-label="More actions">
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

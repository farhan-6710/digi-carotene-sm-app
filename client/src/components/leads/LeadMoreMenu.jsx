import { Combine, Ellipsis, History, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePermissions } from "@/hooks/shared/usePermissions";

// "More" on the page of a lead. onOpen gets the name of the part to open. A converted lead can't be merged
export function LeadMoreMenu({ lead, onOpen }) {
  const { canCrm } = usePermissions();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline">
          <Ellipsis aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">More</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {!lead.converted_client_id && canCrm("mergeLeads") ? (
          <DropdownMenuItem onSelect={() => onOpen("merge")}>
            <Combine aria-hidden="true" /> Merge with another lead
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem onSelect={() => onOpen("history")}>
          <History aria-hidden="true" /> History
        </DropdownMenuItem>
        {canCrm("deleteLeads") ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onSelect={() => onOpen("delete")}>
              <Trash2 aria-hidden="true" /> Delete lead
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

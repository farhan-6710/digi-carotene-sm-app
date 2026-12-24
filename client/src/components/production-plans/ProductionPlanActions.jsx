import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { DeleteProductionPlanDialog } from "@/components/production-plans/DeleteProductionPlanDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePermissions } from "@/hooks/shared/usePermissions";

// The buttons at the top of a production plan: edit, the link for a guest, and a "More" menu with Delete.
// On a phone they are only icons beside the title
export function ProductionPlanActions({ plan, shareButton, onEdit, onDeleted }) {
  const { can } = usePermissions();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      {can("productionPlans.update") ? (
        <Button type="button" variant="outline" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Edit</span>
        </Button>
      ) : null}
      {shareButton}
      {can("productionPlans.delete") ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline">
              <MoreHorizontal aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">More</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem className="text-destructive" onSelect={() => setIsDeleteOpen(true)}>
              <Trash2 aria-hidden="true" />
              Delete plan
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      <DeleteProductionPlanDialog
        plan={plan}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={onDeleted}
      />
    </>
  );
}

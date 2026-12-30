import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, MoreHorizontal, Trash2 } from "lucide-react";

import { DeletePlanContentDialog } from "@/components/production-plans/DeletePlanContentDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createPlanContent } from "@/services/production-plans/planContentsService";
import { toContentCopy } from "@/utils/production-plans/planContentForm";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

// Duplicate and Delete of a content
export function PlanContentMoreMenu({ content, planId, onDeleted }) {
  const queryClient = useQueryClient();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Add a copy of the content to the same plan
  const copyMutation = useMutation({
    mutationFn: () => createPlanContent(planId, toContentCopy(content)),
    onSuccess: (saved) => {
      showToast("success", `"${saved.item_name}" added.`);
      return refreshProductionPlans(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="icon" aria-label="More" disabled={copyMutation.isPending}>
            <MoreHorizontal aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => copyMutation.mutate()}>
            <Copy aria-hidden="true" />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem className="text-destructive" onSelect={() => setIsDeleteOpen(true)}>
            <Trash2 aria-hidden="true" />
            Delete content
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeletePlanContentDialog
        content={content}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={onDeleted}
      />
    </>
  );
}

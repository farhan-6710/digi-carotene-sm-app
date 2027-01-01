import { ChevronLeft, ChevronRight, Pencil } from "lucide-react";

import { PlanContentApprovalButtons } from "@/components/production-plans/PlanContentApprovalButtons";
import { PlanContentApprovals } from "@/components/production-plans/PlanContentApprovals";
import { PlanContentDetails } from "@/components/production-plans/PlanContentDetails";
import { PlanContentMoreMenu } from "@/components/production-plans/PlanContentMoreMenu";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { getContentStatus, getOwnWaitingApprovals, isOpenContent, isRejected } from "@/utils/production-plans/planContentStatus";

// All details of one content in a panel, with the three approvals and what this person may do.
// onPrevious and onNext go through the contents that are in the list. They are missing at its ends
export function PlanContentSheet({ content, plan, access, place, onPrevious, onNext, onEdit, onClose }) {
  const isRejectedNow = !access.isClient && isOpenContent(content) && isRejected(content);
  const isAnswered = !access.canEditContents && !getOwnWaitingApprovals(content, access).length;

  return (
    <Sheet open onOpenChange={onClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle className="wrap-anywhere">{content.item_name}</SheetTitle>
          {/* Always room for two lines, so that the approvals stay in place when the status changes */}
          <StatusLabel
            {...getContentStatus(content, access)}
            className={cn("min-h-10 content-start", isRejectedNow && "text-destructive")}
          />
        </SheetHeader>

        {/* The keyboard starts here: the arrows scroll, and Enter can't change an approval by accident */}
        <SheetBody
          role="group"
          aria-label="Details and approvals"
          tabIndex={0}
          className="space-y-section outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
        >
          <PlanContentDetails content={content} plan={plan} />

          <PlanContentApprovals content={content} plan={plan} access={access} />
        </SheetBody>

        {access.canEditContents || access.ownApprovals.length > 0 ? (
          <SheetFooter className="mb-0 min-h-17 flex-wrap items-center py-3">
            {access.canEditContents ? (
              <div className="mr-auto flex gap-controls">
                <Button type="button" variant="outline" onClick={onEdit}>
                  <Pencil aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">Edit</span>
                </Button>
                <PlanContentMoreMenu content={content} planId={plan.id} onDeleted={onClose} />
              </div>
            ) : null}
            <PlanContentApprovalButtons content={content} access={access} />
            {isAnswered ? <p className="text-muted-foreground">Nothing waits for you here.</p> : null}
          </SheetFooter>
        ) : null}

        {/* Always at the very bottom, so that it stays in place from one content to the next */}
        <div className="flex items-center justify-between gap-2 border-t px-card py-2.5">
          <Button type="button" variant="ghost" size="sm" disabled={!onPrevious} onClick={onPrevious}>
            <ChevronLeft aria-hidden="true" />
            Previous
          </Button>
          <SheetDescription className="text-xs">{place}</SheetDescription>
          <Button type="button" variant="ghost" size="sm" disabled={!onNext} onClick={onNext}>
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

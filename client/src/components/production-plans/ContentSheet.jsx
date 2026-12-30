import { ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import { Link } from "react-router";

import { ContentApprovalButtons } from "@/components/production-plans/ContentApprovalButtons";
import { ContentApprovalRow } from "@/components/production-plans/ContentApprovalRow";
import { ContentDetails } from "@/components/production-plans/ContentDetails";
import { ContentMoreMenu } from "@/components/production-plans/ContentMoreMenu";
import { ContentNotShotButton } from "@/components/production-plans/ContentNotShotButton";
import { ContentShootButton } from "@/components/production-plans/ContentShootButton";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { APPROVALS } from "@/constants/production-plans/approvals";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { cn } from "@/lib/utils";
import { getContentStatus, getOwnWaitingApprovals, isOpenContent, isRejected } from "@/utils/production-plans/planContentStatus";

// All details of one content in a panel, with the three approvals and what this person may do.
// onPrevious and onNext go through the contents that are in the list. They are missing at its ends
export function ContentSheet({ content, plan, access, place, onPrevious, onNext, onEdit, onClose }) {
  const people = [plan.manager?.member_name, plan.shoot_incharge?.member_name, plan.clients?.client_name];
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
        <div
          role="group"
          aria-label="Details and approvals"
          tabIndex={0}
          className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
        >
          <ContentDetails content={content} plan={plan} />

          <section className="border-t pt-5">
            <h3 className="font-semibold">Approvals</h3>
            <ul className="mt-1 divide-y">
              {APPROVALS.map((approval, index) => (
                <ContentApprovalRow
                  key={approval.name}
                  content={content}
                  approval={approval}
                  personName={people[index]}
                  canChange={access.changeableApprovals.includes(approval.name)}
                  isClient={access.isClient}
                />
              ))}
            </ul>
            {/* This room stays when nothing is in it, so that an answer does not move the switches above */}
            {access.isTeam ? (
              <div className="min-h-16">
                {access.changesRejected && isRejectedNow ? (
                  <p className="mb-3 text-muted-foreground">
                    Ask what has to change and edit the content. Whoever rejected it then approves it above.
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <ContentShootButton content={content} clientId={plan.client_id} access={access} />
                  <ContentNotShotButton content={content} access={access} />
                </div>
                {access.canOpenPosts && content.moved_to_post_id ? (
                  <Button asChild variant="outline" size="sm">
                    <Link to={buildPostDetailPath(content.moved_to_post_id)}>Open post</Link>
                  </Button>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>

        {access.canEditContents || access.ownApprovals.length > 0 ? (
          <SheetFooter className="mt-0 min-h-17 flex-wrap items-center py-3">
            {access.canEditContents ? (
              <div className="mr-auto flex gap-2">
                <Button type="button" variant="outline" onClick={onEdit}>
                  <Pencil aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">Edit</span>
                </Button>
                <ContentMoreMenu content={content} planId={plan.id} onDeleted={onClose} />
              </div>
            ) : null}
            <ContentApprovalButtons content={content} access={access} />
            {isAnswered ? <p className="text-muted-foreground">Nothing waits for you here.</p> : null}
          </SheetFooter>
        ) : null}

        {/* Always at the very bottom, so that it stays in place from one content to the next */}
        <div className="flex items-center justify-between gap-2 border-t px-5 py-2.5">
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

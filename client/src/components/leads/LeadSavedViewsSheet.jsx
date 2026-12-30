import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";

import { DeleteLeadViewDialog } from "@/components/leads/DeleteLeadViewDialog";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LEAD_STATUS_STAGES } from "@/constants/leads/leadStages";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeadSavedViews } from "@/services/leads/leadSavedViewsService";

const OPEN_STAGE_PARAM = LEAD_STATUS_STAGES.active.join(",");

// The views that everybody has
const READY_MADE_VIEWS = [
  { id: "my_open", name: "My open leads", query: `owner=me&stage=${OPEN_STAGE_PARAM}` },
  { id: "new", name: "New, not contacted yet", query: "stage=new" },
  { id: "overdue", name: "Late follow-ups", query: "followUp=overdue&sort=next_follow_up&dir=asc" },
  { id: "won_month", name: "Won this month", query: "stage=won&moved=this_month" },
  { id: "lost", name: "Lost and junk", query: "stage=lost,junk" },
];

const VIEW_CLASS = "min-w-0 flex-1 cursor-pointer rounded-md px-3 py-2.5 text-left max-sm:[overflow-wrap:anywhere] sm:truncate hover:bg-muted";

// One view: a click opens it. Without onDelete it has no delete button
function SavedViewRow({ view, onOpen, onDelete }) {
  return (
    <li className="flex items-center">
      <button type="button" className={VIEW_CLASS} onClick={onOpen}>
        {view.name}
      </button>
      {onDelete ? (
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Delete the view ${view.name}`} onClick={onDelete}>
          <Trash2 aria-hidden="true" />
        </Button>
      ) : null}
    </li>
  );
}

// The ready-made views of the list and the member's own ones. A click shows the leads of that view
export function LeadSavedViewsSheet({ onApply, onClose }) {
  const [viewToDelete, setViewToDelete] = useState(null);

  // Fetch the member's own views using the saved views API
  const viewsQuery = useQuery({ queryKey: QUERY_KEYS.LEAD_SAVED_VIEWS, queryFn: fetchLeadSavedViews });

  function openView(view) {
    onApply(view.query);
    onClose();
  }

  return (
    <>
      <Sheet open onOpenChange={onClose}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Saved views</SheetTitle>
            <SheetDescription>Open a view to see your leads with its filters and order.</SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5">
            <section className="space-y-2">
              <h3 className="text-xs font-semibold text-muted-foreground">Ready-made</h3>
              <ul className="-mx-3">
                {READY_MADE_VIEWS.map((view) => (
                  <SavedViewRow key={view.id} view={view} onOpen={() => openView(view)} />
                ))}
              </ul>
            </section>
            <section className="space-y-2">
              <h3 className="text-xs font-semibold text-muted-foreground">Yours</h3>
              {viewsQuery.isPending ? <RowsSkeleton rows={2} /> : null}
              {viewsQuery.isError ? (
                <ErrorBanner message={viewsQuery.error.message} onRetry={() => void viewsQuery.refetch()} />
              ) : null}
              {viewsQuery.data?.length === 0 ? (
                <p className="text-muted-foreground">No views yet. Set some filters, then choose More, Save this view.</p>
              ) : null}
              <PagedList
                className="-mx-3"
                rows={viewsQuery.data ?? []}
                renderRow={(view) => (
                  <SavedViewRow
                    key={view.id}
                    view={view}
                    onOpen={() => openView(view)}
                    onDelete={() => setViewToDelete(view)}
                  />
                )}
              />
            </section>
          </div>
        </SheetContent>
      </Sheet>
      <DeleteLeadViewDialog view={viewToDelete} onClose={() => setViewToDelete(null)} />
    </>
  );
}

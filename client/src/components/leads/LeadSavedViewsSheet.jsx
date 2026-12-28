import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";

import { DeleteLeadViewDialog } from "@/components/leads/DeleteLeadViewDialog";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { READY_MADE_LEAD_VIEWS } from "@/constants/crm/leadViews";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchSavedViews } from "@/services/crm/crmSavedViewsService";

const VIEW_CLASS = "min-w-0 flex-1 cursor-pointer rounded-md px-3 py-2.5 text-left max-sm:[overflow-wrap:anywhere] sm:truncate hover:bg-muted";

// The ready-made views of the list and the member's own ones. A click shows the leads of that view
export function LeadSavedViewsSheet({ onApply, onClose }) {
  const [viewToDelete, setViewToDelete] = useState(null);

  // Fetch the member's own views using the saved views API
  const viewsQuery = useQuery({ queryKey: QUERY_KEYS.CRM_SAVED_VIEWS, queryFn: fetchSavedViews });

  const viewButton = (view) => (
    <button
      type="button"
      className={VIEW_CLASS}
      onClick={() => {
        onApply(view.query);
        onClose();
      }}
    >
      {view.name}
    </button>
  );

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
                {READY_MADE_LEAD_VIEWS.map((view) => (
                  <li key={view.id} className="flex">{viewButton(view)}</li>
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
                  <li key={view.id} className="flex items-center">
                    {viewButton(view)}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete the view ${view.name}`}
                      onClick={() => setViewToDelete(view)}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </li>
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

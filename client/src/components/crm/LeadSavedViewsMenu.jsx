import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, Trash2 } from "lucide-react";

import { DeleteLeadViewDialog } from "@/components/crm/DeleteLeadViewDialog";
import { SaveLeadViewDialog } from "@/components/crm/SaveLeadViewDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LEAD_SYSTEM_VIEWS } from "@/constants/crm/leadViews";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchSavedViews } from "@/services/crm/crmSavedViewsService";

const VIEWS_MESSAGE_CLASS = "px-2 py-1.5 text-xs text-muted-foreground";

// The ready-made views of the list and the member's own ones
export function LeadSavedViewsMenu({ currentQuery, onApply }) {
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [viewToDelete, setViewToDelete] = useState(null);

  // Fetch the member's own views using the saved views API
  const viewsQuery = useQuery({ queryKey: QUERY_KEYS.CRM_SAVED_VIEWS, queryFn: fetchSavedViews });
  const views = viewsQuery.data ?? [];

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg text-xs">
            <Bookmark aria-hidden="true" />
            Views
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>System views</DropdownMenuLabel>
          {LEAD_SYSTEM_VIEWS.map((view) => (
            <DropdownMenuItem key={view.id} onSelect={() => onApply(view.query)}>
              {view.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel>My views</DropdownMenuLabel>
          {viewsQuery.isPending ? <p className={VIEWS_MESSAGE_CLASS}>Loading…</p> : null}
          {viewsQuery.isLoadingError ? <p className={VIEWS_MESSAGE_CLASS}>Your views could not be loaded.</p> : null}
          {viewsQuery.isSuccess && !views.length ? <p className={VIEWS_MESSAGE_CLASS}>No saved views yet.</p> : null}
          {views.map((view) => (
            <DropdownMenuItem key={view.id} onSelect={() => onApply(view.query)} className="justify-between">
              <span className="truncate">{view.name}</span>
              <button
                type="button"
                aria-label={`Delete view ${view.name}`}
                className="rounded p-1 text-muted-foreground hover:text-destructive"
                onClick={(event) => {
                  event.stopPropagation();
                  event.preventDefault();
                  setViewToDelete(view);
                }}
              >
                <Trash2 className="size-3.5" />
              </button>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setIsSaveOpen(true)}>Save current view…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SaveLeadViewDialog query={currentQuery} open={isSaveOpen} onOpenChange={setIsSaveOpen} />
      <DeleteLeadViewDialog view={viewToDelete} onClose={() => setViewToDelete(null)} />
    </>
  );
}

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, Trash2 } from "lucide-react";
import { useSearchParams } from "react-router";

import { DeleteTaskViewDialog } from "@/components/tasks/DeleteTaskViewDialog";
import { SaveTaskViewDialog } from "@/components/tasks/SaveTaskViewDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { TASK_SYSTEM_VIEWS } from "@/constants/tasks/taskViews";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchTaskSavedViews } from "@/services/tasks/taskSavedViewsService";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { toViewQuery } from "@/utils/tasks/taskViewQuery";

const VIEWS_MESSAGE_CLASS = "px-2 py-1.5 text-xs text-muted-foreground";

// The ready-made views of the task list, the member's own ones and those that teammates share
export function TaskSavedViewsMenu() {
  const { teamMemberId, teamRole } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [viewToDelete, setViewToDelete] = useState(null);

  // Fetch the views using the task saved views API
  const viewsQuery = useQuery({ queryKey: QUERY_KEYS.TASK_SAVED_VIEWS, queryFn: fetchTaskSavedViews });
  const views = viewsQuery.data ?? [];
  const ownViews = views.filter((view) => view.team_member_id === teamMemberId);
  const sharedViews = views.filter((view) => view.team_member_id !== teamMemberId);

  // A view is the page's filters as they are in the address, so using one only changes the address
  const applyView = (query) => setSearchParams(new URLSearchParams(query), { replace: true });

  const viewItem = (view, canDelete) => (
    <DropdownMenuItem key={view.id} onSelect={() => applyView(view.query)} className="justify-between">
      <span className="truncate">
        {view.name}
        {view.shared && view.team_member_id === teamMemberId ? " · shared" : ""}
      </span>
      {canDelete ? (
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
      ) : null}
    </DropdownMenuItem>
  );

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
          {TASK_SYSTEM_VIEWS.map((view) => (
            <DropdownMenuItem key={view.id} onSelect={() => applyView(view.query)}>
              {view.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel>My views</DropdownMenuLabel>
          {viewsQuery.isPending ? <p className={VIEWS_MESSAGE_CLASS}>Loading…</p> : null}
          {viewsQuery.isLoadingError ? <p className={VIEWS_MESSAGE_CLASS}>The saved views could not be loaded.</p> : null}
          {viewsQuery.data && !ownViews.length ? <p className={VIEWS_MESSAGE_CLASS}>No saved views yet.</p> : null}
          {ownViews.map((view) => viewItem(view, true))}
          {sharedViews.length > 0 ? <DropdownMenuLabel>Shared with the team</DropdownMenuLabel> : null}
          {sharedViews.map((view) => viewItem(view, isAdminOrManagerRole(teamRole)))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setIsSaveOpen(true)}>Save current view…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SaveTaskViewDialog query={toViewQuery(searchParams)} open={isSaveOpen} onOpenChange={setIsSaveOpen} />
      <DeleteTaskViewDialog view={viewToDelete} onClose={() => setViewToDelete(null)} />
    </>
  );
}

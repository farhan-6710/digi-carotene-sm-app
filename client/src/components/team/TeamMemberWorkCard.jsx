import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Link } from "react-router";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { showToast } from "@/utils/shared/showToast";

// The projects or the plans a team member works on now, as links. rows: made by toProjectRows or toPlanRows.
// canManage: with buttons to assign more and to end one. endAssignment: ends the row with this key
export function TeamMemberWorkCard({ memberId, title, emptyMessage, assignWhat, rows, canManage, onAssign, endAssignment }) {
  const queryClient = useQueryClient();
  const [ending, setEnding] = useState(null);

  // End the assignment, then refresh the work of this team member and the projects that show them
  const endMutation = useMutation({
    mutationFn: () => endAssignment(ending.key),
    onSuccess: () => showToast("success", `Their work on "${ending.name}" has ended.`),
    onError: (error) => showToast("error", error.message),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBER_WORK(memberId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROJECTS });
      setEnding(null);
    },
  });

  return (
    <FadeIn as="section" className="raised-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
        <h2 className="section-title">
          {title} <span className="text-sm font-normal text-muted-foreground">{rows.length}</span>
        </h2>
        {canManage ? (
          <Button type="button" variant="outline" size="sm" onClick={onAssign}>
            <Plus aria-hidden="true" />
            Assign<span className="sr-only sm:not-sr-only"> {assignWhat}</span>
          </Button>
        ) : null}
      </div>

      {rows.length === 0 ? <p className="px-4 py-6 text-muted-foreground sm:px-5">{emptyMessage}</p> : null}
      <PagedList
        rows={rows}
        renderRow={(row) => (
          <li key={row.key} className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <Link to={row.to} className="font-medium wrap-anywhere hover:text-primary hover:underline">
                {row.name}
              </Link>
              <p className="text-xs wrap-anywhere text-muted-foreground">{row.detail}</p>
            </div>
            {canManage && row.canEnd ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`End work on ${row.name}`}
                onClick={() => setEnding(row)}
              >
                End
              </Button>
            ) : null}
          </li>
        )}
      />

      <ConfirmDialog
        open={ending !== null}
        onOpenChange={() => setEnding(null)}
        title="End their work here?"
        description={ending ? `They leave "${ending.name}" today. You can assign them again later.` : ""}
        confirmLabel="End work"
        confirmVariant="destructive"
        loading={endMutation.isPending}
        onConfirm={() => endMutation.mutate()}
      />
    </FadeIn>
  );
}

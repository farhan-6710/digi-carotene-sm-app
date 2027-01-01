import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, UserMinus } from "lucide-react";
import { Link } from "react-router";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { SectionCard } from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { showToast } from "@/utils/shared/showToast";

const PAGE_SIZE = 10;

// One project or plan as a link. onEnd: the End button, null for who may not end it
function WorkRow({ row, onEnd }) {
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <Link to={row.to} className="font-semibold wrap-anywhere hover:text-primary hover:underline">
          {row.name}
        </Link>
        <p className="text-xs wrap-anywhere text-muted-foreground">{row.detail}</p>
      </div>
      {onEnd ? (
        <Button type="button" variant="ghost" size="sm" aria-label={`End work on ${row.name}`} onClick={onEnd}>
          End
        </Button>
      ) : null}
    </li>
  );
}

// The projects or the plans a team member works on now, as links. rows: made by toProjectRows or toPlanRows.
// Without rows it is one low row with emptyMessage.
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
    <FadeIn>
      <SectionCard
        title={title}
        count={rows.length > 0 ? rows.length : null}
        description={rows.length === 0 ? emptyMessage : null}
        aside={
          canManage ? (
            <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={onAssign}>
              <Plus aria-hidden="true" />
              Assign<span className="sr-only sm:not-sr-only"> {assignWhat}</span>
            </Button>
          ) : null
        }
      >
        {rows.length > 0 ? (
          <PagedList
            rows={rows}
            pageSize={PAGE_SIZE}
            renderRow={(row) => (
              <WorkRow key={row.key} row={row} onEnd={canManage && row.canEnd ? () => setEnding(row) : null} />
            )}
          />
        ) : null}
      </SectionCard>

      <ConfirmationModal
        open={ending !== null}
        onOpenChange={() => setEnding(null)}
        icon={UserMinus}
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

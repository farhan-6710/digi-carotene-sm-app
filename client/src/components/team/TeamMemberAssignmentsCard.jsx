import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { ActiveAssignmentTag } from "@/components/team/ActiveAssignmentTag";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { showToast } from "@/utils/shared/showToast";

// Card of active projects or plans. Items with an endDescription can be ended, after a question.
// endAssignment: ends the item with this key
export function TeamMemberAssignmentsCard({
  memberId,
  title,
  description,
  assignLabel,
  emptyMessage,
  endTitle,
  fallbackEndDescription,
  endedMessage,
  items,
  canManage,
  onAssignClick,
  endAssignment,
}) {
  const queryClient = useQueryClient();
  const [endingKey, setEndingKey] = useState(null);
  const ending = items.find((item) => item.key === endingKey);

  // End the assignment, then refresh the work of this team member and the projects that show them
  const endMutation = useMutation({
    mutationFn: () => endAssignment(endingKey),
    onSuccess: () => showToast("success", endedMessage),
    onError: (error) => showToast("error", error.message),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBER_WORK(memberId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROJECTS });
      setEndingKey(null);
    },
  });

  return (
    <>
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <div className="text-sm font-semibold">{title}</div>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          </div>
          {canManage ? (
            <Button onClick={onAssignClick}>
              <Plus className="mr-2 size-4" />
              {assignLabel}
            </Button>
          ) : null}
        </div>

        <div className="px-6 py-5">
          {items.length === 0 ? <p className="text-sm text-muted-foreground">{emptyMessage}</p> : null}
          <div className="flex flex-wrap gap-2">
            {items.map((item) => (
              <ActiveAssignmentTag
                key={item.key}
                label={item.label}
                meta={item.meta}
                disabled={!item.endDescription || !canManage}
                onSelect={() => setEndingKey(item.key)}
              />
            ))}
          </div>
        </div>
      </div>

      <ConfirmationModal
        open={endingKey !== null}
        onOpenChange={() => setEndingKey(null)}
        title={endTitle}
        description={ending?.endDescription ?? fallbackEndDescription}
        confirmLabel="End assignment"
        confirmVariant="destructive"
        loading={endMutation.isPending}
        onConfirm={() => endMutation.mutate()}
      />
    </>
  );
}

import { Plus } from "lucide-react";
import { useState } from "react";

import type { TeamMemberAssignmentsCardProps } from "@/features/team-management/types/teamMemberDetail";
import { ActiveAssignmentTag, ActiveAssignmentTags } from "@/shared/components/ActiveAssignmentTag";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { Button } from "@/shared/ui/button";

/** Card of active assignments: read-only tags, plus endable tags that open an "End assignment?" confirm. */
export function TeamMemberAssignmentsCard({
  title,
  description,
  assignLabel,
  emptyMessage,
  endTitle,
  fallbackEndDescription,
  items,
  isLoading,
  isSaving,
  canManage,
  onAssignClick,
  onEnd,
}: TeamMemberAssignmentsCardProps) {
  const [endingKey, setEndingKey] = useState<string | null>(null);
  const ending = items.find((item) => item.key === endingKey);

  return (
    <>
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <div className="text-sm font-semibold">{title}</div>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          </div>
          {canManage ? (
            <Button onClick={onAssignClick} className="rounded-full shadow-sm" disabled={isSaving}>
              <Plus className="mr-2 size-4" />
              {assignLabel}
            </Button>
          ) : null}
        </div>

        <ActiveAssignmentTags isLoading={isLoading} emptyMessage={emptyMessage}>
          {items.map((item) => {
            const endable = item.endDescription !== undefined;
            return (
              <ActiveAssignmentTag
                key={item.key}
                label={item.label}
                meta={item.meta}
                disabled={!endable || isSaving || !canManage}
                onSelect={() => (endable && canManage ? setEndingKey(item.key) : undefined)}
              />
            );
          })}
        </ActiveAssignmentTags>
      </div>

      <ConfirmationModal
        open={endingKey !== null}
        onOpenChange={(open) => {
          if (!open) setEndingKey(null);
        }}
        title={endTitle}
        description={ending?.endDescription ?? fallbackEndDescription}
        confirmLabel="End assignment"
        confirmVariant="destructive"
        loading={isSaving}
        onConfirm={async () => {
          if (!endingKey) return;
          await onEnd(endingKey);
          setEndingKey(null);
        }}
      />
    </>
  );
}

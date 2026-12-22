import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ComboBox } from "@/components/shared/ComboBox";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { Input } from "@/components/ui/input";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

const QUESTIONS = {
  reviewer: "Pick who reviews this task.",
  note: "Say why, so everyone on the task knows.",
};
const NO_APPROVAL_QUESTION = "This task has a reviewer. Complete it without their approval?";

// Asks for the reviewer, the reason or a yes that a status change needs. Show it only while there is something to ask.
// onConfirm gets { note, reviewer_id }
export function ChangeStatusDialog({ action, currentReviewerId, isSaving, onClose, onConfirm }) {
  const [note, setNote] = useState("");
  const [reviewerId, setReviewerId] = useState(currentReviewerId ?? "");
  const asksReviewer = action.input === "reviewer";

  // Fetch the people who can review, using the team members API
  const membersQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBERS,
    queryFn: fetchTeamMembers,
    enabled: asksReviewer,
  });

  return (
    <ConfirmationModal
      open
      onOpenChange={onClose}
      title={`${action.label}?`}
      description={QUESTIONS[action.input] ?? NO_APPROVAL_QUESTION}
      confirmLabel={action.label}
      confirmVariant={action.id === "cancel" ? "destructive" : "default"}
      loading={isSaving}
      onConfirm={() => onConfirm({ note, reviewer_id: reviewerId })}
    >
      {asksReviewer ? (
        <ComboBox
          value={reviewerId}
          onChange={(memberId) => setReviewerId(memberId ?? "")}
          options={(membersQuery.data ?? []).map((member) => ({ value: member.id, label: member.member_name }))}
          isLoading={membersQuery.isPending}
          placeholder="Select reviewer"
          listTitle="Select reviewer"
          emptyMessage={membersQuery.isLoadingError ? "The team could not be loaded." : undefined}
          mode="value"
        />
      ) : null}
      {action.input === "note" ? (
        <Input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Reason" />
      ) : null}
    </ConfirmationModal>
  );
}

import { useState } from "react";
import { CircleX, ListChecks } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { TeamMemberSelect } from "@/components/team/TeamMemberSelect";
import { Input } from "@/components/ui/input";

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
  const isCancel = action.id === "cancel";

  const getType = () => {
    if (isCancel) return "destructive";
    return QUESTIONS[action.input] ? "default" : "warning"; // warning: without the approval of the reviewer
  };

  return (
    <ConfirmationModal
      open
      onOpenChange={onClose}
      icon={isCancel ? CircleX : ListChecks}
      type={getType()}
      title={`${action.label}?`}
      description={QUESTIONS[action.input] ?? NO_APPROVAL_QUESTION}
      confirmLabel={action.label}
      loading={isSaving}
      onConfirm={() => onConfirm({ note, reviewer_id: reviewerId })}
    >
      {asksReviewer ? (
        <TeamMemberSelect
          value={reviewerId}
          onChange={(memberId) => setReviewerId(memberId ?? "")}
          placeholder="Select reviewer"
        />
      ) : null}
      {action.input === "note" ? (
        <Input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Reason" />
      ) : null}
    </ConfirmationModal>
  );
}

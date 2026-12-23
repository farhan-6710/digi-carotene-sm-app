import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LeadFollowUpPicker } from "@/components/leads/LeadFollowUpPicker";
import { LeadOutcomePicker } from "@/components/leads/LeadOutcomePicker";
import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { MoreDetails } from "@/components/leads/MoreDetails";
import { FormSheet } from "@/components/shared/FormSheet";
import { LEAD_FIELD_LABEL_CLASS } from "@/constants/crm/leadFormOptions";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { createLeadCall } from "@/services/crm/leadActivitiesService";
import { followUpAfterCall } from "@/utils/crm/leadFollowUpPickUtils";
import { isPastDue } from "@/utils/crm/leadListFormatUtils";
import { isOpenStage } from "@/utils/crm/leadStageUtils";
import { showToast } from "@/utils/shared/showToast";

// Saves a call or message that just happened, and when to talk to the lead again. A closed lead needs no next step
export function LogCallSheet({ lead, onClose }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const { settings } = useCrmConfig();
  const { ownerOptions } = useCrmMembers();
  const [savedValues] = useState(() => ({
    outcome: null,
    note: "",
    minutes: "5",
    ownerId: lead.owner_id ?? teamMemberId ?? "",
    followUp: followUpAfterCall(lead.next_follow_up_at, settings.follow_up_offset_days),
    followUpNote: "",
  }));
  const [values, setValues] = useState(savedValues);
  const changeField = (field, value) => setValues((current) => ({ ...current, [field]: value }));

  const needsNextStep = isOpenStage(lead.stage);
  const { outcome, note, minutes, ownerId, followUp, followUpNote } = values;
  // A follow-up that is still to come keeps its day and its note, unless it is changed here
  const isUnchanged = followUp === savedValues.followUp && !followUpNote;
  const keepsFollowUp = isUnchanged && lead.next_follow_up_at && !isPastDue(lead.next_follow_up_at);

  // Save the call and the next follow-up using the leads API
  const callMutation = useMutation({
    mutationFn: () =>
      createLeadCall(lead.id, {
        outcome,
        note,
        duration_minutes: Number(minutes),
        owner_id: ownerId || null,
        follow_up: needsNextStep && !keepsFollowUp ? { ...followUp, note: followUpNote } : undefined,
      }),
    onSuccess: ({ not_saved }) => {
      const isAllSaved = not_saved.length === 0;
      showToast(isAllSaved ? "success" : "error", isAllSaved ? "Saved." : "The call is saved, but the next follow-up is not. Set it again.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = callMutation.isPending;
  return (
    <FormSheet
      title="Log what happened"
      description={lead.name}
      hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={Boolean(outcome) && Number(minutes) > 0 && (!needsNextStep || Boolean(followUp?.date))}
      onSave={() => callMutation.mutate()}
      onClose={onClose}
    >
      <div className="space-y-2">
        <span className={LEAD_FIELD_LABEL_CLASS}>How did it go? *</span>
        <LeadOutcomePicker value={outcome} onChange={(next) => changeField("outcome", next)} disabled={isSaving} />
      </div>
      <label className={LEAD_FIELD_LABEL_CLASS}>
        What was said
        <textarea
          value={note}
          onChange={(event) => changeField("note", event.target.value)}
          placeholder="What do they need? What did you promise?"
          rows={3}
          disabled={isSaving}
          className={formFieldClassName}
        />
      </label>
      {needsNextStep ? (
        <LeadFollowUpPicker
          value={followUp}
          onChange={(next) => changeField("followUp", next)}
          note={followUpNote}
          onNoteChange={(next) => changeField("followUpNote", next)}
          disabled={isSaving}
        />
      ) : null}
      <MoreDetails>
        <label className={LEAD_FIELD_LABEL_CLASS}>
          Minutes
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={minutes}
            onChange={(event) => changeField("minutes", event.target.value)}
            disabled={isSaving}
            className={formFieldClassName}
          />
        </label>
        <LeadSelectField
          label="Who talked to them"
          value={ownerId}
          onChange={(next) => changeField("ownerId", next)}
          options={ownerOptions}
          disabled={isSaving}
        />
      </MoreDetails>
    </FormSheet>
  );
}

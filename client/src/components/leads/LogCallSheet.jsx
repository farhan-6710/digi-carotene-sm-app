import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LogCallFields } from "@/components/leads/LogCallFields";
import { FormSheet } from "@/components/shared/FormSheet";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { createLeadCall } from "@/services/leads/leadActivitiesService";
import { followUpAfterCall } from "@/utils/leads/leadFollowUpDates";
import { isPastDue } from "@/utils/leads/leadFormats";
import { isOpenStage } from "@/utils/leads/leadStageRules";
import { showToast } from "@/utils/shared/showToast";

// Saves a call or message that just happened, and when to talk to the lead again. A closed lead needs no next step
export function LogCallSheet({ lead, onClose }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const { settings } = useCrmSettings();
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
      title="Log call"
      description={lead.name}
      hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={Boolean(outcome) && Number(minutes) > 0 && (!needsNextStep || Boolean(followUp?.date))}
      onSave={() => callMutation.mutate()}
      onClose={onClose}
    >
      <LogCallFields values={values} onFieldChange={changeField} needsNextStep={needsNextStep} disabled={isSaving} />
    </FormSheet>
  );
}

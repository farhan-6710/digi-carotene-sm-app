import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { FormSheet } from "@/components/shared/FormSheet";
import { LEAD_FIELD_LABEL_CLASS, PRIORITY_SELECT_OPTIONS } from "@/constants/crm/leadFormOptions";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { createLeadTask } from "@/services/crm/leadActivitiesService";
import { fromPickerValue, quickPickValue, toPickerValue } from "@/utils/crm/leadFollowUpPickUtils";
import { showToast } from "@/utils/shared/showToast";

// Adds a task to a lead
export function LeadTaskFormSheet({ lead, onClose }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const { ownerOptions } = useCrmMembers();
  const [savedValues] = useState(() => ({
    title: "",
    due: toPickerValue(quickPickValue("tomorrow")),
    priority: "medium",
    ownerId: lead.owner_id ?? teamMemberId ?? "",
  }));
  const [values, setValues] = useState(savedValues);
  const changeField = (field, value) => setValues((current) => ({ ...current, [field]: value }));
  const { title, due, priority, ownerId } = values;

  // Save the task using the leads API
  const taskMutation = useMutation({
    mutationFn: () => {
      const { date, time } = fromPickerValue(due);
      return createLeadTask(lead.id, { title, eta_date: date, eta_time: time, priority, owner_id: ownerId || null });
    },
    onSuccess: () => {
      showToast("success", "Task added.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = taskMutation.isPending;

  return (
    <FormSheet
      title="Add a task"
      description={lead.name}
      hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={Boolean(title.trim() && due)}
      saveLabel="Add task"
      onSave={() => taskMutation.mutate()}
      onClose={onClose}
    >
      <label className={LEAD_FIELD_LABEL_CLASS}>
        What to do *
        <input
          value={title}
          onChange={(event) => changeField("title", event.target.value)}
          placeholder="Send the price list"
          disabled={isSaving}
          className={formFieldClassName}
        />
      </label>
      <PostDateTimePicker label="Due (IST)" value={due} onChange={(next) => changeField("due", next)} required disabled={isSaving} />
      <LeadSelectField
        label="Priority"
        value={priority}
        onChange={(next) => next && changeField("priority", next)}
        options={PRIORITY_SELECT_OPTIONS}
        disabled={isSaving}
      />
      <LeadSelectField
        label="Who does it"
        value={ownerId}
        onChange={(next) => changeField("ownerId", next)}
        options={ownerOptions}
        disabled={isSaving}
      />
    </FormSheet>
  );
}

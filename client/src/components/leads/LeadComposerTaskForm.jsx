import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { Button } from "@/components/ui/button";
import { PRIORITY_SELECT_OPTIONS } from "@/constants/crm/leadFormOptions";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { createLeadTask } from "@/services/crm/leadActivitiesService";
import { fromPickerValue, quickPickValue, toPickerValue } from "@/utils/crm/leadFollowUpPickUtils";
import { showToast } from "@/utils/shared/showToast";

// Adds a task to a lead
export function LeadComposerTaskForm({ leadId, defaultOwnerId }) {
  const queryClient = useQueryClient();
  const { ownerOptions } = useCrmMembers();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(() => toPickerValue(quickPickValue("tomorrow")));
  const [priority, setPriority] = useState("medium");
  const [ownerId, setOwnerId] = useState(defaultOwnerId);

  // Save the task using the leads API
  const taskMutation = useMutation({
    mutationFn: () => {
      const { date, time } = fromPickerValue(due);
      return createLeadTask(leadId, { title, eta_date: date, eta_time: time, priority, owner_id: ownerId || null });
    },
    onSuccess: () => {
      showToast("success", "Task added.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      setTitle("");
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = taskMutation.isPending;

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-muted-foreground">
        Task *
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Send the proposal deck"
          disabled={isSaving}
          className={formFieldClassName}
        />
      </label>
      <PostDateTimePicker label="Due (IST)" value={due} onChange={setDue} required disabled={isSaving} />
      <div className="grid gap-3 sm:grid-cols-2">
        <LeadSelectField
          label="Priority"
          value={priority}
          onChange={(next) => next && setPriority(next)}
          options={PRIORITY_SELECT_OPTIONS}
          disabled={isSaving}
        />
        <LeadSelectField label="Assignee" value={ownerId} onChange={setOwnerId} options={ownerOptions} disabled={isSaving} />
      </div>
      <div className="flex justify-end">
        <Button type="button" disabled={isSaving || !title.trim() || !due} onClick={() => taskMutation.mutate()}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          Add task
        </Button>
      </div>
    </div>
  );
}

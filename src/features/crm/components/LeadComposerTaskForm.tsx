import { useState } from "react";

import { LeadSelectField } from "@/features/crm/components/LeadSelectField";
import { PRIORITY_SELECT_OPTIONS, REMINDER_SELECT_OPTIONS } from "@/features/crm/constants/leadFormOptions";
import type { LeadComposerTaskFormProps } from "@/features/crm/types/timelineComponents";
import type { LeadActivityPriority } from "@/features/crm/types/activityTypes";
import { reminderFromKey } from "@/features/crm/utils/leadComposerUtils";
import { fromPickerValue, quickPickValue, toPickerValue } from "@/features/crm/utils/leadFollowUpPickUtils";
import { PostDateTimePicker } from "@/features/posts-management/components/PostDateTimePicker";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { Button } from "@/shared/ui/button";

export function LeadComposerTaskForm({
  defaultOwnerId,
  ownerOptions,
  isSaving = false,
  onSubmit,
}: LeadComposerTaskFormProps) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(() => toPickerValue(quickPickValue("tomorrow")));
  const [priority, setPriority] = useState<LeadActivityPriority>("medium");
  const [ownerId, setOwnerId] = useState(defaultOwnerId);
  const [reminder, setReminder] = useState("none");

  const submit = async () => {
    const eta = fromPickerValue(due);
    if (!eta) return;
    const saved = await onSubmit({
      title,
      priority,
      status: "pending",
      etaDate: eta.date,
      etaTime: eta.time,
      ownerId: ownerId || null,
      reminderMinutes: reminderFromKey(reminder),
    });
    if (saved) setTitle("");
  };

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
      <div className="grid gap-3 sm:grid-cols-3">
        <LeadSelectField
          label="Priority"
          value={priority}
          onChange={(next) => next && setPriority(next as LeadActivityPriority)}
          options={PRIORITY_SELECT_OPTIONS}
          disabled={isSaving}
        />
        <LeadSelectField label="Assignee" value={ownerId} onChange={setOwnerId} options={ownerOptions} disabled={isSaving} />
        <LeadSelectField
          label="Reminder"
          value={reminder}
          onChange={(next) => setReminder(next || "none")}
          options={REMINDER_SELECT_OPTIONS}
          disabled={isSaving}
        />
      </div>
      <div className="flex justify-end">
        <Button type="button" disabled={isSaving || !title.trim() || !due} onClick={() => void submit()}>
          Add task
        </Button>
      </div>
    </div>
  );
}

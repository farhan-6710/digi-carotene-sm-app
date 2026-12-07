import { useState } from "react";

import { LeadOutcomePicker } from "@/features/crm/components/LeadOutcomePicker";
import { LeadSelectField } from "@/features/crm/components/LeadSelectField";
import type { LeadComposerCallFormProps } from "@/features/crm/types/timelineComponents";
import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Log a call that just happened, with its outcome. */
export function LeadComposerCallForm({
  defaultOwnerId,
  ownerOptions,
  isSaving = false,
  onSubmit,
}: LeadComposerCallFormProps) {
  const [outcome, setOutcome] = useState<LeadOutcome | null>(null);
  const [duration, setDuration] = useState("5");
  const [note, setNote] = useState("");
  const [ownerId, setOwnerId] = useState(defaultOwnerId);
  const minutes = Number(duration);

  const submit = async () => {
    if (!outcome) return;
    const saved = await onSubmit({ title: "Call", outcome, note: note.trim(), durationMinutes: minutes, ownerId: ownerId || null });
    if (saved) {
      setOutcome(null);
      setNote("");
    }
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Outcome *</span>
        <LeadOutcomePicker value={outcome} onChange={setOutcome} disabled={isSaving} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-muted-foreground">
          Duration (minutes)
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
            disabled={isSaving}
            className={formFieldClassName}
          />
        </label>
        <LeadSelectField label="Assignee" value={ownerId} onChange={setOwnerId} options={ownerOptions} disabled={isSaving} />
      </div>
      <label className="block text-xs font-semibold text-muted-foreground">
        Notes
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="What was discussed?"
          disabled={isSaving}
          className={cn(formFieldClassName, "min-h-20 resize-none")}
        />
      </label>
      <div className="flex justify-end">
        <Button type="button" disabled={isSaving || !outcome || !(minutes > 0)} onClick={() => void submit()}>
          Log call
        </Button>
      </div>
    </div>
  );
}

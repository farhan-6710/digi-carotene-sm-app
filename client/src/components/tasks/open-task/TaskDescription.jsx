import { Plus } from "lucide-react";

import { SectionCard } from "@/components/shared/SectionCard";
import { Button } from "@/components/ui/button";

// What the person who does the task needs to know. onEdit: opens the form, for who may write it
export function TaskDescription({ description, canEdit, onEdit }) {
  if (!description && !canEdit) return null;

  if (!description) {
    return (
      <SectionCard
        title="Description"
        description="Say what has to be done, so nobody has to ask."
        aside={
          <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={onEdit}>
            <Plus aria-hidden="true" /> Add
          </Button>
        }
      />
    );
  }

  return (
    <SectionCard title="Description">
      <p className="max-w-prose leading-relaxed whitespace-pre-wrap wrap-anywhere">{description}</p>
    </SectionCard>
  );
}

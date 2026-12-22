import { useState } from "react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";

export function QuickSubtaskInput({ onAdd }) {
  const [title, setTitle] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const submit = async () => {
    if (!title.trim() || isSaving) return;
    setIsSaving(true);
    if (await onAdd(title.trim())) setTitle("");
    setIsSaving(false);
  };

  return (
    <div className="space-y-1.5">
      <Input
        aria-label="Quick add subtask"
        placeholder="Add a subtask and press Enter"
        value={title}
        disabled={isSaving}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => (event.key === "Enter" ? void submit() : undefined)}
      />
      {isSaving ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoadingSpinner size="sm" /> Adding subtask…</p>
      ) : null}
    </div>
  );
}

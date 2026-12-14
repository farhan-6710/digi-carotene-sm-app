import { useState } from "react";

import type { QuickSubtaskProps } from "@/features/tasks-management/types/taskView";
import { Input } from "@/shared/ui/input";

export function QuickSubtaskInput({ onAdd }: QuickSubtaskProps) {
  const [title, setTitle] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const submit = async () => {
    if (!title.trim() || isSaving) return;
    setIsSaving(true);
    if (await onAdd(title.trim())) setTitle("");
    setIsSaving(false);
  };

  return (
    <Input
      aria-label="Quick add subtask"
      placeholder="Add a subtask and press Enter"
      value={title}
      disabled={isSaving}
      onChange={(event) => setTitle(event.target.value)}
      onKeyDown={(event) => (event.key === "Enter" ? void submit() : undefined)}
    />
  );
}

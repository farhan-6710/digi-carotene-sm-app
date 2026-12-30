import { CircleArrowRight, CircleX, Pencil } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";

function ActionIcon({ step }) {
  if (!step) return <Pencil aria-hidden="true" />;
  if (step.id === "cancel") return <CircleX aria-hidden="true" />;
  return <CircleArrowRight aria-hidden="true" />;
}

// The only thing this person can do with a task in the list, as one button: its next step, or "Edit" without a step
export function TaskQuickButton({ task, step, isSaving, onClick }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className={step?.id === "cancel" ? "touch-area relative text-destructive" : "touch-area relative"}
      aria-label={isSaving ? "Saving" : `${step?.label ?? "Edit"}: ${task.title}`}
      onClick={() => !isSaving && onClick()}
    >
      {isSaving ? <LoadingSpinner size="sm" /> : <ActionIcon step={step} />}
    </Button>
  );
}

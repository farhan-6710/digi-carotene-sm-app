import { useState } from "react";
import { ListTodo } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";

// Open blockers or subtasks stopped the completion. Offers only the ways on that this person may use
export function OpenItemsDialog({ message, overrides, isSaving, onOverride, onClose }) {
  const [chosen, setChosen] = useState("");

  function choose(override) {
    setChosen(override);
    onOverride(override);
  }

  const spinnerFor = (override) =>
    isSaving && chosen === override ? <LoadingSpinner size="sm" className="text-current" /> : null;

  return (
    <Modal
      open
      onOpenChange={() => !isSaving && onClose()}
      icon={ListTodo}
      type="warning"
      title="Open items"
      description={message}
      footer={
        <>
          <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
            Cancel
          </Button>
          {overrides.includes("leave_open") ? (
            <Button type="button" variant="outline" disabled={isSaving} onClick={() => choose("leave_open")}>
              {spinnerFor("leave_open")}
              Leave them open
            </Button>
          ) : null}
          {overrides.includes("complete_anyway") ? (
            <Button type="button" disabled={isSaving} onClick={() => choose("complete_anyway")}>
              {spinnerFor("complete_anyway")}
              Complete anyway
            </Button>
          ) : null}
        </>
      }
    />
  );
}

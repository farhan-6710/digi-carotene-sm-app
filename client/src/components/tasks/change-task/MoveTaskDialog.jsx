import { useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarDays } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { DatePicker } from "@/components/shared/DatePicker";
import { Input } from "@/components/ui/input";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { showToast } from "@/utils/shared/showToast";
import { daysUntil, isTaskOverdue } from "@/utils/tasks/taskDue";

// Moves a task to another day. Asks for the date when no day is chosen yet, and for the reason when the task is late.
// Show it only while there is a task to move
export function MoveTaskDialog({ task, day, isSaving, onClose, onConfirm }) {
  const [date, setDate] = useState("");
  const [reason, setReason] = useState("");
  const isLate = isTaskOverdue(task, new Date());

  function confirm() {
    if (!day && !date) return showToast("error", "Pick a date.");
    if (!day && daysUntil(date, new Date()) < 0) return showToast("error", "Pick today or a later day.");
    if (isLate && !reason.trim()) return showToast("error", "Enter the reason for the delay.");
    onConfirm({ day: day ?? { label: format(parseISO(date), "MMM d"), days: daysUntil(date, new Date()) }, reason });
  }

  return (
    <ConfirmationModal
      open
      onOpenChange={onClose}
      icon={CalendarDays}
      title={day ? `Move to ${day.label}?` : "Move to another day"}
      description={task.title}
      confirmLabel="Move"
      loading={isSaving}
      onConfirm={confirm}
    >
      {day ? null : <DatePicker value={date} onChange={setDate} disabled={isSaving} />}
      {isLate ? (
        <label className={FIELD_LABEL_CLASS}>
          Reason for delay *
          <Input
            className="mt-2 font-normal text-foreground"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="The client sent the photos late"
            disabled={isSaving}
          />
        </label>
      ) : null}
    </ConfirmationModal>
  );
}

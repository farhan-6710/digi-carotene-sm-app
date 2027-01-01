import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";

// A calendar for a first and a last day, inside PeriodPicker. Nothing changes until Apply. One day alone is fine too
export function PeriodDates({ value, onApply, onBack }) {
  const [days, setDays] = useState(value?.mode === "range" ? { from: value.from, to: value.to } : undefined);

  return (
    <div className="space-y-2 p-3">
      <Calendar mode="range" selected={days} defaultMonth={days?.from} onSelect={setDays} className="mx-auto p-0" />
      <div className="flex justify-between gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          Back
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={!days?.from}
          onClick={() => onApply({ mode: "range", from: days.from, to: days.to ?? days.from })}
        >
          Apply
        </Button>
      </div>
    </div>
  );
}

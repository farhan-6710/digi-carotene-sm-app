import { useId } from "react";

import { ChoiceButton } from "@/components/shared/ChoiceButton";
import { POST_AVAILABLE_TIMES } from "@/constants/posts/postSchedule";

// Every time of the day as a button, beside the month of DateTimePicker. On a phone it stands below the month
export function TimeList({ selectedTime, onChoose, disabled }) {
  const indicatorId = useId();
  const isSelected = (time) => time.toLowerCase() === selectedTime.trim().toLowerCase();

  return (
    <div className="relative max-sm:border-t sm:w-36 sm:border-l">
      {/* On a computer as high as the month, whatever the number of times */}
      <div className="flex flex-col gap-2 p-3 sm:absolute sm:inset-0 sm:pb-0">
        <p className="shrink-0 font-semibold">Time</p>
        <div
          role="listbox"
          aria-label="Time"
          className="grid min-h-0 flex-1 content-start gap-1 max-sm:grid-cols-3 sm:overflow-y-auto sm:overscroll-contain sm:pb-3"
          onWheel={(event) => event.stopPropagation()}
        >
          {POST_AVAILABLE_TIMES.map((time) => (
            <ChoiceButton
              key={time}
              role="option"
              aria-selected={isSelected(time)}
              isChosen={isSelected(time)}
              indicatorId={indicatorId}
              className="w-full px-1 tabular-nums"
              disabled={disabled}
              onClick={() => onChoose(time)}
            >
              {time}
            </ChoiceButton>
          ))}
        </div>
      </div>
    </div>
  );
}

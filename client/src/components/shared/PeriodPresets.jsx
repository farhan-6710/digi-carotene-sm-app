import { useId } from "react";

import { ChoiceButton } from "@/components/shared/ChoiceButton";
import { isSamePreset } from "@/utils/shared/periods";

// The quick choices, such as "Last month", beside the months in PeriodPicker. On a phone they stand above, in two columns.
// onChooseDates: opens the calendar. Without it there is no button for own dates
export function PeriodPresets({ presets, value, onChoose, showsDates, onChooseDates }) {
  const indicatorId = useId();

  return (
    <div className="grid grid-cols-2 content-start gap-1 p-2 max-sm:border-b sm:w-36 sm:grid-cols-1 sm:border-r">
      {presets.map((preset) => {
        // With the calendar open, "Choose dates" is the chosen one
        const isChosen = !showsDates && isSamePreset(preset.value, value);
        return (
          <ChoiceButton
            key={preset.label}
            isChosen={isChosen}
            indicatorId={indicatorId}
            variant="ghost"
            className="justify-start"
            aria-pressed={isChosen}
            onClick={() => onChoose(preset.value)}
          >
            {preset.label}
          </ChoiceButton>
        );
      })}
      {onChooseDates ? (
        <ChoiceButton
          isChosen={showsDates}
          indicatorId={indicatorId}
          variant="ghost"
          className="justify-start"
          aria-pressed={showsDates}
          onClick={onChooseDates}
        >
          Choose dates
        </ChoiceButton>
      ) : null}
    </div>
  );
}

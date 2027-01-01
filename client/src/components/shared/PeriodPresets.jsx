import { Button } from "@/components/ui/button";
import { isSamePreset } from "@/utils/shared/periods";

// The quick choices, such as "Last month", beside the months in PeriodPicker. On a phone they stand above, in two columns.
// onChooseDates: opens the calendar. Without it there is no button for own dates
export function PeriodPresets({ presets, value, onChoose, showsDates, onChooseDates }) {
  return (
    <div className="grid grid-cols-2 content-start gap-1 p-2 max-sm:border-b sm:w-36 sm:grid-cols-1 sm:border-r">
      {presets.map((preset) => {
        const isChosen = isSamePreset(preset.value, value);
        return (
          <Button
            key={preset.label}
            type="button"
            size="sm"
            variant={isChosen ? "secondary" : "ghost"}
            className="justify-start"
            aria-pressed={isChosen}
            onClick={() => onChoose(preset.value)}
          >
            {preset.label}
          </Button>
        );
      })}
      {onChooseDates ? (
        <Button
          type="button"
          size="sm"
          variant={showsDates ? "secondary" : "ghost"}
          className="justify-start"
          aria-pressed={showsDates}
          onClick={onChooseDates}
        >
          Choose dates
        </Button>
      ) : null}
    </div>
  );
}

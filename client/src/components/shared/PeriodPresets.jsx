import { Button } from "@/components/ui/button";
import { isSamePreset } from "@/utils/shared/periodUtils";

// The quick choices, such as "Last month", inside PeriodPicker
export function PeriodPresets({ presets, value, onChoose }) {
  if (presets.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-1">
      {presets.map((preset) => {
        const isChosen = isSamePreset(preset.value, value);
        return (
          <Button
            key={preset.label}
            type="button"
            size="sm"
            variant={isChosen ? "primary" : "ghost"}
            aria-pressed={isChosen}
            onClick={() => onChoose(preset.value)}
          >
            {preset.label}
          </Button>
        );
      })}
    </div>
  );
}

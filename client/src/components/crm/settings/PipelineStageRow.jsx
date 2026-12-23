import { ReorderButtons } from "@/components/crm/settings/ReorderButtons";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Switch } from "@/components/ui/switch";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// A win chance is a whole number from 0 to 100
const toWinPercent = (value) => Math.min(100, Math.max(0, Math.round(Number(value) || 0)));

// One stage of the pipeline: its place, name, win chance and whether it is on the board. readOnly: only the text
export function PipelineStageRow({ stage, isFirst, isLast, readOnly, disabled, onChange, onMove }) {
  if (readOnly) {
    return (
      <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
        <span className="min-w-40 flex-1 font-medium">{stage.label}</span>
        <span className="w-28 text-muted-foreground tabular-nums">{stage.probability}% to win</span>
        <StatusLabel label={stage.visible ? "On the board" : "Not on the board"} isOn={stage.visible} className="w-36" />
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5">
      <ReorderButtons label={stage.label} isFirst={isFirst} isLast={isLast} disabled={disabled} onMove={onMove} />
      <input
        value={stage.label}
        onChange={(event) => onChange({ label: event.target.value })}
        disabled={disabled}
        aria-label={`Name of the stage ${stage.label}`}
        className={cn(formFieldClassName, "mt-0 min-w-36 flex-1")}
      />
      <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Win %
          <input
            type="number"
            min={0}
            max={100}
            inputMode="numeric"
            value={stage.probability}
            onChange={(event) => onChange({ probability: toWinPercent(event.target.value) })}
            disabled={disabled}
            aria-label={`Win chance of ${stage.label} in percent`}
            className={cn(formFieldClassName, "mt-0 w-18")}
          />
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          On board
          <Switch
            checked={stage.visible}
            onCheckedChange={(visible) => onChange({ visible })}
            disabled={disabled}
            aria-label={`Show ${stage.label} on the board`}
          />
        </label>
      </div>
    </li>
  );
}

import { ReorderButtons } from "@/components/crm/settings/ReorderButtons";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// A win % is a whole number from 0 to 100
const toWinPercent = (value) => Math.min(100, Math.max(0, Math.round(Number(value) || 0)));

// One stage of the pipeline: its place, label, win % and whether it is on the board
export function PipelineStageRow({ stage, isFirst, isLast, disabled, onChange, onMove }) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-2">
      <ReorderButtons label={stage.label} isFirst={isFirst} isLast={isLast} disabled={disabled} onMove={onMove} />
      <label className="min-w-40 flex-1 text-xs text-muted-foreground">
        <span className="sr-only">Label for {stage.key}</span>
        <input
          value={stage.label}
          onChange={(event) => onChange({ label: event.target.value })}
          disabled={disabled}
          className={cn(formFieldClassName, "mt-0")}
        />
      </label>
      <Progress value={stage.probability} className="hidden w-32 sm:block" aria-hidden="true" />
      <label className="flex items-center gap-1 text-xs text-muted-foreground">
        <input
          type="number"
          min={0}
          max={100}
          value={stage.probability}
          onChange={(event) => onChange({ probability: toWinPercent(event.target.value) })}
          disabled={disabled}
          aria-label={`Win percent for ${stage.label}`}
          className={cn(formFieldClassName, "mt-0 w-20")}
        />
        %
      </label>
      <label className="flex items-center gap-2 text-xs text-muted-foreground">
        <Switch
          checked={stage.visible}
          onCheckedChange={(visible) => onChange({ visible })}
          disabled={disabled}
          aria-label={`Show ${stage.label} on board`}
        />
        On board
      </label>
    </li>
  );
}

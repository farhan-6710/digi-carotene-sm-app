import { StatusLabel } from "@/components/shared/StatusLabel";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { BOARD_HIDDEN_STAGES } from "@/constants/leads/leadStages";

// A win chance is a whole number from 0 to 100
const toWinPercent = (value) => Math.min(100, Math.max(0, Math.round(Number(value) || 0)));

const LOST_STAGE_TEXT = "Hidden until you turn on “Show lost and junk”";

// One stage of the pipeline: its name, win chance and whether it is a column of the Leads board. Lost and junk have no
// switch: the board has its own for them. readOnly: only the text
export function PipelineStageRow({ stage, readOnly, disabled, onChange }) {
  const isLostStage = BOARD_HIDDEN_STAGES.includes(stage.key);

  if (readOnly) {
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="min-w-40 flex-1 font-semibold">{stage.label}</span>
        <span className="w-32 text-muted-foreground tabular-nums">{stage.probability}% win chance</span>
        {isLostStage ? (
          <span className="w-44 text-muted-foreground">{LOST_STAGE_TEXT}</span>
        ) : (
          <StatusLabel label={stage.visible ? "On Leads board" : "Not on Leads board"} isOn={stage.visible} className="w-44" />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Input
        value={stage.label}
        onChange={(event) => onChange({ label: event.target.value })}
        disabled={disabled}
        aria-label={`Name of the stage ${stage.label}`}
        size="sm"
        className="w-auto min-w-36 flex-1"
      />
      <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Win chance (%)
          <Input
            type="number"
            min={0}
            max={100}
            inputMode="numeric"
            value={stage.probability}
            onChange={(event) => onChange({ probability: toWinPercent(event.target.value) })}
            disabled={disabled}
            aria-label={`Win chance of ${stage.label} in percent`}
            size="sm"
            className="w-18"
          />
        </label>
        {isLostStage ? (
          <span className="w-44 text-right text-xs text-muted-foreground">{LOST_STAGE_TEXT}</span>
        ) : (
          <label className="flex w-44 cursor-pointer items-center justify-end gap-2 text-xs text-muted-foreground">
            Show on Leads board
            <Switch
              checked={stage.visible}
              onCheckedChange={(visible) => onChange({ visible })}
              disabled={disabled}
              aria-label={`Show ${stage.label} on the Leads board`}
            />
          </label>
        )}
      </div>
    </div>
  );
}

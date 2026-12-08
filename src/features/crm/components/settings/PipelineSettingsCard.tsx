import { CrmSettingsCard } from "@/features/crm/components/settings/CrmSettingsCard";
import { ReorderButtons } from "@/features/crm/components/settings/ReorderButtons";
import { usePipelineSettings } from "@/features/crm/hooks/usePipelineSettings";
import type { CrmSettingsSectionProps } from "@/features/crm/types/settingsComponents";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Progress } from "@/shared/ui/progress";
import { Switch } from "@/shared/ui/switch";

export function PipelineSettingsCard({ readOnly }: CrmSettingsSectionProps) {
  const pipeline = usePipelineSettings();
  const disabled = readOnly || pipeline.isSaving;

  return (
    <CrmSettingsCard
      title="Pipeline"
      description="Rename and reorder stages, set the win % used for weighted pipeline value, and choose which show on the board. Stage keys never change, so reports keep working."
      actions={
        readOnly ? null : (
          <Button
            type="button"
            disabled={!pipeline.isDirty || pipeline.isSaving}
            onClick={() => void pipeline.save()}
          >
            {pipeline.isSaving ? "Saving..." : "Save pipeline"}
          </Button>
        )
      }
    >
      <ul className="divide-y divide-border">
        {pipeline.draft.map((stage, index) => (
          <li key={stage.key} className="flex flex-wrap items-center gap-3 py-2">
            <ReorderButtons
              label={stage.label}
              isFirst={index === 0}
              isLast={index === pipeline.draft.length - 1}
              disabled={disabled}
              onMove={(direction) => pipeline.move(index, direction)}
            />
            <label className="min-w-40 flex-1 text-xs text-muted-foreground">
              <span className="sr-only">Label for {stage.key}</span>
              <input
                value={stage.label}
                onChange={(event) => pipeline.rename(index, event.target.value)}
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
                onChange={(event) => pipeline.setProbability(index, event.target.value)}
                disabled={disabled}
                aria-label={`Win percent for ${stage.label}`}
                className={cn(formFieldClassName, "mt-0 w-20")}
              />
              %
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Switch
                checked={stage.visible}
                onCheckedChange={() => pipeline.toggleVisible(index)}
                disabled={disabled}
                aria-label={`Show ${stage.label} on board`}
              />
              On board
            </label>
          </li>
        ))}
      </ul>
    </CrmSettingsCard>
  );
}

import { CrmSettingsCard } from "@/features/settings/components/crm/CrmSettingsCard";
import { ReorderButtons } from "@/features/settings/components/crm/ReorderButtons";
import { usePipelineSettings } from "@/features/settings/hooks/usePipelineSettings";
import type { CrmSettingsSectionProps } from "@/features/settings/types/components";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Switch } from "@/shared/ui/switch";

export function PipelineSettingsCard({ readOnly }: CrmSettingsSectionProps) {
  const pipeline = usePipelineSettings();
  const disabled = readOnly || pipeline.isSaving;

  return (
    <CrmSettingsCard
      title="Pipeline"
      description="Rename and reorder stages, and choose which show on the board. Stage keys never change, so reports keep working."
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
            <code className="hidden text-xs text-muted-foreground sm:inline">{stage.key}</code>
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

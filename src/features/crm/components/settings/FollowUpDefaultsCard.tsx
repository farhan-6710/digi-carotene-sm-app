import { CrmSettingsCard } from "@/features/settings/components/crm/CrmSettingsCard";
import { useFollowUpDefaults } from "@/features/settings/hooks/useFollowUpDefaults";
import type { CrmSettingsSectionProps } from "@/features/settings/types/components";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { Button } from "@/shared/ui/button";

export function FollowUpDefaultsCard({ readOnly }: CrmSettingsSectionProps) {
  const { values, isDirty, isSaving, onFieldChange, save } = useFollowUpDefaults();
  const disabled = readOnly || isSaving;

  return (
    <CrmSettingsCard
      title="Follow-up defaults"
      description="Default next-step date offered when saving a lead, and how many 'No answer' outcomes trigger the Nurture/Lost nudge."
      actions={
        readOnly ? null : (
          <Button type="button" disabled={!isDirty || isSaving} onClick={() => void save()}>
            {isSaving ? "Saving..." : "Save defaults"}
          </Button>
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-muted-foreground">
          Default next-step offset (days, 0–30)
          <input
            type="number"
            min={0}
            max={30}
            value={values.offsetDays}
            onChange={(event) => onFieldChange("offsetDays", event.target.value)}
            disabled={disabled}
            className={formFieldClassName}
          />
        </label>
        <label className="block text-xs font-semibold text-muted-foreground">
          No-answer attempts before nudge (1–10)
          <input
            type="number"
            min={1}
            max={10}
            value={values.nudgeAttempts}
            onChange={(event) => onFieldChange("nudgeAttempts", event.target.value)}
            disabled={disabled}
            className={formFieldClassName}
          />
        </label>
      </div>
    </CrmSettingsCard>
  );
}

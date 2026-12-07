import { CustomReportSection } from "@/features/growth-and-analytics/components/custom-report/CustomReportSection";
import {
  AD_PLATFORM_ORDER,
  ORGANIC_PLATFORM_ORDER,
} from "@/features/growth-and-analytics/constants/reports/customReport";
import {
  AD_PLATFORM_BADGE_CLASS,
  ORGANIC_PLATFORM_BADGE_CLASS,
} from "@/features/growth-and-analytics/constants/shared/growthPlatformConfig";
import type { CustomReportPlatformStepProps } from "@/features/growth-and-analytics/types/customReportComponents";
import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";
import {
  adAccountKindLabel,
  organicPlatformLabel,
} from "@/features/growth-and-analytics/utils/shared/platformConfig";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Step 2: platform filter for the account list. */
export function CustomReportPlatformStep({
  values,
  onPlatformChange,
}: CustomReportPlatformStepProps) {
  const platformOptions =
    values.kind === "organic" ? ORGANIC_PLATFORM_ORDER : AD_PLATFORM_ORDER;

  return (
    <CustomReportSection
      title="2. Platform"
      description={
        <>
          Filter accounts by platform.
        </>
      }
    >
      <div className="inline-flex flex-wrap gap-1 rounded-full border border-border bg-muted/30 p-1">
        {platformOptions.map((platform) => {
          const label =
            values.kind === "organic"
              ? organicPlatformLabel(platform as GrowthPlatform)
              : adAccountKindLabel(platform as AdAccountKind);
          const colorClass =
            values.kind === "organic"
              ? ORGANIC_PLATFORM_BADGE_CLASS[platform as GrowthPlatform]
              : AD_PLATFORM_BADGE_CLASS[platform as AdAccountKind];
          return (
            <Button
              key={platform}
              type="button"
              size="sm"
              variant={values.platform === platform ? "default" : "ghost"}
              className={cn(
                "h-8 rounded-full px-3 text-xs",
                values.platform !== platform && colorClass,
              )}
              onClick={() => onPlatformChange(platform)}
            >
              {label}
            </Button>
          );
        })}
      </div>
    </CustomReportSection>
  );
}

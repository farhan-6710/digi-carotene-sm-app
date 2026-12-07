import { FacebookIcon, GoogleIcon } from "@/shared/constants/socialIcons";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import type { GrowthAdsPlatformToggleProps } from "@/features/growth-and-analytics/types/accountComponents";
import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";
import {
  adAccountKindLabel,
  isAdAccountKindReady,
} from "@/features/growth-and-analytics/utils/shared/platformConfig";

const PLATFORM_ORDER: AdAccountKind[] = ["meta_ads", "google_ads"];

const PLATFORM_ICON: Record<AdAccountKind, typeof FacebookIcon> = {
  meta_ads: FacebookIcon,
  google_ads: GoogleIcon,
};

export function GrowthAdsPlatformToggle({
  value,
  onChange,
  availablePlatforms,
  /** When set, only listed kinds are clickable (Campaign Analytics). */
  disableUnavailable = false,
  className,
}: GrowthAdsPlatformToggleProps) {
  const available = availablePlatforms
    ? new Set(availablePlatforms)
    : null;

  return (
    <div
      className={cn(
        "inline-flex shrink-0 gap-1 rounded-full border border-border bg-muted/30 p-1",
        className,
      )}
      role="group"
      aria-label="Ads platform"
    >
      {PLATFORM_ORDER.map((platform) => {
        const isActive = value === platform;
        const isReady = isAdAccountKindReady(platform);
        const isInAvailable = available ? available.has(platform) : true;
        const isEnabled = disableUnavailable
          ? isReady && isInAvailable
          : isReady;
        const Icon = PLATFORM_ICON[platform];

        return (
          <Button
            key={platform}
            type="button"
            size="sm"
            variant={isActive ? "default" : "ghost"}
            className={cn(
              "h-8 gap-1.5 rounded-full px-3 text-xs",
              !isActive && "text-muted-foreground",
            )}
            aria-pressed={isActive}
            aria-label={adAccountKindLabel(platform)}
            disabled={!isEnabled}
            onClick={() => onChange(platform)}
          >
            <Icon className="size-3.5" aria-hidden />
            {adAccountKindLabel(platform)}
          </Button>
        );
      })}
    </div>
  );
}

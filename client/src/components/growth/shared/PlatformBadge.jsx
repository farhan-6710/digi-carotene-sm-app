import { cn } from "@/lib/utils";
import { PLATFORM_LABEL } from "@/constants/growth/shared/growthPlatforms";

const ACCENT_PLATFORMS = ["instagram", "google_ads"];

// The platform of a connected account, with a coloured dot
export function PlatformBadge({ platform }) {
  const isAccent = ACCENT_PLATFORMS.includes(platform);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        isAccent ? "bg-status-sent-for-approval/10 text-status-sent-for-approval" : "bg-secondary text-secondary-foreground",
      )}
    >
      <span className={cn("size-1.5 rounded-full", isAccent ? "bg-status-sent-for-approval" : "bg-primary")} aria-hidden="true" />
      {PLATFORM_LABEL[platform]}
    </span>
  );
}

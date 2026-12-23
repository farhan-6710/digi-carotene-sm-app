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
        isAccent ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary",
      )}
    >
      <span className={cn("size-1.5 rounded-full", isAccent ? "bg-accent" : "bg-primary")} aria-hidden="true" />
      {PLATFORM_LABEL[platform]}
    </span>
  );
}

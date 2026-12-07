import { platformColors, type SocialPlatform } from "@/features/posts-management/constants/postsManagement";
import type { PostPlatformChipsProps } from "@/features/posts-management/types/components";
import { cn } from "@/shared/lib/utils";

/** Small pills with a colour dot per social platform; "—" when none. */
export function PostPlatformChips({ platforms, className }: PostPlatformChipsProps) {
  if (platforms.length === 0) return "—";
  return (
    <span className={cn("inline-flex flex-wrap items-center justify-end gap-1.5", className)}>
      {platforms.map((platform) => (
        <span
          key={platform}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium"
        >
          <span
            className={cn("size-1.5 rounded-full", platformColors[platform as SocialPlatform] ?? "bg-muted-foreground")}
          />
          {platform}
        </span>
      ))}
    </span>
  );
}

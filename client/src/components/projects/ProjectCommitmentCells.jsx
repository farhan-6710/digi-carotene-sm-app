import { cn } from "@/lib/utils";

// The promised posts of a project per type, and the total
export function ProjectCommitmentCells({ row, emphasize }) {
  const valueClass = cn(
    "text-right font-mono text-sm",
    emphasize ? "font-semibold text-primary" : "text-foreground",
  );

  return (
    <>
      <div className={valueClass}>{row.committedSinglePosts}</div>
      <div className={valueClass}>{row.committedCarousels}</div>
      <div className={valueClass}>{row.committedReels}</div>
      <div className={valueClass}>{row.committedStories}</div>
      <div className={valueClass}>{row.committedVideos}</div>
      <div
        className={cn(
          "text-right font-mono text-sm font-semibold",
          emphasize ? "text-primary" : "text-foreground",
        )}
      >
        {row.total}
      </div>
    </>
  );
}

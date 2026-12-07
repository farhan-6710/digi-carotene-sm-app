import { format } from "date-fns";
import { useState } from "react";

import { GrowthDetailRow } from "@/features/growth-and-analytics/components/detail/GrowthDetailRow";
import { GrowthDetailStat } from "@/features/growth-and-analytics/components/detail/GrowthDetailStat";
import { growthPostDetailStatItems } from "@/features/growth-and-analytics/constants/content/postDetailStats";
import type { GrowthPostProfileCardProps } from "@/features/growth-and-analytics/types/components";
import {
  formatCompact,
  formatPercent,
} from "@/features/growth-and-analytics/utils/shared/formatters";
import { ImagePreviewModal } from "@/shared/components/ImagePreviewModal";
import { cn } from "@/shared/lib/utils";

export function GrowthPostProfileCard({ view }: GrowthPostProfileCardProps) {
  const { post, accountUsername, mediaTypeLabel } = view;
  const [previewOpen, setPreviewOpen] = useState(false);
  const postedOnInstagram = format(
    new Date(post.createdAt),
    "MMM d, yyyy 'at' h:mm a",
  );

  const details = [
    { label: "Account", value: `@${accountUsername}` },
    { label: "Content type", value: mediaTypeLabel },
    { label: "Posted on Instagram", value: postedOnInstagram },
    { label: "Instagram post ID", value: post.postId },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-4 border-b border-border px-6 py-5 sm:flex-row sm:items-start">
        {post.postThumbnail ? (
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="size-24 shrink-0 overflow-hidden rounded-xl bg-muted transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            aria-label="View larger image"
          >
            <img
              src={post.postThumbnail}
              alt=""
              className="size-full object-cover"
            />
          </button>
        ) : (
          <div
            className="size-24 shrink-0 rounded-xl bg-muted"
            aria-hidden
          />
        )}

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Post details
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            {mediaTypeLabel} post
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Total reach, views, and engagement this post has earned since it was
            published.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 border-b border-border sm:grid-cols-4">
        {growthPostDetailStatItems.map((item, index) => (
          <GrowthDetailStat
            key={item.label}
            label={item.label}
            value={
              item.label === "Eng. rate"
                ? formatPercent(item.getValue(view))
                : formatCompact(item.getValue(view))
            }
            valueClassName={item.valueClassName}
            className={cn(
              "px-6 py-4",
              index < growthPostDetailStatItems.length - 1 &&
                "sm:border-r sm:border-border",
              index % 2 === 0 && "border-r border-border sm:border-r",
              index < 4 && "border-b border-border sm:border-b-0",
            )}
          />
        ))}
      </div>

      <div className="divide-y divide-border">
        {details.map((detail) => (
          <GrowthDetailRow
            key={detail.label}
            label={detail.label}
            value={detail.value}
          />
        ))}

        <div className="px-6 py-4">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Caption
          </p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {post.caption}
          </p>
        </div>
      </div>

      {post.postThumbnail ? (
        <ImagePreviewModal
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          src={post.postThumbnail}
          alt={`${mediaTypeLabel} post preview`}
        />
      ) : null}
    </div>
  );
}

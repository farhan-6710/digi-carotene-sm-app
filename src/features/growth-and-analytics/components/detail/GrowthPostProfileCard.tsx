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
import { ImagePreviewModal } from "@/features/growth-and-analytics/components/detail/ImagePreviewModal";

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
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="flex flex-col gap-4 border-b border-border px-4 py-4 sm:px-5 sm:flex-row sm:items-start">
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
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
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

      <div className="grid grid-cols-2 gap-px border-b border-border bg-border sm:grid-cols-4">
        {growthPostDetailStatItems.map((item) => (
          <GrowthDetailStat
            key={item.label}
            label={item.label}
            value={
              item.label === "Eng. rate"
                ? formatPercent(item.getValue(view))
                : formatCompact(item.getValue(view))
            }
            valueClassName={item.valueClassName}
            className="bg-card px-4 py-3 max-sm:last:odd:col-span-2 sm:px-5"
          />
        ))}
      </div>

      <div className="divide-y divide-border/60">
        {details.map((detail) => (
          <GrowthDetailRow
            key={detail.label}
            label={detail.label}
            value={detail.value}
          />
        ))}

        <div className="px-4 py-3 sm:px-5">
          <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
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

import { format } from "date-fns";
import { useState } from "react";

import { GrowthDetailRow } from "@/components/growth/detail/GrowthDetailRow";
import { GrowthDetailStat } from "@/components/growth/detail/GrowthDetailStat";
import { growthPostDetailStatItems } from "@/constants/growth/content/postDetailStats";
import { ImagePreviewModal } from "@/components/growth/detail/ImagePreviewModal";
import { mapDbMediaTypeToUi } from "@/utils/growth/content/instagramPostMetrics";

// One Instagram post: its picture, numbers, details and caption
export function GrowthPostProfileCard({ post, username }) {
  const mediaTypeLabel = mapDbMediaTypeToUi(post.media_type);
  const [previewOpen, setPreviewOpen] = useState(false);
  const postedOnInstagram = format(
    new Date(post.created_at),
    "MMM d, yyyy 'at' h:mm a",
  );

  const details = [
    { label: "Account", value: `@${username}` },
    { label: "Content type", value: mediaTypeLabel },
    { label: "Posted on Instagram", value: postedOnInstagram },
    { label: "Instagram post ID", value: post.post_id },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="flex flex-col gap-4 border-b border-border px-4 py-4 sm:px-5 sm:flex-row sm:items-start">
        {post.post_thumbnail ? (
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="size-24 shrink-0 overflow-hidden rounded-xl bg-muted transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            aria-label="View larger image"
          >
            <img
              src={post.post_thumbnail}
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
            value={item.getValue(post)}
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

      {post.post_thumbnail ? (
        <ImagePreviewModal
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          src={post.post_thumbnail}
          alt={`${mediaTypeLabel} post preview`}
        />
      ) : null}
    </div>
  );
}

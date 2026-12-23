import { useState } from "react";
import { format } from "date-fns";

import { DetailsCard } from "@/components/clients/DetailsCard";
import { KeyFacts } from "@/components/clients/KeyFacts";
import { ImagePreviewModal } from "@/components/growth/detail/ImagePreviewModal";
import { PostPicture } from "@/components/growth/social-media/PostPicture";
import { FadeIn } from "@/components/shared/FadeIn";
import { calcPostEngagementRate, mapDbMediaTypeToUi } from "@/utils/growth/content/instagramPostMetrics";
import { formatCompact, formatPercent } from "@/utils/growth/shared/formatters";
import { cn } from "@/lib/utils";

const PICTURE_CLASS = "w-full rounded-xl [&_svg]:size-8";

// One Instagram post: its picture, its numbers, the caption and the details
export function PostResults({ post, username }) {
  const [isBroken, setIsBroken] = useState(false);
  const hasPicture = Boolean(post.post_thumbnail) && !isBroken;
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const facts = [
    { label: "Reach", value: formatCompact(post.reach), hint: "people saw it" },
    { label: "Engagement", value: formatPercent(calcPostEngagementRate(post)), hint: "of them reacted" },
    { label: "Views", value: formatCompact(post.impressions) },
    { label: "Likes", value: formatCompact(post.likes) },
    { label: "Comments", value: formatCompact(post.comments) },
    { label: "Saves", value: formatCompact(post.saves) },
    { label: "Shares", value: formatCompact(post.shares) },
    { label: "Reposts", value: formatCompact(post.reposts) },
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <FadeIn>
        {hasPicture ? (
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="block w-full cursor-zoom-in rounded-xl raised-card p-2 outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="Show the picture larger"
          >
            <PostPicture
              src={post.post_thumbnail}
              onBroken={() => setIsBroken(true)}
              className={cn(PICTURE_CLASS, "aspect-square max-lg:max-h-80")}
            />
          </button>
        ) : (
          <div className="raised-card p-2">
            <PostPicture className={cn(PICTURE_CLASS, "h-28 lg:h-72")} />
          </div>
        )}
      </FadeIn>

      <div className="min-w-0 space-y-6">
        <FadeIn>
          <KeyFacts facts={facts} />
        </FadeIn>

        <FadeIn as="section" className="raised-card">
          <h2 className="border-b px-4 py-4 section-title sm:px-5">Caption</h2>
          <p className="px-4 py-4 leading-relaxed whitespace-pre-wrap wrap-anywhere sm:px-5">{post.caption}</p>
        </FadeIn>

        <FadeIn>
          <DetailsCard
            details={[
              { label: "Account", value: `@${username}` },
              { label: "Posted", value: format(new Date(post.created_at), "MMM d, yyyy 'at' h:mm a") },
              { label: "Format", value: mapDbMediaTypeToUi(post.media_type) },
              { label: "Instagram post ID", value: post.post_id },
            ]}
          />
        </FadeIn>
      </div>

      {hasPicture ? (
        <ImagePreviewModal
          open={isPreviewOpen}
          onOpenChange={setIsPreviewOpen}
          src={post.post_thumbnail}
          alt="The picture of this post"
        />
      ) : null}
    </div>
  );
}

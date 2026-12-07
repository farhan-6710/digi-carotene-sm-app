
import { PostDetailBlock } from "@/features/posts-management/components/PostDetailBlock";
import { PostPlatformChips } from "@/features/posts-management/components/PostPlatformChips";
import { postTypeLabels } from "@/features/posts-management/constants/postsManagement";
import { formatPostSchedule } from "@/features/posts-management/utils/postDetailUtils";
import type { PostContentDetailsProps } from "@/features/posts-management/types/components";

export function PostContentDetails({ content }: PostContentDetailsProps) {
  const socials = (content.socials ?? []).filter(Boolean);

  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Post content
        </p>
        <p className="mt-2 text-base font-semibold text-foreground">
          {content.title?.trim() || "Untitled content"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Production plan details for this posting.
        </p>
      </div>

      <div className="divide-y divide-border">
        <PostDetailBlock
          label="Content pillar"
          value={content.contentPillar?.trim() || "—"}
        />
        <PostDetailBlock
          label="Shoot date"
          value={formatPostSchedule(content.shootDate, null)}
        />
        <PostDetailBlock
          label="Context description"
          value={content.contextDescription?.trim() || "—"}
        />
        <PostDetailBlock label="Script" value={content.script?.trim() || "—"} />
        <PostDetailBlock
          label="Reference link"
          value={
            content.referenceLink?.trim() ? (
              <a
                href={content.referenceLink.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {content.referenceLink.trim()}
              </a>
            ) : (
              "—"
            )
          }
        />
        <PostDetailBlock
          label="Post type"
          value={postTypeLabels[content.postType]}
        />
        <PostDetailBlock
          label="Platforms"
          value={<PostPlatformChips platforms={socials} className="justify-start" />}
        />
        {content.shootNotes?.trim() ? (
          <PostDetailBlock label="Shoot notes" value={content.shootNotes.trim()} />
        ) : null}
      </div>
    </div>
  );
}

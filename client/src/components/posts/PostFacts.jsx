import { KeyFacts } from "@/components/shared/KeyFacts";
import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { postTypeLabels, statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { getLateNote, wasPostedLate } from "@/utils/posts/lateNote";
import { toDayAndTimeText } from "@/utils/posts/plannedText";

// The four most important facts of a post. Who may change posts changes the status right here
export function PostFacts({ post, canUpdate }) {
  const lateNote = getLateNote(post);

  return (
    // On a phone the status and the platforms have a row each, and the two dates stand side by side
    <div className="max-sm:[&_dl>:first-child]:col-span-2 max-sm:[&_dl>:last-child]:col-span-2">
      <KeyFacts
        facts={[
          canUpdate
            ? { label: "Status", action: <PostStatusMenu post={post} /> }
            : { label: "Status", value: <StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} /> },
          {
            label: "Planned for",
            value: toDayAndTimeText(post.to_be_posted_date, post.to_be_posted_time),
            hint: lateNote ? <span className="font-semibold text-destructive">{lateNote}</span> : null,
          },
          {
            label: "Posted on",
            value: toDayAndTimeText(post.posted_date, post.posted_time),
            hint: wasPostedLate(post) ? "Later than planned" : null,
          },
          { label: "Type", value: postTypeLabels[post.post_type], hint: (post.socials ?? []).join(", ") || "No platform yet" },
        ]}
      />
    </div>
  );
}

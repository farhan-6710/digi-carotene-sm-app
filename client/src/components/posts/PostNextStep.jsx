import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useChangePostStatus } from "@/hooks/posts/useChangePostStatus";

// By status: what has to happen next. status and label: the step of the main button
const NEXT_STEPS = {
  editing: { text: "Make the post, then send it for approval.", status: "sent_for_approval", label: "Send for approval" },
  sent_for_approval: { text: "Check the post, then approve it.", status: "approved", label: "Approve" },
  changes_suggested: { text: "Make the changes, then send it again.", status: "sent_for_approval", label: "Send again" },
  approved: { text: "Schedule it for the planned day.", status: "scheduled", label: "Mark as scheduled" },
  scheduled: { text: "Once it is out, mark it as posted.", status: "posted", label: "Mark as posted" },
  posted: { text: "It is out. Nothing left to do." },
};

// What has to happen next with a post: one main button for the next status, and the menu for every other one.
// It is the last row of the top card. Who may not change posts only reads it
export function PostNextStep({ post, canUpdate }) {
  const { text, status, label } = NEXT_STEPS[post.status];
  const changeStatus = useChangePostStatus(post.id);
  const isSaving = changeStatus.isPending;

  return (
    <section aria-label="Next step" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-xs text-muted-foreground">Next step</h2>
        <p className="mt-0.5 font-medium wrap-anywhere">{text}</p>
      </div>
      {canUpdate ? (
        <div className="flex flex-wrap items-center gap-2">
          {status ? (
            <Button type="button" variant="accent" disabled={isSaving} aria-busy={isSaving} onClick={() => changeStatus.mutate(status)}>
              {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
              {label}
            </Button>
          ) : null}
          <PostStatusMenu post={post} hasSteps={false} />
        </div>
      ) : null}
    </section>
  );
}

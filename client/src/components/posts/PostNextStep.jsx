import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useChangePostStatus } from "@/hooks/posts/useChangePostStatus";
import { POST_NEXT_STEPS } from "@/utils/posts/postNextStep";

// What has to happen next with a post: one main button for the next status, and the menu for every other one.
// It is the last row of the top card. Who may not change posts only reads it
export function PostNextStep({ post, canUpdate }) {
  const { text, status, label } = POST_NEXT_STEPS[post.status];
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

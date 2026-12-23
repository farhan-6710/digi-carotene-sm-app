import { Camera, Undo2 } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useUpdateContent } from "@/hooks/production-plans/useUpdateContent";
import { isAllApproved } from "@/utils/production-plans/contentStatus";

// "Shoot completed", once all three have approved, and the way back until the content is a post
export function ContentShootButton({ content, access }) {
  const update = useUpdateContent(content.id);
  if (!access.canCompleteShoot || !isAllApproved(content) || content.moved_to_post_id) return null;

  const isCompleted = content.shoot_completed;
  const Icon = isCompleted ? Undo2 : Camera;
  const save = () =>
    update.mutate({
      data: { shoot_completed: !isCompleted },
      message: `"${content.item_name}" ${isCompleted ? "is not shot yet" : "is shot"}.`,
    });

  return (
    <Button type="button" variant="outline" size="sm" disabled={update.isPending} onClick={save}>
      {update.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <Icon aria-hidden="true" />}
      {isCompleted ? "Not shot yet" : "Shoot completed"}
    </Button>
  );
}

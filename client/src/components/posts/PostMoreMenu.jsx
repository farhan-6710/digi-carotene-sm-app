import { useState } from "react";
import { CalendarDays, Clapperboard, Trash2 } from "lucide-react";

import { DeletePostDialog } from "@/components/posts/DeletePostDialog";
import { MoreMenu } from "@/components/shared/MoreMenu";
import { buildPostsDayPath } from "@/constants/routes/postsRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

// The last actions on the page of a post: its day, its production plan and Delete. onDeleted: runs after a delete
export function PostMoreMenu({ post, onDeleted }) {
  const { can } = usePermission();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      <MoreMenu
        actions={[
          {
            label: "All posts of this day",
            Icon: CalendarDays,
            to: buildPostsDayPath(parseUrlDateParam(post.to_be_posted_date)),
          },
          post.plan_content && can("productionPlans.read")
            ? {
                label: "Production plan",
                Icon: Clapperboard,
                to: buildProductionPlanDetailPath(post.plan_content.production_plan_id),
              }
            : null,
          can("posts.delete", post)
            ? { label: "Delete post", Icon: Trash2, onSelect: () => setIsDeleteOpen(true), isDelete: true }
            : null,
        ]}
      />

      <DeletePostDialog post={post} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={onDeleted} />
    </>
  );
}

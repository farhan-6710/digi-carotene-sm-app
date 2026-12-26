import { useState } from "react";
import { CalendarDays, Clapperboard, Ellipsis, Trash2 } from "lucide-react";
import { Link } from "react-router";

import { DeletePostDialog } from "@/components/posts/DeletePostDialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { buildPostsDayPath } from "@/constants/routes/postsRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

// "More" on the page of a post: its day, its production plan and Delete. onDeleted: runs after a delete
export function PostMoreMenu({ post, onDeleted }) {
  const { can } = usePermission();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline">
            <Ellipsis aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">More</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem asChild>
            <Link to={buildPostsDayPath(parseUrlDateParam(post.to_be_posted_date))}>
              <CalendarDays aria-hidden="true" /> All posts of this day
            </Link>
          </DropdownMenuItem>
          {post.plan_content && can("productionPlans.read") ? (
            <DropdownMenuItem asChild>
              <Link to={buildProductionPlanDetailPath(post.plan_content.production_plan_id)}>
                <Clapperboard aria-hidden="true" /> Production plan
              </Link>
            </DropdownMenuItem>
          ) : null}
          {can("posts.delete", post) ? (
            <DropdownMenuItem className="text-destructive" onSelect={() => setIsDeleteOpen(true)}>
              <Trash2 aria-hidden="true" /> Delete post
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <DeletePostDialog post={post} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={onDeleted} />
    </>
  );
}

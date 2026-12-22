import { fetchPostById } from "@/services/posts/postsService";
import {
  fetchProductionPlanItemById,
  fetchProductionPlanItemByPostId,
} from "@/services/production-plans/productionPlanItemsService";
import { buildPostContentView } from "@/utils/posts/postContentViewUtils";

// Get a post with its content. The content comes from its production plan, or from the post itself.
// The post is null when the user may not see it
export async function fetchPostDetail(postId) {
  const post = await fetchPostById(postId);
  if (!post) return { post: null, content: null };

  const planItem =
    (await fetchProductionPlanItemById(post.source_production_plan_item_id)) ??
    (await fetchProductionPlanItemByPostId(post.id));
  return { post, content: buildPostContentView(post, planItem) };
}

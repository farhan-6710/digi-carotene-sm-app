import { useCallback } from "react";

import { buildPostContentView } from "@/utils/posts/postContentViewUtils";
import {
  fetchProductionPlanItemById,
  fetchProductionPlanItemByPostId,
} from "@/services/production-plans/productionPlanItemsService";
import { fetchPostById } from "@/services/posts/postsService";
import { useFetch } from "@/hooks/shared/useFetch";

const EMPTY = { post: null, contentView: null };

async function loadPlanContentForPost(post) {
  if (post.source_production_plan_item_id) {
    const byId = await fetchProductionPlanItemById(
      post.source_production_plan_item_id,
    );
    if (byId) return byId;
  }
  return fetchProductionPlanItemByPostId(post.id);
}

export function usePostDetailQuery(postId) {
  const load = useCallback(async () => {
    if (!postId) return EMPTY;
    const post = await fetchPostById(postId);
    if (!post) return EMPTY;
    const planContent = await loadPlanContentForPost(post);
    return {
      post,
      contentView: buildPostContentView(post, planContent),
    };
  }, [postId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, EMPTY);

  return {
    post: data.post,
    contentView: data.contentView,
    isLoading,
    error,
    setError,
    reload,
  };
}

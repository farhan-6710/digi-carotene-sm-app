import { fetchPostById } from "@/services/posts/postsService";
import { buildPostContentView } from "@/utils/posts/postContentViewUtils";

// Get a post with its content. The content comes from its production plan, or from the post itself.
// The post is null when the user may not see it
export async function fetchPostDetail(postId) {
  const post = await fetchPostById(postId);
  if (!post) return { post: null, content: null };
  return { post, content: buildPostContentView(post, post.plan_content) };
}

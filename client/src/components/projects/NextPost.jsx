import { ProjectNextStep } from "@/components/projects/ProjectNextStep";
import { groupClientPosts } from "@/utils/client-portal/clientPosts";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { getPostTitle } from "@/utils/posts/postNames";

// The post of a project that goes out next, for a client or a guest: the last row of the top card
export function NextPost({ posts }) {
  const [post] = groupClientPosts(posts).coming;
  if (!post) return <ProjectNextStep title="Next post">No post is planned at the moment.</ProjectNextStep>;

  return (
    <ProjectNextStep title="Next post">
      {getPostTitle(post)}
      <span className="block font-normal text-muted-foreground">
        {toDayAndTimeText(post.to_be_posted_date, post.to_be_posted_time)}
      </span>
    </ProjectNextStep>
  );
}

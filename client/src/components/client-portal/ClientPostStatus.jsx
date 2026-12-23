import { StatusLabel } from "@/components/shared/StatusLabel";
import { CLIENT_POST_STATUS_LABELS } from "@/constants/client-portal/clientStatusWords";
import { POST_STEPS } from "@/constants/posts/postSteps";

// How far a post is, in the words of a client, with the same bar as for the team
export function ClientPostStatus({ post, className }) {
  return (
    <StatusLabel label={CLIENT_POST_STATUS_LABELS[post.status]} {...POST_STEPS[post.status]} className={className} />
  );
}

import { format } from "date-fns";

import { parseDateTime } from "@/utils/posts/postDelayUtils";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

export function formatApprovalPostingTimeLabel(request) {
  const { date, time } = request.post_payload.toBePostedOn;
  const postingAt = parseDateTime(date, time);

  if (!postingAt) {
    return `${date} · ${time}`;
  }

  return keepTimeTogether(format(postingAt, "MMM d, yyyy · h:mm a"));
}

export function formatApprovalPostLabel(request) {
  const projectName = request.project_name ?? "Unknown project";
  const postTitle = request.post_payload.postTitle?.trim();

  return postTitle ? `${projectName} — ${postTitle}` : projectName;
}

export function formatApprovalProjectLabel(request) {
  if (request.client_name) {
    return `${request.project_name ?? "Unknown project"} (${request.client_name})`;
  }

  return request.project_name ?? "Unknown project";
}

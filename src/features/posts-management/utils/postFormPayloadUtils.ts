import { toRepositoryDateTime } from "@/features/posts-management/utils/postScheduleUtils";
import type { PostFormValues } from "@/features/posts-management/types/postForm";

export function validatePostForm(values: PostFormValues): string | null {
  const toBePostedOn = toRepositoryDateTime(values.toBePostedOn);
  const posted =
    values.clientStatus === "posted"
      ? toRepositoryDateTime(values.postedOn)
      : null;
  const hasPostedInput = Boolean(
    values.clientStatus === "posted" &&
      values.postedOn &&
      (values.postedOn.time.trim() ||
        values.postedOn.day ||
        values.postedOn.month ||
        values.postedOn.year),
  );

  if (!values.projectId.trim()) {
    return "Project is required.";
  }

  if (!toBePostedOn) {
    return "To be posted on requires both date and time.";
  }

  if (hasPostedInput && !posted) {
    return "Posted on requires both date and time, or leave both empty.";
  }

  return null;
}

export function postFormToPayload(values: PostFormValues) {
  const toBePostedOn = toRepositoryDateTime(values.toBePostedOn)!;
  const posted =
    values.clientStatus === "posted"
      ? toRepositoryDateTime(values.postedOn)
      : null;

  return {
    projectId: values.projectId.trim(),
    postTitle: values.postTitle.trim() || null,
    postType: values.postType,
    socials: values.socials.length > 0 ? values.socials : null,
    postLinks: values.postLinks,
    toBePostedOn,
    posted,
    status: values.clientStatus,
  };
}

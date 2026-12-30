import { DEFAULT_POST_TYPE } from "@/constants/posts/postsManagement";

// The form starts from the saved content, or empty for a new one (content: null)
export function toContentForm(content) {
  return {
    itemName: content?.item_name ?? "",
    shootDate: content?.shoot_date ?? "",
    contextDescription: content?.context_description ?? "",
    contentPillar: content?.content_pillar ?? "",
    script: content?.script ?? "",
    referenceLink: content?.reference_link ?? "",
    postType: content?.post_type || DEFAULT_POST_TYPE,
    socials: content?.socials ?? [],
    shootNotes: content?.shoot_notes ?? "",
  };
}

// What the server saves. It trims the text and checks every value. The approvals are not part of the form, so saving
// it never takes back an answer that somebody gave in the meantime
export function toContentData(form) {
  return {
    item_name: form.itemName,
    shoot_date: form.shootDate,
    context_description: form.contextDescription,
    content_pillar: form.contentPillar,
    script: form.script,
    reference_link: form.referenceLink,
    post_type: form.postType,
    socials: form.socials,
    shoot_notes: form.shootNotes,
  };
}

// A copy of content for the same plan. Its approvals, shoot notes and "shoot completed" start again
export function toContentCopy(content) {
  return {
    item_name: `${content.item_name} (copy)`,
    shoot_date: content.shoot_date,
    context_description: content.context_description,
    content_pillar: content.content_pillar,
    script: content.script,
    reference_link: content.reference_link,
    post_type: content.post_type || DEFAULT_POST_TYPE,
    socials: content.socials,
  };
}

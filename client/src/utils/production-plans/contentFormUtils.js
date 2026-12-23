import { DEFAULT_POST_TYPE } from "@/constants/posts/postsManagement";

// The form on a content card starts from the saved content
export function toContentForm(content) {
  return {
    itemName: content.item_name,
    shootDate: content.shoot_date || "",
    contextDescription: content.context_description || "",
    contentPillar: content.content_pillar || "",
    script: content.script || "",
    referenceLink: content.reference_link || "",
    postType: content.post_type || DEFAULT_POST_TYPE,
    socials: content.socials ?? [],
    managerApproval: content.manager_approval,
    shootInchargeApproval: content.shoot_incharge_approval,
    clientApproval: content.client_approval,
    shootCompleted: content.shoot_completed,
    shootNotes: content.shoot_notes || "",
  };
}

// What the server saves. It trims the text and checks every value. The approvals always go along, the details only
// while they are being edited, and "shoot completed" only when the user may change it
export function toContentData(form, { editingDetails, canEditShootCompleted }) {
  const approvals = {
    manager_approval: form.managerApproval,
    shoot_incharge_approval: form.shootInchargeApproval,
    client_approval: form.clientApproval,
  };
  const details = {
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
  return {
    ...(editingDetails ? details : {}),
    ...approvals,
    ...(canEditShootCompleted ? { shoot_completed: form.shootCompleted } : {}),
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

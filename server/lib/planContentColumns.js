import { isId } from "./checkId";
import { cleanText } from "./cleanText";
import { isDate } from "./isDate";
import { isFilled } from "./isFilled";
import { isPlatformList, isPostType } from "./postColumns";
import { isCodeLink } from "./projectColumns";

export const CONTENT_TABLE = "production_plan_items";
export const CONTENT_COLUMNS = `id, production_plan_id, item_name, shoot_date, context_description, content_pillar,
  script, reference_link, manager_approval, shoot_incharge_approval, client_approval, shoot_completed, shoot_notes,
  post_type, socials, moved_to_post_id, created_at, updated_at`;

export const CONTENT_NOT_FOUND = { error: "Content not found." };

const APPROVALS = ["manager_approval", "shoot_incharge_approval", "client_approval"];
const APPROVAL_STATUSES = ["pending", "approved", "rejected"];
const TEXTS = ["context_description", "content_pillar", "script", "reference_link", "shoot_notes"];

const isTextOrEmpty = (value) => value == null || typeof value === "string";

// Why this content can't be saved, or null when it can. A value that was not sent stays as it is
export function findContentProblem(content) {
  const { item_name, shoot_date, post_type, socials, shoot_completed } = content;

  if (item_name !== undefined && !isFilled(item_name)) return "Content title is required.";
  if (shoot_date && !isDate(shoot_date)) return "Enter a valid shoot date.";
  if (!TEXTS.every((name) => isTextOrEmpty(content[name]))) return "The details of this content are not valid.";
  if (isCodeLink(content.reference_link)) return "Enter a valid web address.";
  if (post_type !== undefined && !isPostType(post_type)) return "Pick a post type from the list.";
  if (socials != null && !isPlatformList(socials)) return "Pick platforms from the list.";
  if (!APPROVALS.every((name) => content[name] === undefined || APPROVAL_STATUSES.includes(content[name]))) {
    return "Pick an approval from the list.";
  }
  if (shoot_completed !== undefined && typeof shoot_completed !== "boolean") return "Pick shoot completed or not.";
  return null;
}

// Why "Shoot completed" can't change like this, or null when it can. Who may change it, and who may change
// an approval, is checked by the database (guard_plan_item_approvals)
export function findShootCompletedProblem(saved, content) {
  if (content.shoot_completed === undefined || content.shoot_completed === saved.shoot_completed) return null;
  if (saved.moved_to_post_id) return "This content was already moved to the postings calendar.";

  const isAllApproved = APPROVALS.every((name) => (content[name] ?? saved[name]) === "approved");
  return isAllApproved ? null : "Shoot completed is available once all three approvals are approved.";
}

// The columns to save. A value that was not sent is undefined, and the database keeps what it has
export function toContentColumns(content) {
  const toText = (value) => (value === undefined ? undefined : cleanText(value));
  return {
    item_name: content.item_name?.trim(),
    shoot_date: content.shoot_date === undefined ? undefined : content.shoot_date || null,
    context_description: toText(content.context_description),
    content_pillar: toText(content.content_pillar),
    script: toText(content.script),
    reference_link: toText(content.reference_link),
    shoot_notes: toText(content.shoot_notes),
    post_type: content.post_type,
    socials: content.socials?.length === 0 ? null : content.socials,
    manager_approval: content.manager_approval,
    shoot_incharge_approval: content.shoot_incharge_approval,
    client_approval: content.client_approval,
  };
}

// The production plan content that a post was made from. Null when there is none, or the user may not see it
export async function findContentOfPost(supabase, post) {
  const select = () => supabase.from(CONTENT_TABLE).select(CONTENT_COLUMNS).limit(1);
  const sourceId = post.source_production_plan_item_id;

  if (isId(sourceId)) {
    const { data } = await select().eq("id", sourceId).throwOnError();
    if (data.length) return data[0];
  }
  const { data } = await select().eq("moved_to_post_id", post.id).throwOnError();
  return data[0] ?? null;
}

import { isId } from "./checkId";
import { cleanText } from "./cleanText";
import { isDate } from "./dates";
import { isTime } from "./indiaTime";
import { isCodeLink } from "./isCodeLink";
import { pick } from "./pick";

// What the app shows of a post
export const POST_COLUMNS = `id, project_id, post_title, post_type, socials, post_links, to_be_posted_date,
  to_be_posted_time, posted_date, posted_time, status, content_pillar, context_description, script, reference_link,
  shoot_date, shoot_notes, source_production_plan_item_id, created_by, created_at,
  projects:dc_sm_projects ( project_name, clients:dc_clients ( client_name ) )`;

// What the client portal shows of a post
const PORTAL_FIELDS = [
  "id", "project_name", "post_title", "post_type", "socials", "post_links", "to_be_posted_date", "to_be_posted_time",
  "posted_date", "posted_time", "status",
];

export const POST_NOT_FOUND = { error: "Post not found." };

const PLATFORMS = ["Instagram", "Facebook", "LinkedIn", "YouTube", "Google"];
const TYPES = ["single_post", "carousel", "reel", "story", "video"];
const STATUSES = ["editing", "sent_for_approval", "changes_suggested", "approved", "scheduled", "posted"];

export const isPostStatus = (value) => STATUSES.includes(value);
export const isPostType = (value) => TYPES.includes(value);

const isTextOrEmpty = (value) => value == null || typeof value === "string";
const isDateTime = (value) => isDate(value?.date) && isTime(value?.time);
export const isPlatformList = (value) => Array.isArray(value) && value.every((platform) => PLATFORMS.includes(platform));
const isLinkList = (value) =>
  typeof value === "object" && !Array.isArray(value) && Object.values(value).every(isTextOrEmpty);

// Why this post can't be saved, or null when it can. The form shows this text in a toast.
// `!= null` skips a value that is empty or was not sent
export function findPostProblem(post) {
  const { postLinks, referenceLink, shootDate, sourceProductionPlanItemId } = post;

  if (!post.projectId) return "Project is required.";
  if (!isId(post.projectId)) return "Please select a valid project or create one first.";
  if (!isTextOrEmpty(post.postTitle)) return "Enter a valid post title.";
  if (!isPostType(post.postType)) return "Pick a post type from the list.";
  if (post.socials != null && !isPlatformList(post.socials)) return "Pick platforms from the list.";
  if (!isDateTime(post.toBePostedOn)) return "Planned date requires both date and time.";
  if (!isPostStatus(post.status)) return "Pick a status from the list.";
  if (post.posted != null && !isDateTime(post.posted)) {
    return "Posted on requires both date and time, or leave both empty.";
  }
  if (postLinks != null && !isLinkList(postLinks)) return "Enter a valid web address.";
  if ([referenceLink, ...Object.values(postLinks ?? {})].some(isCodeLink)) return "Enter a valid web address.";

  // The content that comes along from a production plan
  const texts = [post.contentPillar, post.contextDescription, post.script, referenceLink, post.shootNotes];
  if (!texts.every(isTextOrEmpty)) return "The content of this post is not valid.";
  if (shootDate && !isDate(shootDate)) return "Enter a valid shoot date.";
  if (sourceProductionPlanItemId != null && !isId(sourceProductionPlanItemId)) return "Pick content from the plan.";
  return null;
}

// The columns that a new post and a changed post save. Only a posted post has a posted date and time
export function toPostColumns(post) {
  const posted = post.status === "posted" ? post.posted : null;
  return {
    project_id: post.projectId,
    post_title: cleanText(post.postTitle),
    post_type: post.postType,
    socials: post.socials ?? null,
    post_links: post.postLinks ?? {},
    to_be_posted_date: post.toBePostedOn.date,
    to_be_posted_time: post.toBePostedOn.time,
    posted_date: posted?.date ?? null,
    posted_time: posted?.time ?? null,
    status: post.status,
  };
}

// A new post also saves the content of its production plan. Empty text is saved as null
export function toNewPostColumns(post) {
  return {
    ...toPostColumns(post),
    content_pillar: post.contentPillar || null,
    context_description: post.contextDescription || null,
    script: post.script || null,
    reference_link: post.referenceLink || null,
    shoot_date: post.shootDate || null,
    shoot_notes: post.shootNotes || null,
    source_production_plan_item_id: post.sourceProductionPlanItemId ?? null,
  };
}

// A post with the names of its project and client, instead of their rows
export function toPost({ projects, ...post }) {
  return { ...post, project_name: projects?.project_name, client_name: projects?.clients?.client_name };
}

// A post as a client gets it. Everything else stays with the team
export const toClientPost = (row) => pick(toPost(row), PORTAL_FIELDS);

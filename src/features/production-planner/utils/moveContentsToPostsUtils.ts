import { DEFAULT_POST_TIME } from "@/features/posts-management/constants/postSchedule";
import { DEFAULT_POST_TYPE } from "@/features/posts-management/constants/postsManagement";
import type { CreatePostInput } from "@/features/posts-management/types/postInputs";
import type { ProductionPlanContent } from "@/features/production-planner/types/types";

/** Shoot-completed content that has not been moved to the postings calendar yet. */
export function canMoveContentToPosts(content: ProductionPlanContent): boolean {
  return content.shoot_completed && !content.moved_to_post_id;
}

export function getContentPostScheduleDate(content: ProductionPlanContent, planShootDate: string): string | null {
  return content.shoot_date?.trim() || planShootDate.trim() || null;
}

/** The editing post created from plan content. Throws when there is no date to schedule it on. */
export function toPostFromContent(
  content: ProductionPlanContent,
  projectId: string,
  planShootDate: string,
): CreatePostInput {
  const date = getContentPostScheduleDate(content, planShootDate);
  if (!date) throw new Error(`"${content.item_name}" needs a shoot date before it can be moved.`);
  return {
    projectId,
    postTitle: content.item_name.trim() || null,
    postType: content.post_type || DEFAULT_POST_TYPE,
    socials: content.socials?.length ? content.socials : null,
    postLinks: null,
    toBePostedOn: { date, time: DEFAULT_POST_TIME },
    posted: null,
    status: "editing",
    contentPillar: content.content_pillar,
    contextDescription: content.context_description,
    script: content.script,
    referenceLink: content.reference_link,
    shootDate: content.shoot_date,
    shootNotes: content.shoot_notes,
    sourceProductionPlanItemId: content.id,
  };
}

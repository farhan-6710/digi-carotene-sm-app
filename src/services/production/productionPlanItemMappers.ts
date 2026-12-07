import { DEFAULT_POST_TYPE } from "@/features/posts-management/constants/postsManagement";
import type {
  CreateProductionPlanContentInput,
  UpdateProductionPlanContentInput,
} from "@/features/production-planner/types/types";

export function toItemColumns(input: CreateProductionPlanContentInput) {
  return {
    production_plan_id: input.productionPlanId,
    item_name: input.itemName,
    shoot_date: input.shootDate || null,
    context_description: input.contextDescription || null,
    content_pillar: input.contentPillar || null,
    script: input.script || null,
    reference_link: input.referenceLink || null,
    manager_approval: input.managerApproval || "pending",
    shoot_incharge_approval: input.shootInchargeApproval || "pending",
    client_approval: input.clientApproval || "pending",
    shoot_completed: input.shootCompleted ?? false,
    shoot_notes: input.shootNotes || null,
    post_type: input.postType || DEFAULT_POST_TYPE,
    socials: input.socials?.length ? input.socials : null,
    moved_to_post_id: input.movedToPostId || null,
  };
}

/** Only the fields present in the input. */
export function toItemUpdateColumns(input: UpdateProductionPlanContentInput) {
  const cols: Record<string, unknown> = {};
  if (input.itemName !== undefined) cols.item_name = input.itemName;
  if (input.shootDate !== undefined) cols.shoot_date = input.shootDate;
  if (input.contextDescription !== undefined)
    cols.context_description = input.contextDescription;
  if (input.contentPillar !== undefined) cols.content_pillar = input.contentPillar;
  if (input.script !== undefined) cols.script = input.script;
  if (input.referenceLink !== undefined) cols.reference_link = input.referenceLink;
  if (input.managerApproval !== undefined)
    cols.manager_approval = input.managerApproval;
  if (input.shootInchargeApproval !== undefined)
    cols.shoot_incharge_approval = input.shootInchargeApproval;
  if (input.clientApproval !== undefined)
    cols.client_approval = input.clientApproval;
  if (input.shootCompleted !== undefined)
    cols.shoot_completed = input.shootCompleted;
  if (input.shootNotes !== undefined) cols.shoot_notes = input.shootNotes;
  if (input.postType !== undefined) cols.post_type = input.postType;
  if (input.socials !== undefined)
    cols.socials = input.socials?.length ? input.socials : null;
  if (input.movedToPostId !== undefined)
    cols.moved_to_post_id = input.movedToPostId;
  return cols;
}

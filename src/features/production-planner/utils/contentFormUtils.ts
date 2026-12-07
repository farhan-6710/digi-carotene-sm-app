import { DEFAULT_POST_TYPE, type SocialPlatform } from "@/features/posts-management/constants/postsManagement";
import type { ContentFormValues } from "@/features/production-planner/types/contentCard";
import type { ProductionPlanContentSavePayload } from "@/features/production-planner/types/contentActions";
import type { CreateProductionPlanContentInput, ProductionPlanContent } from "@/features/production-planner/types/types";

export function contentToFormValues(content: ProductionPlanContent): ContentFormValues {
  return {
    itemName: content.item_name,
    shootDate: content.shoot_date || "",
    contextDescription: content.context_description || "",
    contentPillar: content.content_pillar || "",
    script: content.script || "",
    referenceLink: content.reference_link || "",
    postType: content.post_type || DEFAULT_POST_TYPE,
    socials: (content.socials ?? []) as SocialPlatform[],
    managerApproval: content.manager_approval,
    shootInchargeApproval: content.shoot_incharge_approval,
    clientApproval: content.client_approval,
    shootCompleted: content.shoot_completed,
    shootNotes: content.shoot_notes || "",
  };
}

/**
 * Save payload. When details are not being edited, the saved detail fields are sent back unchanged.
 * Approvals always come from the form; "shoot completed" only when the user may change it.
 */
export function buildContentPayload(
  content: ProductionPlanContent,
  values: ContentFormValues,
  { editingDetails, canEditShootCompleted }: { editingDetails: boolean; canEditShootCompleted: boolean },
): ProductionPlanContentSavePayload {
  const details = editingDetails
    ? {
        itemName: values.itemName.trim(),
        shootDate: values.shootDate.trim() || null,
        contextDescription: values.contextDescription.trim() || null,
        contentPillar: values.contentPillar.trim() || null,
        script: values.script.trim() || null,
        referenceLink: values.referenceLink.trim() || null,
        postType: values.postType,
        socials: values.socials.length > 0 ? values.socials : null,
        shootNotes: values.shootNotes.trim() || null,
      }
    : {
        itemName: content.item_name,
        shootDate: content.shoot_date,
        contextDescription: content.context_description,
        contentPillar: content.content_pillar,
        script: content.script,
        referenceLink: content.reference_link,
        postType: content.post_type || DEFAULT_POST_TYPE,
        socials: content.socials,
        shootNotes: content.shoot_notes,
      };
  return {
    ...details,
    managerApproval: values.managerApproval,
    shootInchargeApproval: values.shootInchargeApproval,
    clientApproval: values.clientApproval,
    shootCompleted: canEditShootCompleted ? values.shootCompleted : content.shoot_completed,
  };
}

/** A copy of content for the same plan, with approvals and shoot state reset. */
export function toDuplicateContentInput(
  content: ProductionPlanContent,
  productionPlanId: string,
): CreateProductionPlanContentInput {
  return {
    productionPlanId,
    itemName: `${content.item_name} (copy)`,
    shootDate: content.shoot_date,
    contextDescription: content.context_description,
    contentPillar: content.content_pillar,
    script: content.script,
    referenceLink: content.reference_link,
    postType: content.post_type,
    socials: content.socials,
    managerApproval: "pending",
    shootInchargeApproval: "pending",
    clientApproval: "pending",
    shootCompleted: false,
    shootNotes: null,
  };
}

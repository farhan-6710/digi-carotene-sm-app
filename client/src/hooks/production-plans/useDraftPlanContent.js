import { useCallback, useState } from "react";

const DRAFT_PLAN_CONTENT_ID = "draft";

function buildDraftPlanContent(productionPlanId) {
  return {
    id: DRAFT_PLAN_CONTENT_ID,
    production_plan_id: productionPlanId,
    item_name: "",
    shoot_date: null,
    context_description: null,
    content_pillar: null,
    script: null,
    reference_link: null,
    manager_approval: "pending",
    shoot_incharge_approval: "pending",
    client_approval: "pending",
    shoot_completed: false,
    shoot_notes: null,
    post_type: "single_post",
    socials: null,
    moved_to_post_id: null,
    created_at: "",
    updated_at: "",
  };
}

// New content that is not saved yet, shown as a card at the end of the plan
export function useDraftPlanContent(productionPlanId) {
  const [draftContent, setDraftContent] = useState(null);
  const [draftFocusKey, setDraftFocusKey] = useState(0);

  const startDraft = useCallback(() => {
    setDraftContent(
      (current) => current ?? buildDraftPlanContent(productionPlanId),
    );
    setDraftFocusKey((key) => key + 1);
  }, [productionPlanId]);

  const discardDraft = useCallback(() => {
    setDraftContent(null);
  }, []);

  const isDraftId = useCallback(
    (id) => Boolean(draftContent && id === draftContent.id),
    [draftContent],
  );

  return {
    draftContent,
    draftFocusKey,
    startDraft,
    discardDraft,
    isDraftId,
  };
}

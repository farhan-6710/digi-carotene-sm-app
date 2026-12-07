import { ProductionPlanContentCard } from "@/features/production-planner/components/ProductionPlanContentCard";
import { useProductionPlanLightbox } from "@/features/production-planner/hooks/useProductionPlanLightbox";
import { useScrollToDraft } from "@/features/production-planner/hooks/useScrollToDraft";
import type { ProductionPlanContentCardsProps } from "@/features/production-planner/types/contentsList";
import { canMoveContentToPosts } from "@/features/production-planner/utils/moveContentsToPostsUtils";

/** The visible content cards, plus the unsaved draft card at the end. */
export function ProductionPlanContentCards({
  list,
  filteredContents,
}: ProductionPlanContentCardsProps) {
  const { contents, canMoveToPosts = false, selectedContentIds = [], draftContent = null } = list;
  const draftRef = useScrollToDraft(draftContent, list.draftFocusKey ?? 0);
  const { openAt } = useProductionPlanLightbox();
  const cardProps = {
    canEditManagerApproval: list.canEditManagerApproval,
    canEditShootInchargeApproval: list.canEditShootInchargeApproval,
    canEditClientApproval: list.canEditClientApproval,
    canEditShootCompleted: list.canEditShootCompleted ?? false,
    lockDetails: list.lockDetails ?? false,
    showMutations: list.showMutations ?? true,
    onSave: list.onSave,
    onDuplicate: list.onDuplicate,
    onDelete: list.onDelete,
  };

  return (
    <div className="space-y-3">
      {filteredContents.map((content) => (
        <ProductionPlanContentCard
          {...cardProps}
          key={content.id}
          content={content}
          index={Math.max(0, contents.findIndex((item) => item.id === content.id))}
          canEdit={list.canEdit}
          selectable={canMoveToPosts && canMoveContentToPosts(content)}
          selected={selectedContentIds.includes(content.id)}
          onToggleSelected={() => list.onToggleContentSelected?.(content.id)}
          onOpenLightbox={() => openAt(content.id)}
        />
      ))}
      {draftContent ? (
        <div ref={draftRef} className="scroll-mb-6">
          <ProductionPlanContentCard
            {...cardProps}
            key={draftContent.id}
            content={draftContent}
            index={contents.length}
            canEdit
            isDraft
            onDiscard={list.onDiscardDraft}
          />
        </div>
      ) : null}
    </div>
  );
}

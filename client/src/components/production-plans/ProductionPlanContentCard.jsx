import { ContentCardApprovals } from "@/components/production-plans/ContentCardApprovals";
import { ContentCardConfirmations } from "@/components/production-plans/ContentCardConfirmations";
import { ContentCardDetails } from "@/components/production-plans/ContentCardDetails";
import { ContentCardFooter } from "@/components/production-plans/ContentCardFooter";
import { ContentCardHeader } from "@/components/production-plans/ContentCardHeader";
import { ContentShootCompleted } from "@/components/production-plans/ContentShootCompleted";
import { CONTENT_CARD_INTERACTIVE_SELECTOR } from "@/constants/production-plans/planContents";
import { useContentCard } from "@/hooks/production-plans/useContentCard";
import { cn } from "@/lib/utils";

// One piece of content: its details, approvals and buttons
export function ProductionPlanContentCard(props) {
  const { content, isDraft = false, onOpenLightbox } = props;
  const card = useContentCard(props);
  const opensLightbox = Boolean(onOpenLightbox) && !card.isEditing && !isDraft;

  // Clicks on controls inside the card must not open the lightbox.
  const handleClick = (event) => {
    const target = event.target;
    if (opensLightbox && !target?.closest(CONTENT_CARD_INTERACTIVE_SELECTOR)) onOpenLightbox?.();
  };
  const handleKeyDown = (event) => {
    if (!opensLightbox || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    onOpenLightbox?.();
  };

  return (
    <>
      <article
        role={opensLightbox ? "button" : undefined}
        tabIndex={opensLightbox ? 0 : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          "rounded-xl border border-border/80 bg-card shadow-sm",
          card.isEditing && "ring-1 ring-primary/20",
          opensLightbox && "cursor-pointer transition hover:border-ring/40 hover:bg-muted/20",
        )}
      >
        <ContentCardHeader
          content={content}
          index={props.index}
          editingDetails={card.editingDetails}
          isDraft={isDraft}
          showStatus={!card.isEditing}
          overallStatus={card.overallStatus}
          selectable={Boolean(props.selectable)}
          selected={Boolean(props.selected)}
          onToggleSelected={props.onToggleSelected}
        />

        <div className="space-y-4 px-4 py-4 sm:px-5">
          <ContentCardDetails {...card} content={content} expandDetails={Boolean(props.expandDetails)} />
          <ContentCardApprovals
            values={card.values}
            isSaving={card.isSaving}
            canEditManagerApproval={props.canEditManagerApproval}
            canEditShootInchargeApproval={props.canEditShootInchargeApproval}
            canEditClientApproval={props.canEditClientApproval}
            onApprovalChange={card.changeApproval}
          />
          <ContentShootCompleted
            canEdit={Boolean(props.canEditShootCompleted)}
            canToggle={card.canToggleShootCompleted}
            allApprovalsDone={card.allApprovalsDone}
            checked={card.isEditing ? card.values.shootCompleted : content.shoot_completed}
            completed={content.shoot_completed}
            isSaving={card.isSaving}
            onChange={(checked) => {
              if (card.canToggleShootCompleted && !card.isSaving) card.requestShootCompleted(checked);
            }}
          />
        </div>

        {props.canEdit ? (
          <ContentCardFooter
            isEditing={card.isEditing}
            isSaving={card.isSaving}
            canSave={Boolean(props.lockDetails || card.values.itemName.trim())}
            showMutations={props.showMutations ?? true}
            onEdit={card.startEdit}
            onCancel={card.cancel}
            onSave={card.saveEdits}
            onDuplicate={card.duplicate}
            onDelete={() => card.setIsDeleteOpen(true)}
          />
        ) : null}
      </article>

      <ContentCardConfirmations itemName={content.item_name} card={card} />
    </>
  );
}

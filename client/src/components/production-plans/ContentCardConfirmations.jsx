import { ConfirmationModal } from "@/components/shared/ConfirmationModal";

// Delete-content and shoot-completed confirmations.
export function ContentCardConfirmations({ itemName, card }) {
  const marking = card.pendingShootCompleted === true;

  return (
    <>
      <ConfirmationModal
        open={card.isDeleteOpen}
        onOpenChange={card.setIsDeleteOpen}
        title="Delete content?"
        description={`Are you sure you want to delete "${itemName}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={card.isSaving}
        onConfirm={card.confirmDelete}
      />
      <ConfirmationModal
        open={card.pendingShootCompleted !== null}
        onOpenChange={(open) => {
          if (!open) card.closeShootConfirm();
        }}
        title={marking ? "Mark shoot completed?" : "Clear shoot completed?"}
        description={
          marking
            ? `Confirm that the shoot for "${itemName}" is done.`
            : `Mark "${itemName}" as not completed? Shoot notes are kept.`
        }
        confirmLabel={marking ? "Mark completed" : "Clear"}
        confirmVariant={marking ? "default" : "destructive"}
        loading={card.isSaving}
        onConfirm={card.confirmShootCompleted}
      />
    </>
  );
}

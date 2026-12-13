import type { LeadCloseFlowDialogsProps } from "@/features/crm/types/formComponents";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

/** Confirm dialog for closing an Up-next item or timeline activity. */
export function LeadCloseFlowDialogs({ flow }: LeadCloseFlowDialogsProps) {
  const label = flow.target?.label.toLowerCase() ?? "activity";

  return (
    <ConfirmationModal
      open={flow.step === "confirm"}
      onOpenChange={(open) => {
        if (!open) flow.cancel();
      }}
      title={`Close ${label}?`}
      description="Mark this as done. You can still add a note on the lead afterward."
      cancelLabel="Cancel"
      confirmLabel={flow.isSaving ? "Saving..." : "Proceed"}
      loading={flow.isSaving}
      onConfirm={() => void flow.confirmClose()}
    />
  );
}

import { RefreshCw } from "lucide-react";

import { CutProgressBar } from "@/components/results/shared/CutProgressBar";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";

// The progress window while the numbers of an account are loaded again: how far it is, and what it does now.
// Only Cancel closes it. footnote: one more line about these numbers
export function UpdateNumbersDialog({ open, percent, label, onCancel, footnote, title = "Updating the numbers" }) {
  return (
    <Modal
      open={open}
      onOpenChange={() => undefined}
      icon={RefreshCw}
      title={title}
      description="You get the numbers of the last 90 days. This can take a few minutes, so keep this tab open."
      size="medium"
      showCloseButton={false}
      onEscapeKeyDown={(event) => event.preventDefault()}
      onInteractOutside={(event) => event.preventDefault()}
      footer={
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      }
    >
      <div className="space-y-2">
        <div className="flex items-end justify-between gap-4">
          <p aria-live="polite" className="min-w-0 text-muted-foreground">{label}</p>
          <p aria-hidden="true" className="big-number shrink-0">{percent}%</p>
        </div>
        <CutProgressBar percent={percent} label={title} />
      </div>
      {footnote ? <p className="text-xs text-muted-foreground">{footnote}</p> : null}
    </Modal>
  );
}

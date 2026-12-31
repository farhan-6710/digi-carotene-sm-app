import { CutProgressBar } from "@/components/results/shared/CutProgressBar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

// The progress window while the numbers of an account are loaded again: how far it is, and what it does now.
// Only Cancel closes it. footnote: one more line about these numbers
export function UpdateNumbersDialog({ open, percent, label, onCancel, footnote, title = "Updating the numbers" }) {
  return (
    <Dialog open={open} onOpenChange={() => undefined}>
      <DialogContent
        showCloseButton={false}
        className="gap-5 sm:max-w-md"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <div className="space-y-3">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <DialogTitle>{title}</DialogTitle>
              <p aria-live="polite" className="text-muted-foreground">{label}</p>
            </div>
            <p aria-hidden="true" className="big-number shrink-0">{percent}%</p>
          </div>
          <CutProgressBar percent={percent} label={title} />
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1 text-xs text-muted-foreground">
            <DialogDescription className="text-xs">
              You get the numbers of the last 90 days. This can take a few minutes, so keep this tab open.
            </DialogDescription>
            {footnote ? <p>{footnote}</p> : null}
          </div>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

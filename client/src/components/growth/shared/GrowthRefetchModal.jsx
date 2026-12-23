import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

// The progress window while the numbers of an account are loaded again
export function GrowthRefetchModal({
  open,
  percent,
  label,
  onCancel,
  footnote,
  title = "Refreshing account data",
  description = "Pulling the last 90 days and updating this account. This can take a few minutes — please keep this tab open.",
  cancelLabel = "Cancel refetch",
}) {
  return (
    <Dialog open={open} onOpenChange={() => undefined}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-md"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          <LoadingSpinner size="lg" />
          <p className="text-center text-sm text-muted-foreground">{label}</p>
          <div className="w-full space-y-2">
            <Progress value={percent} />
            <p className="text-center text-sm font-medium tabular-nums">
              {percent}%
            </p>
          </div>
          {footnote ? (
            <p className="text-center text-xs text-muted-foreground">{footnote}</p>
          ) : null}
        </div>

        <DialogFooter className="sm:justify-center">
          <Button type="button" variant="outline" onClick={onCancel}>
            {cancelLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

import { EmailRecipientChips } from "@/features/growth-and-analytics/components/custom-report/EmailRecipientChips";
import { useEmailRecipients } from "@/features/growth-and-analytics/hooks/reports/useEmailRecipients";
import type { CustomReportEmailModalProps } from "@/features/growth-and-analytics/types/customReportComponents";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";

export function CustomReportEmailModal({
  open,
  onOpenChange,
  isSending,
  onSend,
}: CustomReportEmailModalProps) {
  const recipients = useEmailRecipients(onSend);
  const { emails, draft, setDraft, error, addEmail, onKeyDown, handleSend } = recipients;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isSending) return;
        if (!next) recipients.resetDraft();
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Email report PDF</DialogTitle>
          <DialogDescription>
            Add one or more recipients. Each will receive the generated PDF.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex gap-2">
            <Input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="name@company.com"
              disabled={isSending}
            />
            <Button
              type="button"
              variant="outline"
              onClick={addEmail}
              disabled={isSending}
            >
              Add
            </Button>
          </div>

          <EmailRecipientChips
            emails={emails}
            disabled={isSending}
            onRemove={recipients.removeEmail}
          />

          {error ? <p className="text-xs text-destructive">{error}</p> : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isSending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" disabled={isSending} onClick={() => void handleSend()}>
            {isSending ? "Sending…" : "Send PDF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

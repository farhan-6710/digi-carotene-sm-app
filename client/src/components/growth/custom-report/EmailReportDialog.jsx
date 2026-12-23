import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TagInput } from "@/components/shared/TagInput";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { emailReport } from "@/services/growth/reportEmailService";
import { showToast } from "@/utils/shared/showToast";

// Asks for the addresses and emails the finished PDF. report: { pdf, from, to, accountCount }.
// The addresses stay after closing, for the next report
export function EmailReportDialog({ report, open, onOpenChange }) {
  const [emails, setEmails] = useState([]);

  // Send the PDF using the growth API. The server checks the addresses
  const emailMutation = useMutation({
    mutationFn: () => emailReport({ ...report, emails }),
    onSuccess: () => {
      showToast("success", `Report emailed to ${emails.length} recipient(s).`);
      onOpenChange(false);
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSending = emailMutation.isPending;

  const send = () => {
    if (emails.length === 0) {
      showToast("error", "Add at least one email.");
      return;
    }
    emailMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSending && onOpenChange(isOpen)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Email report PDF</DialogTitle>
          <DialogDescription>
            Add one or more recipients. Each will receive the generated PDF and see the other addresses.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <label htmlFor="report-emails" className="text-xs font-semibold text-muted-foreground">
            Email addresses
          </label>
          <TagInput
            id="report-emails"
            value={emails}
            onChange={setEmails}
            placeholder="name@company.com"
            inputMode="email"
            disabled={isSending}
          />
          <p className="text-xs text-muted-foreground">Press Enter after each address. Up to 10.</p>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" disabled={isSending} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={isSending} onClick={send}>
            {isSending ? <LoadingSpinner size="sm" className="text-current" /> : null}
            {isSending ? "Sending…" : "Send PDF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

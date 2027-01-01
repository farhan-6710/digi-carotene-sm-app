import { Fragment, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Mail } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TagInput } from "@/components/shared/TagInput";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { useReturnFocus } from "@/hooks/shared/useReturnFocus";
import { emailReport } from "@/services/analytics-reports/reportEmailService";
import { makeReportPdf } from "@/utils/analytics-reports/client-report/reportPdfFile";
import { formatReportPeriod } from "@/utils/analytics-reports/client-report/reportPeriod";
import { showToast } from "@/utils/shared/showToast";

const ADDRESSES_ID = "report-emails";

const countPeople = (emails) => (emails.length === 1 ? "1 person" : `${emails.length} people`);

// Sends the report by email: first the addresses, then a question that shows them once more. It starts with the email
// of the client. Show it only while it is open, so that addresses never stay for the next client
export function SendReportDialog({ report, clientEmail, onClose }) {
  const [emails, setEmails] = useState(clientEmail ? [clientEmail] : []);
  const returnFocus = useReturnFocus();
  const [isAsking, setIsAsking] = useState(false);

  // Make the PDF and send it. The server checks the addresses
  const send = useMutation({
    mutationFn: async () =>
      emailReport({ emails, pdf: await makeReportPdf(report), from: report.from, to: report.to, accountCount: report.sections.length }),
    onSuccess: () => {
      showToast("success", `Report sent to ${countPeople(emails)}.`);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  const goOn = () => {
    if (emails.length === 0) showToast("error", "Add at least one email.");
    else setIsAsking(true);
  };

  // Start in the text field: the first button of the dialog would remove the email of the client
  const startInTextField = (event) => {
    returnFocus.onOpenAutoFocus();
    event.preventDefault();
    document.getElementById(ADDRESSES_ID).focus();
  };

  return (
    <Modal
      open
      onOpenChange={() => !send.isPending && onClose()}
      icon={Mail}
      type={isAsking ? "warning" : "default"}
      title={isAsking ? `Send to ${countPeople(emails)}?` : "Send by email"}
      description={`${report.clientName}, ${formatReportPeriod(report.from, report.to)}, as a PDF.${isAsking ? " A sent email cannot be taken back." : ""}`}
      onOpenAutoFocus={startInTextField}
      onCloseAutoFocus={returnFocus.onCloseAutoFocus}
      footer={
        isAsking ? (
          <Fragment key="ask">
            <Button type="button" variant="outline" disabled={send.isPending} onClick={() => setIsAsking(false)}>
              Back
            </Button>
            {/* detail > 1: the second click of a double click on "Continue" must not send */}
            <Button type="button" disabled={send.isPending} onClick={(event) => event.detail < 2 && send.mutate()}>
              {send.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
              Send
            </Button>
          </Fragment>
        ) : (
          <Fragment key="addresses">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={goOn}>
              Continue
            </Button>
          </Fragment>
        )
      }
    >
      {isAsking ? (
        <ul className="max-h-60 divide-y overflow-y-auto rounded-md border px-3">
          {emails.map((email) => (
            <li key={email} className="py-2 break-all">
              {email}
            </li>
          ))}
        </ul>
      ) : (
        // A fixed height: leaving the field adds the typed address, and "Continue" must not move away under the click
        <div className="-m-1 h-44 overflow-y-auto p-1">
          <TagInput id={ADDRESSES_ID} label="To" value={emails} onChange={setEmails} placeholder="name@company.com" inputMode="email" />
          <p className="mt-2 text-xs text-muted-foreground">Press Enter after each address, up to 10. Everyone sees the other addresses.</p>
        </div>
      )}
    </Modal>
  );
}

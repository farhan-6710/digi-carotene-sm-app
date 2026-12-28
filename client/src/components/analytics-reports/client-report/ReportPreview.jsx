import { useState } from "react";
import { useMutation, useQueries } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { Download, Mail } from "lucide-react";

import { ReportPreviewAccount } from "@/components/analytics-reports/client-report/ReportPreviewAccount";
import { SendReportDialog } from "@/components/analytics-reports/client-report/SendReportDialog";
import { FadeIn } from "@/components/shared/FadeIn";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { loadReportSection } from "@/utils/analytics-reports/client-report/loadReportSection";
import { downloadFile, getReportFileName, makeReportPdf } from "@/utils/analytics-reports/client-report/reportPdfFile";
import { formatReportPeriod } from "@/utils/analytics-reports/client-report/reportPeriod";
import { showToast } from "@/utils/shared/showToast";

// Why there is no report yet, or null when it is ready
function findProblem(parts) {
  if (parts.length === 0) return "Tick at least one account.";
  if (parts.some((part) => part.isError)) return "An account did not load. Try again, or leave it out of the report.";
  if (parts.some((part) => part.isPending)) return "Loading the numbers…";
  if (parts.every((part) => part.data.stats.length === 0)) return "There are no numbers for this period. Choose another period.";
  return null;
}

// What will be in the PDF, with the buttons to download or send it. The PDF holds exactly the numbers on the screen
export function ReportPreview({ organisation, client, accounts, from, to }) {
  const [isSendOpen, setIsSendOpen] = useState(false);

  // Load the numbers of each account
  const parts = useQueries({
    queries: accounts.map((account) => ({
      queryKey: [...QUERY_KEYS.GROWTH, "report-section", account.id, from, to],
      queryFn: () => loadReportSection(account, { from, to }),
    })),
  });
  const problem = findProblem(parts);
  const report = { organisation, clientName: client.name, from, to, sections: parts.map((part) => part.data) };

  // Make the PDF and save it on the computer
  const download = useMutation({
    mutationFn: () => makeReportPdf(report),
    onSuccess: (pdf) => {
      downloadFile(pdf, getReportFileName(report));
      showToast("success", "Report downloaded.");
    },
    onError: () => showToast("error", "The PDF could not be made. Try again."),
  });

  return (
    <FadeIn as="section" aria-label="Report preview" className="min-w-0 raised-card">
      <div className="flex items-start justify-between gap-3 border-b max-sm:flex-col max-sm:items-stretch px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h2 className="section-title break-words">{client.name}</h2>
          <p className="text-sm text-muted-foreground">{formatReportPeriod(from, to)}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2 max-sm:*:flex-1">
          <Button type="button" variant="outline" disabled={Boolean(problem)} onClick={() => setIsSendOpen(true)}>
            <Mail className="max-sm:hidden" aria-hidden="true" />
            Send by email
          </Button>
          <Button type="button" variant="accent" disabled={Boolean(problem) || download.isPending} onClick={() => download.mutate()}>
            {download.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <Download aria-hidden="true" />}
            Download
          </Button>
        </div>
      </div>

      {problem ? (
        <p role="status" className="border-b px-4 py-3 text-sm text-muted-foreground sm:px-5">
          {problem}
        </p>
      ) : null}

      <div className="divide-y px-4 sm:px-5">
        {accounts.map((account, index) => (
          <ReportPreviewAccount key={account.id} account={account} part={parts[index]} />
        ))}
      </div>

      <AnimatePresence>
        {isSendOpen ? <SendReportDialog report={report} clientEmail={client.email} onClose={() => setIsSendOpen(false)} /> : null}
      </AnimatePresence>
    </FadeIn>
  );
}

import { useState } from "react";

import { REPORT_FILE_PREFIX } from "@/features/growth-and-analytics/constants/reports/customReport";
import type { CustomReportFormState } from "@/features/growth-and-analytics/types/customReport";
import {
  resolveCustomReportPeriod,
  validateCustomReportRange,
} from "@/features/growth-and-analytics/utils/reports/customReportPeriod";
import {
  blobToBase64,
  buildCustomReportPdfBlob,
  downloadBlob,
} from "@/features/growth-and-analytics/utils/reports/customReportPdf";
import { buildCustomReportDocument } from "@/services/growth/customReportDocumentService";
import { sendCustomReportEmail } from "@/services/growth/customReportEmailService";
import { showToast } from "@/shared/utils/showToast";

/** Builds the report PDF for the form values, then downloads or emails it. */
export function useCustomReportPdf(values: CustomReportFormState) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [periodLabel, setPeriodLabel] = useState("");

  /** Any form change makes the last PDF stale. */
  const clearPdf = () => setPdfBlob(null);

  const generate = async () => {
    if (values.selectedAccountIds.length === 0) {
      showToast("error", "Select at least one account.");
      return;
    }

    const { from, to } = resolveCustomReportPeriod(
      values.periodId,
      values.startDate,
      values.endDate,
    );
    const rangeError = validateCustomReportRange(from, to);
    if (rangeError) {
      showToast("error", rangeError);
      return;
    }

    setIsGenerating(true);
    try {
      const documentData = await buildCustomReportDocument({
        kind: values.kind,
        accountIds: values.selectedAccountIds,
        from,
        to,
      });
      const blob = await buildCustomReportPdfBlob(documentData);
      setPdfBlob(blob);
      setPeriodLabel(documentData.periodLabel);
      showToast("success", "Report PDF ready — download or email it.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Could not generate the report.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const download = () => {
    if (!pdfBlob) return;
    downloadBlob(pdfBlob, `${REPORT_FILE_PREFIX}-${Date.now()}.pdf`);
  };

  const sendEmail = async (emails: string[]) => {
    if (!pdfBlob) {
      showToast("error", "Generate the report first.");
      return;
    }
    setIsSending(true);
    try {
      const base64 = await blobToBase64(pdfBlob);
      await sendCustomReportEmail({
        toEmails: emails,
        pdfBase64: base64,
        filename: `${REPORT_FILE_PREFIX}.pdf`,
        periodLabel: periodLabel || "Selected period",
        accountCount: values.selectedAccountIds.length,
      });
      showToast("success", `Report emailed to ${emails.length} recipient(s).`);
      setEmailOpen(false);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Could not send the email.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return {
    isGenerating,
    isSending,
    hasPdf: Boolean(pdfBlob),
    emailOpen,
    setEmailOpen,
    clearPdf,
    generate,
    download,
    sendEmail,
  };
}

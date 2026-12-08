import { useState } from "react";

import { REPORT_FILE_PREFIX } from "@/features/growth-and-analytics/constants/reports/customReport";
import type { CustomReportFormState } from "@/features/growth-and-analytics/types/customReport";
import {
  resolveCustomReportPeriod,
  validateCustomReportRange,
} from "@/features/growth-and-analytics/utils/reports/customReportPeriod";
import {
  buildCustomReportPdfBlob,
  downloadBlob,
} from "@/features/growth-and-analytics/utils/reports/customReportPdf";
import { buildCustomReportDocument } from "@/services/growth/customReportDocumentService";
import { PHP_DISABLED_MESSAGE } from "@/shared/constants/phpDisabled";
import { showToast } from "@/shared/utils/showToast";

/** Builds the report PDF for the form values, then downloads it. */
export function useCustomReportPdf(values: CustomReportFormState) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);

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
      showToast("success", "Report PDF ready to download.");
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

  /** Report emails were sent by PHP, which is disabled for now. */
  const sendEmail = () => showToast("info", PHP_DISABLED_MESSAGE);

  return {
    isGenerating,
    hasPdf: Boolean(pdfBlob),
    clearPdf,
    generate,
    download,
    sendEmail,
  };
}

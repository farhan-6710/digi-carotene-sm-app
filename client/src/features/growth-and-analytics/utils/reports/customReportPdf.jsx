import { pdf } from "@react-pdf/renderer";

import { CustomReportPdfDocument } from "@/features/growth-and-analytics/components/custom-report/CustomReportPdfDocument";

export async function buildCustomReportPdfBlob(data) {
  return pdf(<CustomReportPdfDocument data={data} />).toBlob();
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

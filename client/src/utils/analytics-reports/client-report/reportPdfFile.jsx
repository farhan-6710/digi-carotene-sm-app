import { Font, pdf } from "@react-pdf/renderer";
import ovo from "@fontsource/ovo/files/ovo-latin-400-normal.woff?url";
import merriweather from "@fontsource/merriweather/files/merriweather-latin-ext-400-normal.woff?url";

import { ReportPdf } from "@/components/analytics-reports/client-report/ReportPdf";
import { REPORT_FILE_PREFIX } from "@/constants/analytics-reports/client-report/clientReport";

const LONG_WORD = 16;

// The font of the app, and one that has ₹, which Ovo does not
Font.register({ family: "Ovo", src: ovo });
Font.register({ family: "Merriweather", src: merriweather });
// Words stay whole. Only a very long one, such as the technical name of a campaign, may break
Font.registerHyphenationCallback((word) => (word.length > LONG_WORD ? word.match(/.{1,4}/g) : [word]));

// Make the PDF in the browser. report: { clientName, from, to, sections }
export const makeReportPdf = (report) => pdf(<ReportPdf report={report} />).toBlob();

// "digi-carotene-growth-report-lotus-clinic-2026-11-01-to-2026-11-30.pdf"
export function getReportFileName({ clientName, from, to }) {
  const name = clientName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${[REPORT_FILE_PREFIX, name, from, "to", to].filter(Boolean).join("-")}.pdf`;
}

export function downloadFile(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

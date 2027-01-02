import { Font, pdf } from "@react-pdf/renderer";
import ovo from "@fontsource/ovo/files/ovo-latin-400-normal.woff?url";
import merriweather from "@fontsource/merriweather/files/merriweather-latin-ext-400-normal.woff?url";

import { ReportPdf } from "@/components/analytics-reports/client-report/ReportPdf";

const LONG_WORD = 16;

// The font of the website, and one that has ₹, which Ovo does not
Font.register({ family: "Ovo", src: ovo });
Font.register({ family: "Merriweather", src: merriweather });
// Words stay whole. Only a very long one, such as the technical name of a campaign, may break
Font.registerHyphenationCallback((word) => (word.length > LONG_WORD ? word.match(/.{1,4}/g) : [word]));

// Load a logo as a PNG for the PDF, which can't read every kind of picture. Null when there is none or it does not load
async function loadLogo(url) {
  if (!url) return null;
  try {
    const image = new Image();
    image.crossOrigin = "anonymous"; // a picture of another site may only be used when that site allows it
    image.src = url;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext("2d").drawImage(image, 0, 0);
    return canvas.toDataURL("image/png");
  } catch (error) {
    console.error("The logo for the report did not load:", error);
    return null;
  }
}

// Make the PDF in the browser. report: { organisation, clientName, from, to, sections }
export async function makeReportPdf(report) {
  const logo = await loadLogo(report.organisation.logo_url);
  return pdf(<ReportPdf report={report} logo={logo} />).toBlob();
}

const toFileName = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// "digi-carotene-growth-report-lotus-clinic-2026-11-01-to-2026-11-30.pdf"
export function getReportFileName({ organisation, clientName, from, to }) {
  const names = [toFileName(organisation.organisation_name), "growth-report", toFileName(clientName)];
  return `${[...names, from, "to", to].filter(Boolean).join("-")}.pdf`;
}

export function downloadFile(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

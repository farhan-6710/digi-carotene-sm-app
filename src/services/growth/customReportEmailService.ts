import { postToPhpEndpoint } from "@/services/phpEndpointService";

/** Emails a custom growth report PDF (Hostinger PHP + Resend). */
export async function sendCustomReportEmail(input: {
  toEmails: string[];
  pdfBase64: string;
  filename: string;
  periodLabel: string;
  accountCount: number;
}): Promise<void> {
  const text = await postToPhpEndpoint("send_custom_report.php", {
    to: input.toEmails,
    period_label: input.periodLabel,
    account_count: input.accountCount,
    filename: input.filename,
    pdf_base64: input.pdfBase64,
  });
  if (!/OK|sent/i.test(text)) {
    throw new Error(text.slice(0, 300) || "Unexpected email response.");
  }
}

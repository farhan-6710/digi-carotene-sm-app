import { BRAND_COLOR } from "../brand";
import { escapeHtml } from "./sendEmail";

// The text of the email that carries a Growth report. Only the name of the organisation is typed by someone
export const buildReportEmailHtml = (period, accountCount, organisationName) => `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f5f8f9;font-family:Helvetica,Arial,sans-serif;color:#1a2a2e;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#ffffff;border-radius:12px;padding:28px;border:1px solid #dce4e6;">
          <tr>
            <td style="font-size:20px;font-weight:700;color:${BRAND_COLOR};padding-bottom:8px;">${escapeHtml(organisationName)} Growth Report</td>
          </tr>
          <tr>
            <td style="font-size:14px;line-height:1.5;color:#6b7c80;padding-bottom:16px;">Your custom Growth report is attached as a PDF.</td>
          </tr>
          <tr>
            <td style="font-size:14px;line-height:1.6;padding-bottom:8px;">
              <strong>Period:</strong> ${period}<br>
              <strong>Accounts:</strong> ${accountCount}
            </td>
          </tr>
          <tr>
            <td style="font-size:12px;color:#6b7c80;padding-top:16px;border-top:1px solid #dce4e6;">
              Sent by ${escapeHtml(organisationName)} Team Portal. Please keep this report confidential.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

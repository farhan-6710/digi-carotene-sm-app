import { BRAND_COLOR } from "../brand";
import { escapeHtml } from "./sendEmail";

// The look of every email alert: one sentence about what happened, a button that opens it, and the name of the organisation.
// portal: "team portal" or "client portal"
export const buildAlertEmailHtml = (sentence, link, organisationName, portal) => `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f5f8f9;font-family:Helvetica,Arial,sans-serif;color:#1a2a2e;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#ffffff;border-radius:12px;padding:28px;border:1px solid #dce4e6;">
          <tr>
            <td style="font-size:20px;font-weight:700;color:${BRAND_COLOR};padding-bottom:12px;">${escapeHtml(organisationName)}</td>
          </tr>
          <tr>
            <td style="font-size:16px;line-height:1.5;padding-bottom:20px;">${escapeHtml(sentence)}</td>
          </tr>
          <tr>
            <td style="padding-bottom:24px;">
              <a href="${escapeHtml(link)}" style="display:inline-block;background:${BRAND_COLOR};color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;padding:12px 20px;border-radius:8px;">Open in the ${portal}</a>
            </td>
          </tr>
          <tr>
            <td style="font-size:12px;color:#6b7c80;padding-top:16px;border-top:1px solid #dce4e6;">
              Sent by the ${escapeHtml(organisationName)} ${portal}. Nobody reads answers to this address.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

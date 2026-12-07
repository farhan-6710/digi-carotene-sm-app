<?php

declare(strict_types=1);

/**
 * Lower-cased, unique, valid emails. Throws on an invalid address, none at all, or more than 10.
 *
 * @param mixed $toRaw
 * @return list<string>
 */
function parseReportRecipients(mixed $toRaw): array
{
    if (!is_array($toRaw) || $toRaw === []) {
        throw new RuntimeException('Provide at least one recipient email.');
    }

    $emails = [];
    foreach ($toRaw as $item) {
        if (!is_string($item)) {
            continue;
        }
        $email = strtolower(trim($item));
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new RuntimeException('Invalid email: ' . $item);
        }
        $emails[] = $email;
    }
    $emails = array_values(array_unique($emails));
    if ($emails === []) {
        throw new RuntimeException('Provide at least one valid recipient email.');
    }
    if (count($emails) > 10) {
        throw new RuntimeException('At most 10 recipients per send.');
    }

    return $emails;
}

/** The given name if it ends in .pdf, else "growth-report.pdf". */
function reportPdfFilename(mixed $raw): string
{
    $filename = is_string($raw) ? trim($raw) : 'growth-report.pdf';

    return $filename === '' || !str_ends_with(strtolower($filename), '.pdf') ? 'growth-report.pdf' : $filename;
}

function buildCustomReportEmailHtml(string $periodLabel, int $accountCount): string
{
    $periodSafe = htmlspecialchars($periodLabel, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $brand = htmlspecialchars(brandName(), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

    return <<<HTML
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f5f8f9;font-family:Helvetica,Arial,sans-serif;color:#1a2a2e;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;padding:28px;border:1px solid #dce4e6;">
          <tr>
            <td style="font-size:20px;font-weight:700;color:#028595;padding-bottom:8px;">
              {$brand} Growth Report
            </td>
          </tr>
          <tr>
            <td style="font-size:14px;line-height:1.5;color:#6b7c80;padding-bottom:16px;">
              Your custom Growth report is attached as a PDF.
            </td>
          </tr>
          <tr>
            <td style="font-size:14px;line-height:1.6;padding-bottom:8px;">
              <strong>Period:</strong> {$periodSafe}<br/>
              <strong>Accounts:</strong> {$accountCount}
            </td>
          </tr>
          <tr>
            <td style="font-size:12px;color:#6b7c80;padding-top:16px;border-top:1px solid #dce4e6;">
              Sent by {$brand} Team Portal. Please keep this report confidential.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
HTML;
}

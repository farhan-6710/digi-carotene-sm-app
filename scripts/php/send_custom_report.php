<?php

declare(strict_types=1);

/**
 * Email a custom Growth PDF report via Resend (attachment).
 *
 * POST JSON with Authorization: Bearer <Supabase access_token> (team users only):
 * {
 *   "to": ["a@x.com", "b@y.com"],
 *   "period_label": "1 Mar 2026 – 31 Mar 2026",
 *   "account_count": 2,
 *   "filename": "growth-report.pdf",
 *   "pdf_base64": "...."
 * }
 */

require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/resend.php';
require_once __DIR__ . '/lib/customReport.php';
require_once __DIR__ . '/lib/supabase.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    $config = loadConfig();
    requireTeamUser($config);

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo 'Method not allowed';
        exit(1);
    }

    $raw = file_get_contents('php://input');
    $body = json_decode($raw !== false ? $raw : '', true);
    if (!is_array($body)) {
        throw new RuntimeException('Invalid JSON body.');
    }

    $emails = parseReportRecipients($body['to'] ?? []);

    $pdfBase64 = is_string($body['pdf_base64'] ?? null)
        ? trim((string) $body['pdf_base64'])
        : '';
    if ($pdfBase64 === '') {
        throw new RuntimeException('Missing pdf_base64.');
    }

    $filename = reportPdfFilename($body['filename'] ?? null);
    $periodLabel = is_string($body['period_label'] ?? null)
        ? trim((string) $body['period_label'])
        : 'Selected period';
    $subject = brandName() . ' Growth Report — ' . $periodLabel;
    $html = buildCustomReportEmailHtml($periodLabel, (int) ($body['account_count'] ?? 0));

    sendResendEmail(
        $config,
        $emails,
        $subject,
        $html,
        [
            [
                'filename' => $filename,
                'content' => $pdfBase64,
            ],
        ],
    );

    header('Content-Type: text/plain; charset=utf-8');
    echo 'OK sent=' . count($emails);
} catch (Throwable $error) {
    cronFail('FATAL: ' . $error->getMessage());
}

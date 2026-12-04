<?php

declare(strict_types=1);

/**
 * Daily at 10:00 IST: overdue follow-up digest.
 * CLI:  php send_sales_digest.php
 */

require_once __DIR__ . '/lib/crmCron.php';
require_once __DIR__ . '/lib/resend.php';

try {
    $config = loadConfig();
    assertCronAccess($config);
    $rows = crmRpc($config, 'crm_create_overdue_digest');
    $sent = 0;

    foreach ($rows as $row) {
        if (empty($row['wants_email']) || empty($row['email'])) {
            continue;
        }
        sendResendEmail(
            $config,
            (string) $row['email'],
            (string) ($row['title'] ?? 'Overdue follow-ups'),
            '<p>' . htmlspecialchars((string) ($row['message'] ?? ''), ENT_QUOTES) . '</p>',
        );
        $sent++;
    }

    logLine('Digest: ' . count($rows) . ' in-app, ' . $sent . ' emailed.');
} catch (Throwable $error) {
    logLine('Sales digest failed: ' . $error->getMessage());
    exit(1);
}

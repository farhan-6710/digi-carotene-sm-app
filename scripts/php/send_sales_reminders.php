<?php

declare(strict_types=1);

/**
 * Every 5 minutes: in-app follow-up / meeting reminders, plus email when the user asked for it.
 * CLI:  php send_sales_reminders.php
 * HTTP: .../send_sales_reminders.php?secret=YOUR_CRON_SECRET
 */

require_once __DIR__ . '/lib/crmCron.php';
require_once __DIR__ . '/lib/resend.php';

try {
    $config = loadConfig();
    assertCronAccess($config);
    $rows = crmRpc($config, 'crm_create_due_reminders');
    $sent = 0;

    foreach ($rows as $row) {
        if (empty($row['wants_email']) || empty($row['email'])) {
            continue;
        }
        sendResendEmail(
            $config,
            (string) $row['email'],
            (string) ($row['title'] ?? 'Sales reminder'),
            '<p>' . htmlspecialchars((string) ($row['message'] ?? ''), ENT_QUOTES) . '</p>',
        );
        $sent++;
    }

    logLine('Reminders: ' . count($rows) . ' in-app, ' . $sent . ' emailed.');
} catch (Throwable $error) {
    logLine('Sales reminders failed: ' . $error->getMessage());
    exit(1);
}

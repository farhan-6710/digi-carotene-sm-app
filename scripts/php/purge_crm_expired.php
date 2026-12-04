<?php

declare(strict_types=1);

/**
 * Daily: hard-delete leads soft-deleted 30+ days ago, and audit rows older than 2 years.
 * CLI:  php purge_crm_expired.php
 */

require_once __DIR__ . '/lib/crmCron.php';

try {
    $config = loadConfig();
    assertCronAccess($config);
    crmRpc($config, 'crm_purge_expired');
    logLine('CRM purge finished.');
} catch (Throwable $error) {
    logLine('CRM purge failed: ' . $error->getMessage());
    exit(1);
}

<?php

/**
 * Config template for the removed PHP features (docs/engineering/php-features.md).
 * PHP code is gone; the keys stay in public_html/php/config.php for when it returns.
 * Copy to config.php and fill REQUIRED values before upload.
 * PHP 8.2+ (tested with 8.2.30 on Hostinger/GoDaddy).
 *
 * Growth Meta/Google sync runs in the browser (TypeScript) — not PHP.
 * Do not commit config.php after adding secrets.
 */
return [
    'timezone' => 'Asia/Kolkata',

    'supabase_url' => 'https://YOUR_PROJECT.supabase.co',

    // REQUIRED — Supabase → Project Settings → API → service_role (secret).
    'supabase_service_key' => '',

    // REQUIRED for URL-triggered crons (digests, CRM reminders / purge). Server-only: never put it in a VITE_* variable.
    'cron_secret' => '',

    // REQUIRED for digests / report email — Resend → API Keys (starts with re_).
    'resend_api_key' => '',

    // REQUIRED — must match a verified Resend domain.
    'resend_from' => 'Digi Carotene <noreply@updates.digicarotene.in>',

    // Optional — link in digest email footer.
    'portal_posts_url' => 'https://digicarotene.in/team-portal/posts-management',

    // Optional — link in task digest email footer.
    'portal_tasks_url' => 'https://digicarotene.in/team-portal/tasks-management',
];

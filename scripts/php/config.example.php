<?php

/**
 * The one source of keys. Copy to config.php (gitignored) next to this file locally,
 * and in public_html/php/ on Hostinger. Do not commit config.php.
 * Only supabase_url + supabase_publishable_key reach the browser (public-config.php).
 */
return [
    'timezone' => 'Asia/Kolkata',

    // Public: sent to the browser by public-config.php.
    'supabase_url' => 'https://YOUR_PROJECT.supabase.co',
    'supabase_publishable_key' => 'sb_publishable_...',

    // SECRET (server only, kept for later) — Supabase → Project Settings → API → service_role.
    'supabase_service_key' => '',

    // SECRET (server only, kept for later) — Resend → API Keys (starts with re_).
    'resend_api_key' => '',

    // Must match a verified Resend domain.
    'resend_from' => 'Digi Carotene <noreply@updates.digicarotene.in>',
];

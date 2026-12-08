<?php

/**
 * Config template for the removed PHP features (docs/engineering/php-features.md).
 * PHP code is gone; these keys stay in public_html/php/config.php for when it returns.
 * Do not commit config.php after adding secrets.
 */
return [
    'timezone' => 'Asia/Kolkata',

    'supabase_url' => 'https://YOUR_PROJECT.supabase.co',

    // Supabase → Project Settings → API → service_role (secret).
    'supabase_service_key' => '',

    // Resend → API Keys (starts with re_).
    'resend_api_key' => '',

    // Must match a verified Resend domain.
    'resend_from' => 'Digi Carotene <noreply@updates.digicarotene.in>',
];

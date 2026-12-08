<?php

declare(strict_types=1);

/**
 * The only PHP left: hands the browser the two PUBLIC Supabase values from config.php,
 * as `window.__APP_CONFIG__`. index.html loads it before the app.
 * Never add the service_role key, the Resend key or any other secret here.
 */

$path = __DIR__ . '/config.php';
$config = is_file($path) ? require $path : [];

$public = [
    'supabaseUrl' => (string) ($config['supabase_url'] ?? ''),
    'supabasePublishableKey' => (string) ($config['supabase_publishable_key'] ?? ''),
];

header('Content-Type: application/javascript; charset=utf-8');
header('Cache-Control: no-store');
echo 'window.__APP_CONFIG__ = ' . json_encode($public, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) . ";\n";

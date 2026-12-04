<?php

declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

/** Calls a no-argument Postgres function with the service role. Returns the JSON rows. */
function crmRpc(array $config, string $name): array
{
    $url = rtrim((string) $config['supabase_url'], '/') . '/rest/v1/rpc/' . $name;
    $rows = httpJson('POST', $url, [], [
        'apikey: ' . $config['supabase_service_key'],
        'Authorization: Bearer ' . $config['supabase_service_key'],
    ]);

    return array_is_list($rows) ? $rows : [];
}

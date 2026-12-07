<?php

declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

function supabaseRequest(
    array $config,
    string $method,
    string $path,
    ?array $body = null,
    array $extraHeaders = [],
): array {
    $url = rtrim($config['supabase_url'], '/') . '/rest/v1/' . ltrim($path, '/');
    $headers = array_merge([
        'apikey: ' . $config['supabase_service_key'],
        'Authorization: Bearer ' . $config['supabase_service_key'],
    ], $extraHeaders);

    return httpJson($method, $url, $body, $headers);
}

// ─── Shared by the post and task digests ─────────────────────────────────────

/** @return list<array{id: string, member_name: string, email: string, team_role: string}> */
function fetchTeamMembers(array $config): array
{
    $rows = supabaseRequest(
        $config,
        'GET',
        'team_members?select=id,member_name,email,team_role&order=member_name.asc',
    );

    return is_array($rows) ? $rows : [];
}

/**
 * Unique non-empty string values of `$key` across rows.
 *
 * @param list<array<string, mixed>> $rows
 * @return list<string>
 */
function idsFromRows(array $rows, string $key): array
{
    $ids = [];

    foreach ($rows as $row) {
        $id = is_string($row[$key] ?? null) ? $row[$key] : '';
        if ($id !== '') {
            $ids[] = $id;
        }
    }

    return array_values(array_unique($ids));
}

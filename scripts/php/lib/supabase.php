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

/**
 * Checks the caller's Supabase session (Authorization: Bearer <access_token>) and that
 * the user has a team profile. Used by endpoints the app calls from the browser, so no
 * shared secret ships in the JS bundle. Returns the auth user id.
 */
function requireTeamUser(array $config): string
{
    $header = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? '');
    if (!str_starts_with($header, 'Bearer ')) {
        throw new RuntimeException('Sign in again and retry.');
    }

    $user = httpJson('GET', rtrim($config['supabase_url'], '/') . '/auth/v1/user', null, [
        'apikey: ' . $config['supabase_service_key'],
        'Authorization: ' . $header,
    ]);
    $userId = is_string($user['id'] ?? null) ? $user['id'] : '';
    if ($userId === '') {
        throw new RuntimeException('Sign in again and retry.');
    }

    $rows = supabaseRequest($config, 'GET', 'profiles?select=role&id=eq.' . rawurlencode($userId));
    if (($rows[0]['role'] ?? '') !== 'team') {
        throw new RuntimeException('Only team members can do this.');
    }

    return $userId;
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

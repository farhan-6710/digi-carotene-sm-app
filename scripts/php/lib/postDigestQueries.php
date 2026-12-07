<?php

declare(strict_types=1);

require_once __DIR__ . '/supabase.php';

function createPostDigestNotification(
    array $config,
    string $memberId,
    string $title,
    string $message,
): void {
    supabaseRequest(
        $config,
        'POST',
        'notifications',
        [
            'recipient_team_member_id' => $memberId,
            'notification_type' => 'post_digest',
            'title' => $title,
            'message' => $message,
            'status' => 'unread',
            'related_id' => null,
        ],
        ['Prefer: return=minimal'],
    );
}

/** @return list<string> */
function fetchManagedProjectIds(array $config, string $memberId): array
{
    $rows = supabaseRequest(
        $config,
        'GET',
        'sm_projects?select=id&manager_id=eq.' . rawurlencode($memberId),
    );

    return idsFromRows(is_array($rows) ? $rows : [], 'id');
}

/** @return list<string> */
function fetchOnTeamProjectIds(array $config, string $memberId): array
{
    $rows = supabaseRequest(
        $config,
        'GET',
        'sm_project_team_members?select=project_id&member_id=eq.'
            . rawurlencode($memberId)
            . '&ended_at=is.null',
    );

    return idsFromRows(is_array($rows) ? $rows : [], 'project_id');
}

/**
 * Posts for a schedule day, optionally filtered by project ids and/or status.
 *
 * @param list<string>|null $projectIds null = all projects
 * @return list<array<string, mixed>>
 */
function fetchPostsForDigest(
    array $config,
    string $date,
    ?array $projectIds,
    ?string $status = null,
    ?string $excludeStatus = null,
): array {
    if (is_array($projectIds) && $projectIds === []) {
        return [];
    }

    $query = 'posts?select=id,post_title,post_type,status,to_be_posted_date,to_be_posted_time,'
        . 'socials,projects:sm_projects(project_name,clients(client_name))'
        . '&to_be_posted_date=eq.' . rawurlencode($date)
        . '&order=to_be_posted_date.asc,to_be_posted_time.asc';

    if ($status !== null) {
        $query .= '&status=eq.' . rawurlencode($status);
    }

    if ($excludeStatus !== null) {
        $query .= '&status=neq.' . rawurlencode($excludeStatus);
    }

    if (is_array($projectIds)) {
        $query .= '&project_id=in.(' . implode(',', array_map('rawurlencode', $projectIds)) . ')';
    }

    $rows = supabaseRequest($config, 'GET', $query);

    return is_array($rows) ? $rows : [];
}

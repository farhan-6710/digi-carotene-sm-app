<?php

declare(strict_types=1);

require_once __DIR__ . '/supabase.php';

/** @return list<string> */
function fetchAssignedTaskIdsForMember(array $config, string $memberId): array
{
    $rows = supabaseRequest(
        $config,
        'GET',
        'task_assignees?select=task_id&team_member_id=eq.' . rawurlencode($memberId),
    );

    return idsFromRows(is_array($rows) ? $rows : [], 'task_id');
}

/** @return list<string> */
function fetchTaggedTaskIdsForMember(array $config, string $memberId): array
{
    $rows = supabaseRequest(
        $config,
        'GET',
        'task_tags?select=task_id&team_member_id=eq.' . rawurlencode($memberId),
    );

    return idsFromRows(is_array($rows) ? $rows : [], 'task_id');
}

/** @return list<string> */
function fetchAssignedSubtaskIdsForMember(array $config, string $memberId): array
{
    $rows = supabaseRequest(
        $config,
        'GET',
        'subtask_assignees?select=subtask_id&team_member_id=eq.' . rawurlencode($memberId),
    );

    return idsFromRows(is_array($rows) ? $rows : [], 'subtask_id');
}

/**
 * @param list<string> $ids
 * @return list<array<string, mixed>>
 */
function fetchHighPriorityOpenTasksByIds(array $config, array $ids): array
{
    if ($ids === []) {
        return [];
    }

    $query = 'tasks?select=id,title,priority,eta_date,eta_time,status,'
        . 'projects:sm_projects(project_name),dev_projects(project_name),other_projects(project_name)'
        . '&id=in.(' . implode(',', array_map('rawurlencode', $ids)) . ')'
        . '&priority=eq.high'
        . '&status=in.(pending,in_progress)';

    $rows = supabaseRequest($config, 'GET', $query);

    return is_array($rows) ? $rows : [];
}

/**
 * @param list<string> $ids
 * @return list<array<string, mixed>>
 */
function fetchHighPriorityOpenSubtasksByIds(array $config, array $ids): array
{
    if ($ids === []) {
        return [];
    }

    $query = 'subtasks?select=id,parent_task_id,title,priority,eta_date,eta_time,status'
        . '&id=in.(' . implode(',', array_map('rawurlencode', $ids)) . ')'
        . '&priority=eq.high'
        . '&status=in.(pending,in_progress)';

    $rows = supabaseRequest($config, 'GET', $query);

    return is_array($rows) ? $rows : [];
}

function createTaskDigestNotification(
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
            'notification_type' => 'task_digest',
            'title' => $title,
            'message' => $message,
            'status' => 'unread',
            'related_id' => null,
        ],
        ['Prefer: return=minimal'],
    );
}

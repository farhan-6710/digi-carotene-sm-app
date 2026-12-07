<?php

declare(strict_types=1);

require_once __DIR__ . '/taskDigestQueries.php';
require_once __DIR__ . '/taskDigestHtml.php';

/** @return list<array{kind: string, label: string, meta: string, priority_rank: int, eta_date: string, eta_time: string}> */
function buildTaskDigestItemsForMember(array $config, string $memberId): array
{
    $taskIds = array_values(array_unique(array_merge(
        fetchAssignedTaskIdsForMember($config, $memberId),
        fetchTaggedTaskIdsForMember($config, $memberId),
    )));
    $subtaskIds = fetchAssignedSubtaskIdsForMember($config, $memberId);

    $items = [];

    foreach (fetchHighPriorityOpenTasksByIds($config, $taskIds) as $task) {
        $items[] = [
            'kind' => 'task',
            'label' => formatTaskDigestTaskLabel($task),
            'meta' => formatTaskDigestMeta($task),
            'priority_rank' => priorityRank(is_string($task['priority'] ?? null) ? $task['priority'] : ''),
            'eta_date' => is_string($task['eta_date'] ?? null) ? $task['eta_date'] : '',
            'eta_time' => is_string($task['eta_time'] ?? null) ? $task['eta_time'] : '',
        ];
    }

    foreach (fetchHighPriorityOpenSubtasksByIds($config, $subtaskIds) as $subtask) {
        $title = is_string($subtask['title'] ?? null) ? $subtask['title'] : '(Untitled subtask)';
        $items[] = [
            'kind' => 'subtask',
            'label' => 'Subtask · ' . $title,
            'meta' => formatTaskDigestMeta($subtask),
            'priority_rank' => priorityRank(is_string($subtask['priority'] ?? null) ? $subtask['priority'] : ''),
            'eta_date' => is_string($subtask['eta_date'] ?? null) ? $subtask['eta_date'] : '',
            'eta_time' => is_string($subtask['eta_time'] ?? null) ? $subtask['eta_time'] : '',
        ];
    }

    usort($items, static function (array $a, array $b): int {
        if ($a['priority_rank'] !== $b['priority_rank']) {
            return $b['priority_rank'] <=> $a['priority_rank'];
        }

        $byDate = strcmp($a['eta_date'], $b['eta_date']);
        if ($byDate !== 0) {
            return $byDate;
        }

        return strcmp($a['eta_time'], $b['eta_time']);
    });

    return $items;
}

function priorityRank(string $priority): int
{
    return match ($priority) {
        'high' => 2,
        'medium' => 1,
        default => 0,
    };
}

/** @param array<string, mixed> $task */
function formatTaskDigestTaskLabel(array $task): string
{
    $title = is_string($task['title'] ?? null) && $task['title'] !== ''
        ? $task['title']
        : '(Untitled task)';

    $projects = is_array($task['projects'] ?? null) ? $task['projects'] : null;
    $devProjects = is_array($task['dev_projects'] ?? null) ? $task['dev_projects'] : null;
    $otherProjects = is_array($task['other_projects'] ?? null) ? $task['other_projects'] : null;
    $projectName = 'Task';

    if (is_array($projects) && is_string($projects['project_name'] ?? null) && $projects['project_name'] !== '') {
        $projectName = $projects['project_name'];
    } elseif (is_array($devProjects) && is_string($devProjects['project_name'] ?? null) && $devProjects['project_name'] !== '') {
        $projectName = $devProjects['project_name'];
    } elseif (is_array($otherProjects) && is_string($otherProjects['project_name'] ?? null) && $otherProjects['project_name'] !== '') {
        $projectName = $otherProjects['project_name'];
    }

    return $projectName . ' · ' . $title;
}

/** @param array<string, mixed> $row */
function formatTaskDigestMeta(array $row): string
{
    $status = is_string($row['status'] ?? null) ? $row['status'] : '';
    $etaDate = is_string($row['eta_date'] ?? null) ? $row['eta_date'] : '';
    $etaTime = is_string($row['eta_time'] ?? null) ? $row['eta_time'] : '';

    $parts = array_filter([$status !== '' ? ucwords(str_replace('_', ' ', $status)) : null, $etaDate, $etaTime]);

    return implode(' · ', $parts);
}


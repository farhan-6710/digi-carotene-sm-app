<?php

declare(strict_types=1);

/** Top items listed in the email body (tasks + subtasks combined). */
const TASK_DIGEST_EMAIL_TOP_COUNT = 3;

/**
 * @param list<array{kind: string, label: string, meta: string}> $items
 */
function buildTaskDigestHtml(
    string $memberName,
    string $today,
    array $items,
    string $portalTasksUrl,
): string {
    $escape = static fn (string $value): string => htmlspecialchars(
        $value,
        ENT_QUOTES | ENT_SUBSTITUTE,
        'UTF-8',
    );

    $topItems = array_slice($items, 0, TASK_DIGEST_EMAIL_TOP_COUNT);
    $totalCount = count($items);

    $html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#111;line-height:1.5">';
    $html .= '<p>Hi ' . $escape($memberName) . ',</p>';
    $html .= '<p>You have <strong>' . $totalCount . '</strong> high-priority open '
        . ($totalCount === 1 ? 'task or subtask' : 'tasks/subtasks')
        . ' assigned to you or listed as a dependency.</p>';
    $html .= '<h2 style="font-size:16px;margin:24px 0 8px">Top priorities</h2>';
    $html .= '<ol style="padding-left:20px;margin:0">';

    foreach ($topItems as $item) {
        $kindLabel = $item['kind'] === 'subtask' ? 'Subtask' : 'Task';
        $html .= '<li style="margin:0 0 8px"><strong>' . $escape($kindLabel) . ':</strong> '
            . $escape($item['label'])
            . ' — ' . $escape($item['meta'])
            . '</li>';
    }

    $html .= '</ol>';

    if ($totalCount > TASK_DIGEST_EMAIL_TOP_COUNT) {
        $remaining = $totalCount - TASK_DIGEST_EMAIL_TOP_COUNT;
        $html .= '<p style="margin-top:16px;color:#666">'
            . $remaining . ' more high-priority item' . ($remaining === 1 ? '' : 's')
            . ' waiting in Task Management.</p>';
    }

    if ($portalTasksUrl !== '') {
        $html .= '<p style="margin-top:24px"><a href="'
            . $escape($portalTasksUrl)
            . '">Open Task Management</a></p>';
    }

    $html .= '<p style="margin-top:24px;color:#666;font-size:12px">Sent automatically by ' . $escape(brandName()) . '.</p>';
    $html .= '</div>';

    return $html;
}

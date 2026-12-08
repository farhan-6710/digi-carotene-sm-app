<?php

declare(strict_types=1);

require_once __DIR__ . '/postDigestQueries.php';
require_once __DIR__ . '/digestHtml.php';

/**
 * Section matrix: which sections each `team_members.team_role` receives.
 * Empty list = no digest. List order = section order in the email.
 * "managed" = projects.manager_id; "on team" = active sm_project_team_members.
 *
 * @return array<string, list<string>>
 */
function postDigestSectionsByRole(): array
{
    return [
        'sm_executive' => ['today_to_be_posted_on_team'],
        // Legacy DB value before migration 071.
        'executive' => ['today_to_be_posted_on_team'],
        'editor' => [],
        'manager' => ['today_to_be_posted_managed', 'yesterday_not_posted_managed'],
        'admin' => ['yesterday_not_posted_all'],
    ];
}

/** @return array<string, string> */
function postDigestSectionLabels(): array
{
    return [
        'today_to_be_posted_on_team' => "Today's postings (your projects)",
        'today_to_be_posted_managed' => "Today's postings (projects you manage)",
        'yesterday_not_posted_managed' => "Yesterday's not posted (projects you manage)",
        'yesterday_not_posted_all' => "Yesterday's not posted (all projects)",
    ];
}

/**
 * @return list<array{id: string, title: string, posts: list<array<string, mixed>>}>
 */
function buildDigestSectionsForMember(
    array $config,
    array $member,
    string $today,
    string $yesterday,
): array {
    $role = (string) ($member['team_role'] ?? $member['role'] ?? '');
    $memberId = (string) ($member['id'] ?? '');
    $sectionsByRole = postDigestSectionsByRole();
    $labels = postDigestSectionLabels();
    $sectionIds = $sectionsByRole[$role] ?? [];

    if ($memberId === '' || $sectionIds === []) {
        return [];
    }

    $built = [];

    foreach ($sectionIds as $sectionId) {
        $posts = match ($sectionId) {
            'today_to_be_posted_on_team' => fetchPostsForDigest(
                $config,
                $today,
                fetchOnTeamProjectIds($config, $memberId),
            ),
            'today_to_be_posted_managed' => fetchPostsForDigest(
                $config,
                $today,
                fetchManagedProjectIds($config, $memberId),
            ),
            'yesterday_not_posted_managed' => fetchPostsForDigest(
                $config,
                $yesterday,
                fetchManagedProjectIds($config, $memberId),
                null,
                'posted',
            ),
            'yesterday_not_posted_all' => fetchPostsForDigest(
                $config,
                $yesterday,
                null,
                null,
                'posted',
            ),
            default => [],
        };

        if ($posts === []) {
            continue;
        }

        $built[] = [
            'id' => $sectionId,
            'title' => $labels[$sectionId] ?? $sectionId,
            'posts' => $posts,
        ];
    }

    return $built;
}


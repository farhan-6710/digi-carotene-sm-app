<?php

declare(strict_types=1);

/**
 * Emails an .ics invite for a lead meeting. The app calls this with the user's Supabase JWT.
 * POST { "meeting_id": "..." }  Authorization: Bearer <access_token>
 */

require_once __DIR__ . '/lib/bootstrap.php';
require_once __DIR__ . '/lib/resend.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $config = loadConfig();
    $header = (string) ($_SERVER['HTTP_AUTHORIZATION'] ?? '');
    if (!str_starts_with($header, 'Bearer ')) {
        throw new RuntimeException('Sign in again to send the invite.');
    }

    $base = rtrim((string) $config['supabase_url'], '/');
    $service = [
        'apikey: ' . $config['supabase_service_key'],
        'Authorization: Bearer ' . $config['supabase_service_key'],
    ];

    $user = httpJson('GET', $base . '/auth/v1/user', null, [
        'apikey: ' . $config['supabase_service_key'],
        'Authorization: ' . $header,
    ]);
    if (empty($user['id'])) {
        throw new RuntimeException('Sign in again to send the invite.');
    }

    $input = json_decode(file_get_contents('php://input') ?: '{}', true);
    $meetingId = is_array($input) ? (string) ($input['meeting_id'] ?? '') : '';
    if ($meetingId === '') {
        throw new RuntimeException('Missing meeting.');
    }

    $rows = httpJson(
        'GET',
        $base . '/rest/v1/lead_meetings?id=eq.' . rawurlencode($meetingId)
            . '&select=title,description,from_date,from_time,meeting_link,attendee_ids',
        null,
        $service,
    );
    $meeting = is_array($rows) ? ($rows[0] ?? null) : null;
    $ids = is_array($meeting) ? ($meeting['attendee_ids'] ?? []) : [];
    if (!is_array($meeting) || !is_array($ids) || $ids === []) {
        echo json_encode(['sent' => 0]);
        exit;
    }

    $filter = implode(',', array_map(static fn ($id) => rawurlencode((string) $id), $ids));
    $people = httpJson(
        'GET',
        $base . '/rest/v1/team_members?id=in.(' . $filter . ')&select=email,member_name',
        null,
        $service,
    );

    $stamp = gmdate('Ymd\THis\Z');
    $when = str_replace('-', '', (string) $meeting['from_date']) . 'T100000';
    $ics = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Digi Carotene//CRM//EN\r\nBEGIN:VEVENT\r\n"
        . 'UID:' . $meetingId . "@digicarotene.com\r\nDTSTAMP:$stamp\r\nDTSTART:$when\r\n"
        . 'SUMMARY:' . str_replace(["\n", ','], [' ', ''], (string) $meeting['title']) . "\r\n"
        . 'DESCRIPTION:' . str_replace(["\n", ','], [' ', ''], (string) ($meeting['meeting_link'] ?? '')) . "\r\n"
        . "END:VEVENT\r\nEND:VCALENDAR\r\n";

    $sent = 0;
    foreach (is_array($people) ? $people : [] as $person) {
        $email = strtolower(trim((string) ($person['email'] ?? '')));
        if ($email === '') {
            continue;
        }
        sendResendEmail(
            $config,
            $email,
            'Meeting: ' . (string) $meeting['title'],
            '<p>' . htmlspecialchars((string) ($meeting['description'] ?? 'You are invited.'), ENT_QUOTES) . '</p>',
            [['filename' => 'meeting.ics', 'content' => base64_encode($ics)]],
        );
        $sent++;
    }

    echo json_encode(['sent' => $sent]);
} catch (Throwable $error) {
    http_response_code(400);
    echo json_encode(['error' => $error->getMessage()]);
}

<?php

declare(strict_types=1);

function loadConfig(): array
{
    $path = __DIR__ . '/../config.php';
    if (!is_file($path)) {
        throw new RuntimeException('Missing config.php — add it next to the cron entry files');
    }

    /** @var array $config */
    $config = require $path;
    date_default_timezone_set($config['timezone'] ?? 'UTC');

    return $config;
}

/**
 * Brand copy from brandManifest.json (the app's single brand source).
 * Deploy copies it next to the PHP files; locally it is read from the repo root.
 */
function brandManifest(): array
{
    static $manifest = null;
    if ($manifest !== null) {
        return $manifest;
    }

    foreach ([__DIR__ . '/../brandManifest.json', __DIR__ . '/../../../brandManifest.json'] as $path) {
        if (is_file($path)) {
            $manifest = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
            return $manifest;
        }
    }

    throw new RuntimeException('Missing brandManifest.json next to the PHP files.');
}

function brandName(): string
{
    return (string) (brandManifest()['name'] ?? '');
}

function logLine(string $message): void
{
    $line = '[' . date('Y-m-d H:i:s') . '] ' . $message . PHP_EOL;
    if (isCronCli()) {
        fwrite(STDOUT, $line);
        return;
    }
    echo $line;
    if (function_exists('flush')) {
        flush();
    }
}

function isCronCli(): bool
{
    $sapi = php_sapi_name();

    if ($sapi === 'cli' || $sapi === 'phpdbg') {
        return true;
    }

    // Optional escape hatch for hosts that invoke cron without reporting "cli".
    return getenv('CRON_ALLOW_CLI') === '1';
}

function assertCronAccess(array $config): void
{
    if (isCronCli()) {
        return;
    }

    $secret = (string) ($_GET['secret'] ?? $_SERVER['HTTP_X_CRON_SECRET'] ?? '');
    $expected = (string) ($config['cron_secret'] ?? '');

    if ($expected === '' || !hash_equals($expected, $secret)) {
        http_response_code(403);
        echo 'Forbidden';
        exit(1);
    }
}

function cronFail(string $message, int $httpStatus = 500): never
{
    logLine($message);

    if (!isCronCli()) {
        http_response_code($httpStatus);
    }

    exit(1);
}

function httpJson(string $method, string $url, ?array $body, array $headers = []): array
{
    $ch = curl_init($url);
    if ($ch === false) {
        throw new RuntimeException('curl_init failed');
    }

    $requestHeaders = array_merge(['Content-Type: application/json'], $headers);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_HTTPHEADER => $requestHeaders,
        CURLOPT_TIMEOUT => 120,
    ]);

    if ($body !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body, JSON_THROW_ON_ERROR));
    }

    $raw = curl_exec($ch);
    if ($raw === false) {
        $error = curl_error($ch);
        curl_close($ch);
        throw new RuntimeException('HTTP request failed: ' . $error);
    }

    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    /** @var array $json */
    $json = json_decode($raw, true) ?? [];

    if ($status >= 400) {
        $message = is_string($json['message'] ?? null)
            ? $json['message']
            : (is_string($json['error']['message'] ?? null)
                ? $json['error']['message']
                : 'HTTP ' . $status . ': ' . substr(preg_replace('/\s+/', ' ', $raw) ?? $raw, 0, 300));
        throw new RuntimeException($message);
    }

    return $json;
}

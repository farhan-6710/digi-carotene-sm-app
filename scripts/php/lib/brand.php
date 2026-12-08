<?php

declare(strict_types=1);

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

<?php
declare(strict_types=1);

const SITE_URL = 'https://osseo.pt';

function acceptedQuality(string $accept, string $type, bool $explicitOnly = false): float
{
    [$group] = explode('/', $type);
    $matches = [];
    foreach (explode(',', strtolower($accept)) as $range) {
        [$media, $parameters] = array_pad(explode(';', trim($range), 2), 2, '');
        $rank = match (trim($media)) {
            $type => 2,
            $group . '/*' => $explicitOnly ? -1 : 1,
            '*/*' => $explicitOnly ? -1 : 0,
            default => -1,
        };
        if ($rank < 0) {
            continue;
        }
        $quality = 1.0;
        if (preg_match('/(?:^|;)\s*q\s*=\s*([^;]+)/', $parameters, $match)) {
            $quality = is_numeric(trim($match[1])) ? (float) trim($match[1]) : 0.0;
        }
        $matches[$rank] = max($matches[$rank] ?? 0, $quality <= 1 ? $quality : 0);
    }
    return $matches[2] ?? $matches[1] ?? $matches[0] ?? 0.0;
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method !== 'GET' && $method !== 'HEAD') {
    header('Allow: GET, HEAD');
    http_response_code(405);
    exit;
}

$path = explode('?', $_SERVER['REQUEST_URI'], 2)[0];
if ($path === '/index.html' || ($path !== '/' && str_ends_with($path, '/'))) {
    $canonical = $path === '/index.html' ? '/' : substr($path, 0, -1);
} else {
    $canonical = $path;
}

$pages = json_decode(file_get_contents(__DIR__ . '/page-html/manifest.json'), true, flags: JSON_THROW_ON_ERROR);
foreach ($pages as $page) {
    $alternate = '/' . $page['markdownFile'];
    $directMarkdown = $path === $alternate;
    if ($canonical !== $page['path'] && !$directMarkdown) {
        continue;
    }

    if (!$directMarkdown && $canonical !== $path) {
        $query = $_SERVER['QUERY_STRING'] ?? '';
        header('Location: ' . SITE_URL . $canonical . ($query !== '' ? '?' . $query : ''), true, 308);
        exit;
    }

    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    $markdownQuality = acceptedQuality($accept, 'text/markdown', true);
    $serveMarkdown = $directMarkdown ||
        ($markdownQuality > 0 && $markdownQuality >= acceptedQuality($accept, 'text/html'));

    header('Cache-Control: no-cache');
    header('Content-Language: pt-PT');
    if (!$directMarkdown) {
        header('Vary: Accept');
    }
    if ($serveMarkdown) {
        header('Content-Type: text/markdown; charset=UTF-8');
        header('Link: <' . SITE_URL . $page['path'] . '>; rel="canonical", </llms.txt>; rel="describedby"; type="text/plain"');
    } else {
        header('Content-Type: text/html; charset=UTF-8');
        header('Link: </llms.txt>; rel="describedby"; type="text/plain", <' . $alternate . '>; rel="alternate"; type="text/markdown"');
    }

    if ($method === 'GET') {
        readfile(__DIR__ . '/' . ($serveMarkdown ? $page['markdownFile'] : $page['htmlFile']));
    }
    exit;
}

http_response_code(404);
header('Content-Type: text/html; charset=UTF-8');
if ($method === 'GET') {
    readfile(__DIR__ . '/404.html');
}

<?php
declare(strict_types=1);

function rpcError(mixed $id, int $code, string $message, int $status = 200): never
{
    http_response_code($status);
    echo json_encode([
        'jsonrpc' => '2.0',
        'id' => $id,
        'error' => ['code' => $code, 'message' => $message],
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !in_array($origin, ['https://osseo.pt', 'https://www.osseo.pt'], true)) {
    rpcError(null, -32000, 'Origin not allowed', 403);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    rpcError(null, -32000, 'Use POST for Streamable HTTP requests', 405);
}

$requestType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '', 2)[0]));
if ($requestType !== 'application/json') {
    rpcError(null, -32600, 'Expected application/json', 415);
}
$body = file_get_contents('php://input', length: 16385);
if (strlen($body) > 16384) {
    rpcError(null, -32600, 'Request too large', 413);
}

try {
    $request = json_decode($body, false, 32, JSON_THROW_ON_ERROR);
} catch (JsonException) {
    rpcError(null, -32700, 'Parse error', 400);
}

if (!is_object($request) || ($request->jsonrpc ?? null) !== '2.0' ||
    !is_string($request->method ?? null) ||
    (isset($request->params) && !is_object($request->params))) {
    rpcError(null, -32600, 'Invalid request', 400);
}
$isNotification = !property_exists($request, 'id');
$id = $request->id ?? null;
if (!$isNotification && !is_int($id) && !is_string($id)) {
    rpcError(null, -32600, 'Invalid request ID', 400);
}

$card = json_decode(file_get_contents(__DIR__ . '/.well-known/mcp/server-card.json'), flags: JSON_THROW_ON_ERROR);
$versions = [$card->protocolVersion, '2025-06-18', '2025-03-26'];
$protocol = $_SERVER['HTTP_MCP_PROTOCOL_VERSION'] ?? $card->protocolVersion;
if (!in_array($protocol, $versions, true)) {
    rpcError($id, -32600, 'Unsupported MCP protocol version', 400);
}

if ($isNotification) {
    http_response_code(202);
    exit;
}

switch ($request->method) {
    case 'initialize':
        $requested = $request->params->protocolVersion ?? '';
        $result = [
            'protocolVersion' => in_array($requested, $versions, true) ? $requested : $card->protocolVersion,
            'serverInfo' => $card->serverInfo,
            'capabilities' => $card->capabilities,
        ];
        break;
    case 'ping':
        $result = (object) [];
        break;
    case 'resources/templates/list':
        $result = ['resourceTemplates' => []];
        break;
    case 'resources/list':
    case 'resources/read':
        $pages = json_decode(file_get_contents(__DIR__ . '/page-html/manifest.json'), true, flags: JSON_THROW_ON_ERROR);
        $resources = [
            'mcp://server-card.json' => ['.well-known/mcp/server-card.json', 'MCP Server Card', 'application/json'],
            'https://osseo.pt/llms.txt' => ['llms.txt', 'Índice de páginas', 'text/plain'],
        ];
        foreach ($pages as $page) {
            $file = $page['markdownFile'];
            $resources['https://osseo.pt/' . $file] = [$file, $page['title'], 'text/markdown'];
        }

        if ($request->method === 'resources/list') {
            $entries = [];
            foreach ($resources as $uri => [$file, $title, $mimeType]) {
                $entries[] = ['uri' => $uri, 'name' => $file, 'title' => $title, 'mimeType' => $mimeType];
            }
            $result = ['resources' => $entries];
            break;
        }

        $uri = $request->params->uri ?? null;
        if (!is_string($uri)) {
            rpcError($id, -32602, 'A resource URI is required');
        }
        if (!isset($resources[$uri])) {
            rpcError($id, -32002, 'Resource not found');
        }
        [$file, , $mimeType] = $resources[$uri];
        $result = ['contents' => [
            ['uri' => $uri, 'mimeType' => $mimeType, 'text' => file_get_contents(__DIR__ . '/' . $file)],
        ]];
        break;
    default:
        rpcError($id, -32601, 'Method not found');
}

echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'result' => $result], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

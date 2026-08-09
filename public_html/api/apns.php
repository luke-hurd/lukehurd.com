<?php
/**
 * APNs Device Token Registration Endpoint
 * 
 * Manages device tokens for push notifications.
 * 
 * POST: Register/update device token from iOS app (requires API key)
 * DELETE: Remove device token (requires API key)
 * GET: List registered tokens for debugging (requires API key)
 */

// Configuration
define('API_KEY', 'lh_live_' . hash('sha256', 'lukehurd_biometrics_2024'));
define('TOKENS_FILE', __DIR__ . '/apns_tokens.json');

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-API-Key');
header('Content-Type: application/json');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/**
 * Validate API key for all requests
 */
function validateApiKey() {
    $providedKey = $_SERVER['HTTP_X_API_KEY'] ?? '';
    if ($providedKey !== API_KEY) {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid API key']);
        exit;
    }
}

/**
 * Load tokens from file
 */
function loadTokens() {
    if (!file_exists(TOKENS_FILE)) {
        return [
            'tokens' => [],
            'lastUpdate' => null
        ];
    }
    return json_decode(file_get_contents(TOKENS_FILE), true) ?: ['tokens' => [], 'lastUpdate' => null];
}

/**
 * Save tokens to file
 */
function saveTokens($data) {
    $data['lastUpdate'] = gmdate('Y-m-d\TH:i:s\Z');
    return file_put_contents(TOKENS_FILE, json_encode($data, JSON_PRETTY_PRINT));
}

/**
 * POST: Register or update a device token
 * 
 * Body: {
 *   "token": "device_token_string",
 *   "deviceId": "optional_device_identifier",
 *   "tokenType": "app" | "liveactivity",
 *   "liveActivityId": "optional_activity_id"  // For Live Activity push tokens
 * }
 */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    validateApiKey();
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input || !isset($input['token'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing required field: token']);
        exit;
    }
    
    $token = $input['token'];
    $deviceId = $input['deviceId'] ?? 'default';
    $tokenType = $input['tokenType'] ?? 'app';  // 'app' or 'liveactivity'
    $liveActivityId = $input['liveActivityId'] ?? null;
    
    $data = loadTokens();
    
    // Store token with metadata
    $tokenEntry = [
        'token' => $token,
        'deviceId' => $deviceId,
        'tokenType' => $tokenType,
        'registeredAt' => gmdate('Y-m-d\TH:i:s\Z'),
        'lastUsed' => null
    ];
    
    if ($liveActivityId) {
        $tokenEntry['liveActivityId'] = $liveActivityId;
    }
    
    // Use deviceId + tokenType as key to allow multiple tokens per device
    $key = $deviceId . '_' . $tokenType;
    if ($liveActivityId) {
        $key .= '_' . $liveActivityId;
    }
    
    $data['tokens'][$key] = $tokenEntry;
    
    if (saveTokens($data)) {
        echo json_encode([
            'success' => true,
            'message' => 'Token registered',
            'tokenType' => $tokenType,
            'totalTokens' => count($data['tokens'])
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to save token']);
    }
    exit;
}

/**
 * DELETE: Remove a device token
 * 
 * Body: {
 *   "token": "device_token_string"
 * }
 * or
 * {
 *   "deviceId": "device_identifier",
 *   "tokenType": "app" | "liveactivity"
 * }
 */
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    validateApiKey();
    
    $input = json_decode(file_get_contents('php://input'), true);
    $data = loadTokens();
    $removed = false;
    
    if (isset($input['token'])) {
        // Remove by token value
        foreach ($data['tokens'] as $key => $entry) {
            if ($entry['token'] === $input['token']) {
                unset($data['tokens'][$key]);
                $removed = true;
                break;
            }
        }
    } elseif (isset($input['deviceId'])) {
        // Remove by deviceId + tokenType
        $tokenType = $input['tokenType'] ?? 'app';
        $key = $input['deviceId'] . '_' . $tokenType;
        if (isset($data['tokens'][$key])) {
            unset($data['tokens'][$key]);
            $removed = true;
        }
    }
    
    if ($removed) {
        saveTokens($data);
        echo json_encode([
            'success' => true,
            'message' => 'Token removed',
            'remainingTokens' => count($data['tokens'])
        ]);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Token not found']);
    }
    exit;
}

/**
 * GET: List all registered tokens (for debugging)
 */
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    validateApiKey();
    
    $data = loadTokens();
    
    // Mask tokens for security (show first/last 8 chars)
    $maskedTokens = [];
    foreach ($data['tokens'] as $key => $entry) {
        $token = $entry['token'];
        $masked = strlen($token) > 16 
            ? substr($token, 0, 8) . '...' . substr($token, -8)
            : $token;
        
        $maskedTokens[$key] = [
            'tokenMasked' => $masked,
            'tokenType' => $entry['tokenType'],
            'deviceId' => $entry['deviceId'],
            'registeredAt' => $entry['registeredAt'],
            'lastUsed' => $entry['lastUsed']
        ];
    }
    
    echo json_encode([
        'success' => true,
        'tokenCount' => count($data['tokens']),
        'tokens' => $maskedTokens,
        'lastUpdate' => $data['lastUpdate']
    ]);
    exit;
}

// Method not allowed
http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

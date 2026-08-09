<?php
/**
 * APNs Push Notification Sender
 * 
 * Sends push notifications to iOS devices via Apple Push Notification service.
 * Supports both regular app notifications and Live Activity updates.
 * 
 * POST: Send push notification (requires API key)
 * 
 * SETUP REQUIRED:
 * 1. Create APNs Key in Apple Developer Portal
 * 2. Download .p8 file and place in this directory (gitignored)
 * 3. Update APNS_KEY_ID and TEAM_ID below
 */

// Configuration - UPDATE THESE VALUES
define('API_KEY', 'lh_live_' . hash('sha256', 'lukehurd_biometrics_2024'));
define('TOKENS_FILE', __DIR__ . '/apns_tokens.json');

// APNs Configuration
define('APNS_KEY_ID', 'K33R337TAH');              // Luke's APNs Key ID
define('TEAM_ID', 'GBT6K7VZ6R');                   // Luke's Team ID
define('APNS_KEY_PATH', __DIR__ . '/AuthKey_K33R337TAH.p8');
define('BUNDLE_ID', 'com.lukehurd.Luke-Hurd');     // Your app's bundle ID

// APNs endpoints
define('APNS_PRODUCTION', 'https://api.push.apple.com');
define('APNS_SANDBOX', 'https://api.sandbox.push.apple.com');
define('USE_SANDBOX', false);  // Using production (works for both)

// Feature check: HTTP/2 support
$curlSupportsHttp2 = function () {
    $v = curl_version();
    return isset($v['features']) && ($v['features'] & CURL_VERSION_HTTP2);
};
if (!$curlSupportsHttp2()) {
    error_log("push.php: WARNING curl built without HTTP/2 support; APNs requires HTTP/2.");
}

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-API-Key');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/**
 * Validate API key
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
 * Base64 URL encode (no padding)
 */
function base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

/**
 * Generate JWT token for APNs authentication
 */
function generateJWT() {
    if (!file_exists(APNS_KEY_PATH)) {
        throw new Exception('APNs key file not found: ' . APNS_KEY_PATH);
    }
    
    $keyContent = file_get_contents(APNS_KEY_PATH);
    $privateKey = openssl_pkey_get_private($keyContent);
    
    if (!$privateKey) {
        throw new Exception('Failed to load APNs private key');
    }
    
    // JWT Header
    $header = base64url_encode(json_encode([
        'alg' => 'ES256',
        'kid' => APNS_KEY_ID
    ]));
    
    // JWT Claims
    $claims = base64url_encode(json_encode([
        'iss' => TEAM_ID,
        'iat' => time()
    ]));
    
    // Sign with ES256
    $dataToSign = $header . '.' . $claims;
    openssl_sign($dataToSign, $signature, $privateKey, OPENSSL_ALGO_SHA256);
    
    // Convert signature from DER to raw format for ES256
    $signature = derToRaw($signature);
    
    return $header . '.' . $claims . '.' . base64url_encode($signature);
}

/**
 * Convert DER signature to raw format
 */
function derToRaw($der) {
    // Parse DER signature
    $pos = 0;
    if (ord($der[$pos++]) !== 0x30) return $der;
    
    $len = ord($der[$pos++]);
    if ($len & 0x80) $pos += ($len & 0x7f);
    
    // R value
    if (ord($der[$pos++]) !== 0x02) return $der;
    $rLen = ord($der[$pos++]);
    $r = substr($der, $pos, $rLen);
    $pos += $rLen;
    
    // S value
    if (ord($der[$pos++]) !== 0x02) return $der;
    $sLen = ord($der[$pos++]);
    $s = substr($der, $pos, $sLen);
    
    // Pad/trim to 32 bytes each
    $r = str_pad(ltrim($r, "\x00"), 32, "\x00", STR_PAD_LEFT);
    $s = str_pad(ltrim($s, "\x00"), 32, "\x00", STR_PAD_LEFT);
    
    return substr($r, -32) . substr($s, -32);
}

/**
 * Send push notification via APNs HTTP/2
 */
function sendPush($deviceToken, $payload, $pushType = 'alert', $topic = null) {
    $apnsUrl = USE_SANDBOX ? APNS_SANDBOX : APNS_PRODUCTION;
    $url = $apnsUrl . '/3/device/' . $deviceToken;
    
    // Generate topic based on push type
    if (!$topic) {
        $topic = BUNDLE_ID;
        if ($pushType === 'liveactivity') {
            $topic .= '.push-type.liveactivity';
        }
    }
    
    try {
        $jwt = generateJWT();
    } catch (Exception $e) {
        return [
            'success' => false,
            'error' => $e->getMessage()
        ];
    }
    
    $headers = [
        'authorization: bearer ' . $jwt,
        'apns-topic: ' . $topic,
        'apns-push-type: ' . $pushType,
        'apns-priority: 10',
        'content-type: application/json'
    ];
    
    $ch = curl_init($url);
    
    // Capture verbose output for debugging
    $verbose = fopen('php://temp', 'w+');
    curl_setopt($ch, CURLOPT_VERBOSE, true);
    curl_setopt($ch, CURLOPT_STDERR, $verbose);
    
    curl_setopt_array($ch, [
        CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_2_0,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_SSL_VERIFYPEER => true
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlInfo = curl_getinfo($ch);
    $error = curl_error($ch);
    $errno = curl_errno($ch);
    
    rewind($verbose);
    $verboseLog = stream_get_contents($verbose);
    fclose($verbose);
    curl_close($ch);
    
    if ($error || $errno !== 0 || $httpCode === 0) {
        return [
            'success' => false,
            'httpCode' => $httpCode,
            'error' => $error ?: 'unknown',
            'errno' => $errno,
            'info' => $curlInfo,
            'verbose' => $verboseLog
        ];
    }
    
    return [
        'success' => $httpCode === 200,
        'httpCode' => $httpCode,
        'response' => $response ? json_decode($response, true) : null
    ];
}

/**
 * POST: Send push notification
 * 
 * Body for regular notification:
 * {
 *   "type": "alert",
 *   "title": "Optional title",
 *   "body": "Notification message",
 *   "data": { "custom": "data" }
 * }
 * 
 * Body for Live Activity update:
 * {
 *   "type": "liveactivity",
 *   "event": "update" | "end",
 *   "contentState": {
 *     "heartRate": 72,
 *     "steps": 8421,
 *     "calories": 1234,
 *     "isWatchActive": true,
 *     "nowPlaying": "Song - Artist"
 *   }
 * }
 * 
 * Optional: "deviceId" to target specific device, otherwise sends to all
 */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    validateApiKey();
    
    // Check if APNs is configured
    if (APNS_KEY_ID === 'YOUR_KEY_ID_HERE' || TEAM_ID === 'YOUR_TEAM_ID_HERE') {
        http_response_code(503);
        echo json_encode([
            'error' => 'APNs not configured',
            'message' => 'Please update APNS_KEY_ID and TEAM_ID in push.php, and add your .p8 key file'
        ]);
        error_log("push.php: APNs not configured");
        exit;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON payload']);
        exit;
    }
    
    $type = $input['type'] ?? 'alert';
    $targetDevice = $input['deviceId'] ?? null;
    
    // Load tokens
    if (!file_exists(TOKENS_FILE)) {
        http_response_code(404);
        echo json_encode(['error' => 'No registered devices']);
        error_log("push.php: no tokens file");
        exit;
    }
    
    $tokensData = json_decode(file_get_contents(TOKENS_FILE), true);
    $tokens = $tokensData['tokens'] ?? [];
    
    if (empty($tokens)) {
        http_response_code(404);
        echo json_encode(['error' => 'No registered devices']);
        error_log("push.php: empty tokens");
        exit;
    }
    
    // Build payload based on type
    if ($type === 'liveactivity') {
        $event = $input['event'] ?? 'update';
        $contentState = $input['contentState'] ?? [];
        
        $payload = [
            'aps' => [
                'timestamp' => time(),
                'event' => $event,
                'content-state' => $contentState
            ]
        ];
        
        // Find Live Activity tokens
        $targetTokens = array_filter($tokens, function($entry) use ($targetDevice) {
            if ($entry['tokenType'] !== 'liveactivity') return false;
            if ($targetDevice && $entry['deviceId'] !== $targetDevice) return false;
            return true;
        });
        
        $pushType = 'liveactivity';
        
    } else {
        // Regular alert notification
        $payload = [
            'aps' => [
                'alert' => [
                    'title' => $input['title'] ?? 'Luke Status',
                    'body' => $input['body'] ?? 'Data update available'
                ],
                'sound' => 'default',
                'content-available' => 1  // Background refresh
            ]
        ];
        
        if (isset($input['category'])) {
            $payload['aps']['category'] = $input['category'];
        }
        
        if (isset($input['data'])) {
            $payload['data'] = $input['data'];
        }
        
        // Find app tokens
        $targetTokens = array_filter($tokens, function($entry) use ($targetDevice) {
            if ($entry['tokenType'] !== 'app') return false;
            if ($targetDevice && $entry['deviceId'] !== $targetDevice) return false;
            return true;
        });
        
        $pushType = 'alert';
    }
    
    if (empty($targetTokens)) {
        http_response_code(404);
        echo json_encode([
            'error' => 'No matching tokens found',
            'type' => $type,
            'targetDevice' => $targetDevice
        ]);
        exit;
    }
    
    // Send to all matching tokens
    $results = [];
    $successCount = 0;
    
    foreach ($targetTokens as $key => $entry) {
        $result = sendPush($entry['token'], $payload, $pushType);
        $results[$key] = $result;
        if (!empty($result['success'])) {
            $successCount++;
            // Update last used timestamp
            $tokensData['tokens'][$key]['lastUsed'] = gmdate('Y-m-d\TH:i:s\Z');
        } else {
            error_log("push.php send fail: http=" . ($result['httpCode'] ?? 'n/a') . " err=" . ($result['error'] ?? 'unknown') . " errno=" . ($result['errno'] ?? 'n/a'));
            if (!empty($result['verbose'])) {
                error_log("push.php verbose: " . substr($result['verbose'], 0, 500));
            }
        }
    }
    
    // Save updated tokens
    file_put_contents(TOKENS_FILE, json_encode($tokensData, JSON_PRETTY_PRINT));
    
    echo json_encode([
        'success' => $successCount > 0,
        'sent' => $successCount,
        'total' => count($targetTokens),
        'results' => $results
    ]);
    exit;
}

// Method not allowed
http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

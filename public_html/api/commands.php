<?php
/**
 * Commands API
 * 
 * Two-way communication system for website visitors to interact with Luke's devices
 * 
 * POST (public): Submit a command (ping phone, request photo, etc.)
 * GET (iOS app): Retrieve pending commands
 * DELETE (iOS app): Mark command as executed
 */

header('Content-Type: application/json');

// CORS
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (strpos($origin, 'lukehurd.com') !== false || $origin === 'http://localhost') {
    header('Access-Control-Allow-Origin: ' . $origin);
}
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-API-Key');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Configuration
$API_KEY = 'lh_live_' . hash('sha256', 'lukehurd_biometrics_2024');
$COMMANDS_FILE = __DIR__ . '/commands_queue.json';
$RATE_LIMIT_FILE = __DIR__ . '/commands_ratelimit.json';
$MAX_QUEUE_SIZE = 10;
$RATE_LIMIT_SECONDS = 30; // One command per 30 seconds per IP

// Valid command types
$VALID_COMMANDS = [
    'ping_phone' => [
        'name' => 'Ping Phone',
        'description' => 'Vibrate Luke\'s iPhone',
        'requiresApproval' => false
    ],
    'ping_watch' => [
        'name' => 'Ping Watch', 
        'description' => 'Buzz Luke\'s Apple Watch',
        'requiresApproval' => false
    ],
    'request_photo' => [
        'name' => 'Request Photo',
        'description' => 'Request a photo from Luke\'s glasses (requires approval)',
        'requiresApproval' => true
    ],
    'custom_notify' => [
        'name' => 'Custom Note',
        'description' => 'Send a short message to Luke (100 chars max)',
        'requiresApproval' => false
    ]
];

/**
 * Load command queue
 */
function loadQueue() {
    global $COMMANDS_FILE;
    if (file_exists($COMMANDS_FILE)) {
        return json_decode(file_get_contents($COMMANDS_FILE), true) ?: [];
    }
    return [];
}

/**
 * Save command queue
 */
function saveQueue($queue) {
    global $COMMANDS_FILE;
    file_put_contents($COMMANDS_FILE, json_encode($queue, JSON_PRETTY_PRINT));
}

/**
 * Check rate limit
 */
function isRateLimited($ip) {
    global $RATE_LIMIT_FILE, $RATE_LIMIT_SECONDS;
    
    $limits = [];
    if (file_exists($RATE_LIMIT_FILE)) {
        $limits = json_decode(file_get_contents($RATE_LIMIT_FILE), true) ?: [];
    }
    
    // Clean old entries
    $now = time();
    $limits = array_filter($limits, function($timestamp) use ($now, $RATE_LIMIT_SECONDS) {
        return ($now - $timestamp) < $RATE_LIMIT_SECONDS;
    });
    
    if (isset($limits[$ip])) {
        $remaining = $RATE_LIMIT_SECONDS - ($now - $limits[$ip]);
        return $remaining;
    }
    
    return false;
}

/**
 * Record rate limit
 */
function recordRateLimit($ip) {
    global $RATE_LIMIT_FILE;
    
    $limits = [];
    if (file_exists($RATE_LIMIT_FILE)) {
        $limits = json_decode(file_get_contents($RATE_LIMIT_FILE), true) ?: [];
    }
    
    $limits[$ip] = time();
    file_put_contents($RATE_LIMIT_FILE, json_encode($limits));
}

/**
 * POST: Submit a new command (from website visitors)
 */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    global $VALID_COMMANDS, $MAX_QUEUE_SIZE;
    
    $input = json_decode(file_get_contents('php://input'), true);
    $commandType = $input['command'] ?? null;
    $message = $input['message'] ?? null;
    
    // Validate command type
    if (!$commandType || !isset($VALID_COMMANDS[$commandType])) {
        http_response_code(400);
        echo json_encode([
            'error' => true, 
            'message' => 'Invalid command type',
            'validCommands' => array_keys($VALID_COMMANDS)
        ]);
        exit;
    }
    
    // Validate message length for custom_notify
    if ($commandType === 'custom_notify') {
        if (!$message || !is_string($message)) {
            http_response_code(400);
            echo json_encode(['error' => true, 'message' => 'Message is required for custom notification']);
            exit;
        }
        $message = trim($message);
        // Avoid mb_* dependency; strip to 100 bytes then to 100 chars
        if (strlen($message) > 100) {
            $message = substr($message, 0, 100);
        }
    }
    
    // Check rate limit
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $rateLimited = isRateLimited($ip);
    if ($rateLimited !== false) {
        http_response_code(429);
        echo json_encode([
            'error' => true,
            'message' => "Rate limited. Try again in {$rateLimited} seconds.",
            'retryAfter' => $rateLimited
        ]);
        exit;
    }
    
    // Load queue
    $queue = loadQueue();
    
// Clean old items
$now = time();
$cleaned = [];
foreach ($queue as $cmd) {
    $status = $cmd['status'] ?? 'pending';
    if ($status === 'executed') {
        $executedAt = isset($cmd['executedAt']) ? strtotime($cmd['executedAt']) : 0;
        if ($executedAt && ($now - $executedAt) >= 3600) {
            continue; // drop executed older than 1h
        }
    } else if ($status === 'pending') {
        $createdAt = isset($cmd['createdAt']) ? strtotime($cmd['createdAt']) : 0;
        if ($createdAt && ($now - $createdAt) >= 7200) {
            continue; // drop pending older than 2h
        }
    }
    $cleaned[] = $cmd;
}
$queue = array_values($cleaned);

    // Check queue size
// Keep only the most recent pending commands within limit
$pendingOnly = array_filter($queue, function($cmd) {
    return isset($cmd['status']) && $cmd['status'] === 'pending';
});
if (count($pendingOnly) >= $MAX_QUEUE_SIZE) {
    // Sort by createdAt ascending and drop oldest until space available
    usort($queue, function($a, $b) {
        return strtotime($a['createdAt'] ?? '') <=> strtotime($b['createdAt'] ?? '');
    });
    $pendingDropped = 0;
    foreach ($queue as $idx => $cmd) {
        if ($pendingDropped >= 1) break; // drop one to make space
        if (($cmd['status'] ?? 'pending') === 'pending') {
            unset($queue[$idx]);
            $pendingDropped++;
        }
    }
    $queue = array_values($queue);
    }
    
    // Create command
    $command = [
        'id' => uniqid('cmd_'),
        'type' => $commandType,
        'name' => $VALID_COMMANDS[$commandType]['name'],
        'requiresApproval' => $VALID_COMMANDS[$commandType]['requiresApproval'],
        'status' => 'pending',
        'createdAt' => date('c'),
        'fromIP' => substr(md5($ip), 0, 8), // Anonymized
        'message' => $commandType === 'custom_notify' ? $message : ($input['message'] ?? null)
    ];
    
    $queue[] = $command;
    saveQueue($queue);
    recordRateLimit($ip);
    
    // Trigger push notification for instant delivery
    $pushUrl = ((isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . '/api/push.php';
    $pushTitle = $VALID_COMMANDS[$commandType]['name'];
    if ($commandType === 'custom_notify' && $message) {
        $pushBody = $message;
    } else {
        $pushBody = "Someone on lukehurd.com requested: " . $VALID_COMMANDS[$commandType]['description'];
    }
    $categories = [
        'ping_phone' => 'COMMAND_PING_PHONE',
        'ping_watch' => 'COMMAND_PING_WATCH',
        'request_photo' => 'COMMAND_REQUEST_PHOTO',
        'custom_notify' => 'COMMAND_CUSTOM_NOTIFY'
    ];
    $pushCategory = isset($categories[$commandType]) ? $categories[$commandType] : 'COMMAND_GENERIC';
    
    $pushPayload = [
        'type' => 'alert',
        'title' => $pushTitle,
        'body' => $pushBody,
        'category' => $pushCategory,
        'data' => [
            'commandId' => $command['id'],
            'commandType' => $commandType,
            'message' => $command['message']
        ]
    ];
    
    // Fire and forget
    $ch = curl_init($pushUrl);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'X-API-Key: ' . $API_KEY
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($pushPayload));
    curl_setopt($ch, CURLOPT_TIMEOUT, 5);
    $pushResponse = curl_exec($ch);
    $pushHttp = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $pushErr = curl_errno($ch) ? curl_error($ch) : null;
    curl_close($ch);
    
    // Lightweight logging for debugging pushes (no tokens are logged)
    if ($pushErr || $pushHttp !== 200) {
        error_log("commands.php push send: http={$pushHttp} err=" . ($pushErr ?: 'none') . " body=" . substr((string)$pushResponse, 0, 200));
    }
    
$pendingQueue = array_filter($queue, function($cmd) {
    return isset($cmd['status']) && $cmd['status'] === 'pending';
});
$queuePosition = count($pendingQueue);

$pushStatusText = "push http={$pushHttp}" . ($pushErr ? " err={$pushErr}" : "");

    echo json_encode([
        'success' => true,
        'message' => 'Command sent!',
        'command' => $command,
    'queuePosition' => $queuePosition,
    'pushStatus' => [
        'http' => $pushHttp,
        'error' => $pushErr ? $pushErr : null
    ],
    'pushStatusText' => $pushStatusText
    ]);
    exit;
}

/**
 * GET: Retrieve pending commands (iOS app)
 */
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Validate API key for GET (only iOS app should fetch commands)
    $providedKey = $_SERVER['HTTP_X_API_KEY'] ?? '';
    
    // Allow unauthenticated GET to see queue status (for website)
    $queue = loadQueue();
    
    if ($providedKey === $API_KEY) {
        // iOS app - return full queue
        $pending = array_filter($queue, fn($cmd) => $cmd['status'] === 'pending');
        echo json_encode([
            'commands' => array_values($pending),
            'count' => count($pending)
        ]);
    } else {
        // Public - just return count and available commands
        $pending = array_filter($queue, function($cmd) {
            return isset($cmd['status']) && $cmd['status'] === 'pending';
        });
        echo json_encode([
            'queueSize' => count($pending),
            'availableCommands' => $VALID_COMMANDS
        ]);
    }
    exit;
}

/**
 * DELETE: Mark command as executed (iOS app)
 */
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    // Validate API key
    $providedKey = $_SERVER['HTTP_X_API_KEY'] ?? '';
    if ($providedKey !== $API_KEY) {
        http_response_code(401);
        echo json_encode(['error' => true, 'message' => 'Invalid API key']);
        exit;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    $commandId = $input['id'] ?? null;
    
    if (!$commandId) {
        http_response_code(400);
        echo json_encode(['error' => true, 'message' => 'Command ID required']);
        exit;
    }
    
    $queue = loadQueue();
    $found = false;
    
    foreach ($queue as &$cmd) {
        if ($cmd['id'] === $commandId) {
            $cmd['status'] = 'executed';
            $cmd['executedAt'] = date('c');
            $found = true;
            break;
        }
    }
    
    if ($found) {
        // Remove executed commands older than 1 hour
        $queue = array_filter($queue, function($cmd) {
            if ($cmd['status'] === 'executed') {
                return (time() - strtotime($cmd['executedAt'])) < 3600;
            }
            return true;
        });
        
        saveQueue(array_values($queue));
        echo json_encode(['success' => true, 'message' => 'Command marked as executed']);
    } else {
        http_response_code(404);
        echo json_encode(['error' => true, 'message' => 'Command not found']);
    }
    exit;
}

http_response_code(405);
echo json_encode(['error' => true, 'message' => 'Method not allowed']);


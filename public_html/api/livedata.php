<?php
/**
 * Live Data API Endpoint
 * 
 * Receives biometric/device data from Luke's iPhone app
 * and serves it to the lukehurd.com frontend.
 * 
 * POST: iOS app sends data (requires API key)
 * GET: Frontend fetches latest data (public)
 */

// Configuration
define('API_KEY', 'lh_live_' . hash('sha256', 'lukehurd_biometrics_2024'));  // Change in production!
define('DATA_FILE', __DIR__ . '/lukedata.json');
define('RATE_LIMIT_SECONDS', 5);
define('STALE_THRESHOLD_SECONDS', 120);  // Consider offline after 2 minutes

// CORS headers for frontend access
header('Access-Control-Allow-Origin: *');  // Restrict to lukehurd.com in production
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-API-Key');
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/**
 * GET: Return latest data for frontend consumption
 */
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Check if data file exists
    if (!file_exists(DATA_FILE)) {
        echo json_encode([
            'online' => false,
            'message' => 'No data available yet. Waiting for first sync from Luke\'s iPhone.',
            'timestamp' => null,
            'age' => null
        ]);
        exit;
    }
    
    // Read and parse data
    $data = json_decode(file_get_contents(DATA_FILE), true);
    
    if (!$data) {
        echo json_encode([
            'online' => false,
            'message' => 'Data file corrupted or empty.',
            'timestamp' => null,
            'age' => null
        ]);
        exit;
    }
    
    // Calculate age and online status
    // Prefer _receivedAt (server-generated UTC) over the client timestamp
    // to avoid timezone mismatches between the phone and server
    $tsField = $data['_receivedAt'] ?? $data['timestamp'] ?? '1970-01-01';
    $lastUpdate = strtotime($tsField);
    if ($lastUpdate === false) {
        $lastUpdate = 0;
    }
    $age = time() - $lastUpdate;
    $online = $age < STALE_THRESHOLD_SECONDS;
    
    // Add metadata
    $data['age'] = $age;
    $data['online'] = $online;
    $data['lastSeen'] = $online ? 'Just now' : formatTimeAgo($age);
    
    $data = sanitizeLiveDataForPublicGet($data);
    
    echo json_encode($data);
    exit;
}

/**
 * POST: Receive data from iOS app
 */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Validate API key
    $providedKey = $_SERVER['HTTP_X_API_KEY'] ?? '';
    
    if ($providedKey !== API_KEY) {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid API key']);
        exit;
    }
    
    // Rate limiting
    if (file_exists(DATA_FILE)) {
        $existingData = json_decode(file_get_contents(DATA_FILE), true);
        if ($existingData && isset($existingData['timestamp'])) {
            $lastUpdate = strtotime($existingData['timestamp']);
            if (time() - $lastUpdate < RATE_LIMIT_SECONDS) {
                http_response_code(429);
                echo json_encode(['error' => 'Rate limited. Wait ' . RATE_LIMIT_SECONDS . ' seconds between updates.']);
                exit;
            }
        }
    }
    
    // Parse incoming JSON
    $input = file_get_contents('php://input');
    $newData = json_decode($input, true);
    
    if (!$newData) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON payload']);
        exit;
    }
    
    // Validate required fields
    if (!isset($newData['timestamp'])) {
        $newData['timestamp'] = gmdate('Y-m-d\TH:i:s\Z');
    }
    
    // Add server-side metadata
    $newData['_receivedAt'] = gmdate('Y-m-d\TH:i:s\Z');
    $newData['_clientIP'] = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    
    // MERGE with existing data instead of overwrite
    // This preserves good values when app sends nulls/zeros
    $data = $newData;
    if (file_exists(DATA_FILE)) {
        $existingData = json_decode(file_get_contents(DATA_FILE), true);
        if ($existingData) {
            $data = mergeDataDeep($existingData, $newData);
        }
    }
    
    // Store data
    $result = file_put_contents(DATA_FILE, json_encode($data, JSON_PRETTY_PRINT));
    
    if ($result === false) {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to write data file']);
        exit;
    }
    
    // Update averages (fire and forget - don't block response)
    updateAverages($data);
    
    echo json_encode([
        'success' => true,
        'message' => 'Data received',
        'timestamp' => $data['timestamp']
    ]);
    exit;
}

/**
 * Update averages with new data point
 */
function updateAverages($data) {
    $averagesFile = __DIR__ . '/averages_data.json';
    $dailyFile = __DIR__ . '/averages_daily.json';
    
    // Load existing averages
    $averages = [];
    if (file_exists($averagesFile)) {
        $averages = json_decode(file_get_contents($averagesFile), true) ?: [];
    }
    
    // Initialize if empty
    if (empty($averages)) {
        $averages = [
            'trackingSince' => date('c'),
            'lastUpdate' => date('c'),
            'dataPoints' => 0,
            'today' => [
                'date' => date('Y-m-d'),
                'dataPoints' => 0,
                'totalHeartRate' => 0,
                'avgHeartRate' => null,
                'minHeartRate' => null,
                'maxHeartRate' => null,
                'totalSteps' => 0,
                'totalCalories' => 0
            ],
            'week' => ['weekStart' => date('Y-m-d', strtotime('monday this week')), 'dataPoints' => 0],
            'month' => ['month' => date('Y-m'), 'dataPoints' => 0],
            'allTime' => ['dataPoints' => 0, 'totalHeartRate' => 0, 'avgHeartRate' => null, 'daysTracked' => 1]
        ];
    }
    
    $today = date('Y-m-d');
    
    // Check if we need to reset daily data
    if (($averages['today']['date'] ?? '') !== $today) {
        // Archive yesterday
        if (!empty($averages['today']['date'])) {
            $history = [];
            if (file_exists($dailyFile)) {
                $history = json_decode(file_get_contents($dailyFile), true) ?: [];
            }
            $history[$averages['today']['date']] = $averages['today'];
            file_put_contents($dailyFile, json_encode($history, JSON_PRETTY_PRINT));
            $averages['allTime']['daysTracked'] = ($averages['allTime']['daysTracked'] ?? 0) + 1;
        }
        
        // Reset today
        $averages['today'] = [
            'date' => $today,
            'dataPoints' => 0,
            'totalHeartRate' => 0,
            'avgHeartRate' => null,
            'minHeartRate' => null,
            'maxHeartRate' => null,
            'totalSteps' => 0,
            'totalCalories' => 0
        ];
    }
    
    // Extract values
    $hr = $data['watch']['heartRate'] ?? $data['health']['heartRate'] ?? null;
    $steps = $data['watch']['steps'] ?? $data['health']['steps'] ?? null;
    $calories = $data['watch']['activeCalories'] ?? $data['health']['activeCalories'] ?? null;
    
    // Update today's HR
    if ($hr && $hr > 0) {
        $averages['today']['dataPoints']++;
        $averages['today']['totalHeartRate'] += $hr;
        $averages['today']['avgHeartRate'] = $averages['today']['totalHeartRate'] / $averages['today']['dataPoints'];
        
        if ($averages['today']['minHeartRate'] === null || $hr < $averages['today']['minHeartRate']) {
            $averages['today']['minHeartRate'] = $hr;
        }
        if ($averages['today']['maxHeartRate'] === null || $hr > $averages['today']['maxHeartRate']) {
            $averages['today']['maxHeartRate'] = $hr;
        }
        
        // Update all-time
        $averages['allTime']['dataPoints']++;
        $averages['allTime']['totalHeartRate'] += $hr;
        $averages['allTime']['avgHeartRate'] = $averages['allTime']['totalHeartRate'] / $averages['allTime']['dataPoints'];
    }
    
    // Update steps (cumulative - take max)
    if ($steps !== null && $steps > ($averages['today']['totalSteps'] ?? 0)) {
        $averages['today']['totalSteps'] = $steps;
    }
    
    // Update calories
    if ($calories !== null && $calories > ($averages['today']['totalCalories'] ?? 0)) {
        $averages['today']['totalCalories'] = $calories;
    }
    
    $averages['lastUpdate'] = date('c');
    $averages['dataPoints']++;
    
    file_put_contents($averagesFile, json_encode($averages, JSON_PRETTY_PRINT));
}

// Method not allowed
http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);

/**
 * Deep merge new data into existing data
 * Preserves existing values when new values are null/0/empty
 * Always takes new values for: timestamp, _receivedAt, _clientIP, online status
 */
function mergeDataDeep($existing, $new) {
    // Fields that should ALWAYS be overwritten (not preserved)
    $alwaysOverwrite = ['timestamp', '_receivedAt', '_clientIP', 'age', 'online', 'lastSeen', 'lastUpdate'];
    
    // Fields where 0 is a valid value (not "missing data")
    $zeroIsValid = ['steps', 'calories', 'activeCalories', 'flightsClimbed', 'standHours', 'exerciseMinutes', 'battery'];
    
    $result = $existing;
    
    foreach ($new as $key => $value) {
        // Always overwrite these fields
        if (in_array($key, $alwaysOverwrite)) {
            $result[$key] = $value;
            continue;
        }
        
        // If new value is an array/object, recurse
        if (is_array($value) && isset($result[$key]) && is_array($result[$key])) {
            $result[$key] = mergeDataDeep($result[$key], $value);
            continue;
        }
        
        // Decide whether to keep existing or take new value
        $shouldTakeNew = true;
        
        if ($value === null) {
            // Null = missing data, keep existing
            $shouldTakeNew = false;
        } elseif ($value === 0 && !in_array($key, $zeroIsValid)) {
            // Zero for non-count fields = missing data, keep existing
            $shouldTakeNew = false;
        } elseif ($value === '' || $value === []) {
            // Empty string/array = missing data, keep existing
            $shouldTakeNew = false;
        }
        
        if ($shouldTakeNew) {
            $result[$key] = $value;
        }
    }
    
    return $result;
}

/**
 * Format seconds into human-readable time ago string
 */
function formatTimeAgo($seconds) {
    if ($seconds < 60) {
        return $seconds . ' seconds ago';
    } elseif ($seconds < 3600) {
        $minutes = floor($seconds / 60);
        return $minutes . ' minute' . ($minutes > 1 ? 's' : '') . ' ago';
    } elseif ($seconds < 86400) {
        $hours = floor($seconds / 3600);
        return $hours . ' hour' . ($hours > 1 ? 's' : '') . ' ago';
    } else {
        $days = floor($seconds / 86400);
        return $days . ' day' . ($days > 1 ? 's' : '') . ' ago';
    }
}

/**
 * Public GET response: drop fields the dashboard / Live Data window never use,
 * strip server-only keys, remove calendar/reminder string blobs (titles, etc.),
 * and coarsen motion paired with coarse location so it is less route-like.
 */
function sanitizeLiveDataForPublicGet(array $data) {
    $out = [];
    foreach (['timestamp', 'age', 'online', 'lastSeen'] as $k) {
        if (array_key_exists($k, $data)) {
            $out[$k] = $data[$k];
        }
    }
    
    $sections = [
        'health' => [
            'steps', 'heartRate', 'restingHeartRate', 'activeCalories', 'distance',
            'flightsClimbed', 'standHours', 'exerciseMinutes', 'sleepHours', 'spo2', 'hrv',
            'walkingSpeed', 'runningSpeed', 'walkingStepLength', 'walkingAsymmetry',
            'walkingDoubleSupportPercentage', 'stairAscentSpeed', 'stairDescentSpeed',
            'sixMinuteWalkDistance', 'headphoneAudioLevel',
        ],
        'device' => [
            'battery', 'isCharging', 'thermalState', 'brightness', 'volume', 'networkType',
            'cellCarrier', 'storageUsed', 'storageTotal', 'uptime', 'isCarPlayConnected',
            'isLowPowerMode', 'isVPNConnected', 'deviceModel', 'systemVersion', 'isDarkMode',
            'timezone',
        ],
        'motion' => [
            'activity', 'isMoving', 'pitch', 'roll', 'yaw', 'heading', 'altitude', 'pace',
            'accelerometerX', 'accelerometerY', 'accelerometerZ',
            'gyroX', 'gyroY', 'gyroZ',
        ],
        'weather' => [
            'temperature', 'feelsLike', 'condition', 'humidity', 'uvIndex',
            'windSpeed', 'windDirection', 'aqi',
        ],
        'nowPlaying' => [
            'song', 'title', 'artist', 'album', 'isPlaying', 'duration', 'elapsed', 'playbackRate',
        ],
        'accessories' => [
            'airpodsBattery', 'airpodsLeftBattery', 'airpodsRightBattery', 'airpodsCaseBattery',
            'airpodsConnected', 'watchBattery', 'watchConnected', 'watchReachable',
            'nearbyDeviceCount', 'nearbyDevices', 'glassesConnected', 'glassesStreaming',
        ],
        'context' => [
            'eventsToday', 'nextEventIn', 'nextEventDuration', 'inMeeting', 'currentEventEndIn',
            'pendingReminders', 'overdueReminders',
            'speed', 'altitude', 'floor', 'nearestCity', 'nearestCityDistance',
        ],
        'watch' => [
            'source', 'lastUpdate', 'heartRate', 'hrv', 'restingHeartRate', 'respiratoryRate',
            'activeCalories', 'restingCalories', 'steps', 'distance', 'flightsClimbed',
            'standHours', 'standGoal', 'exerciseMinutes', 'exerciseGoal', 'moveCaloriesGoal',
            'isWorkoutActive', 'workoutType', 'workoutDuration', 'workoutCalories',
            'workoutHeartRateAvg', 'workoutHeartRateMax', 'workoutDistance',
            'watchBattery', 'isWatchCharging', 'watchModel', 'watchOS',
            'noiseLevel', 'isNoiseExposureRisk', 'vo2Max', 'vo2MaxContext',
            'lastECGResult', 'lastECGDate', 'aFibBurden',
            'fallDetectionEnabled', 'recentFallDetected',
        ],
        'broadcast' => [
            'isActive', 'heartRateSource', 'heartRateLatency', 'watchTrackingActive',
            'watchAvailable', 'syncCount',
        ],
    ];
    
    foreach ($sections as $section => $allowed) {
        if (!isset($data[$section]) || !is_array($data[$section])) {
            continue;
        }
        $out[$section] = array_intersect_key($data[$section], array_flip($allowed));
    }
    
    obfuscateContextCalendarStrings($out);
    coarsenMotionWithLocation($out);
    
    return $out;
}

/**
 * Calendar/reminder telemetry: keep schedule counts/durations only; strip stray strings
 * (event/reminder titles, attendee text) except nearestCity.
 */
function obfuscateContextCalendarStrings(array &$out) {
    if (!isset($out['context']) || !is_array($out['context'])) {
        return;
    }
    $c = &$out['context'];
    $allowedStringKeys = ['nearestCity'];
    foreach ($c as $key => $value) {
        if (is_string($value) && $value !== '' && !in_array($key, $allowedStringKeys, true)) {
            unset($c[$key]);
        }
    }
}

/**
 * Nearest-city distance + continuous motion aids route reconstruction; omit distance
 * while moving and quantize values the UI still displays.
 */
function coarsenMotionWithLocation(array &$out) {
    if (isset($out['context']) && is_array($out['context'])) {
        $c = &$out['context'];
        $speed = isset($c['speed']) && is_numeric($c['speed']) ? (float) $c['speed'] : null;
        if ($speed !== null && $speed > 2.0) {
            unset($c['nearestCityDistance']);
        }
        if ($speed !== null) {
            $c['speed'] = round($speed / 5.0) * 5.0;
        }
        if (isset($c['altitude']) && is_numeric($c['altitude'])) {
            $c['altitude'] = round((float) $c['altitude'] / 100.0) * 100.0;
        }
    }
    
    if (!isset($out['motion']) || !is_array($out['motion'])) {
        return;
    }
    $m = &$out['motion'];
    if (isset($m['heading']) && is_numeric($m['heading'])) {
        $h = (float) $m['heading'];
        $m['heading'] = fmod(round($h / 45.0) * 45.0 + 360.0, 360.0);
    }
    foreach (['pitch', 'roll', 'yaw'] as $k) {
        if (isset($m[$k]) && is_numeric($m[$k])) {
            $m[$k] = round((float) $m[$k], 1);
        }
    }
    foreach (['accelerometerX', 'accelerometerY', 'accelerometerZ', 'gyroX', 'gyroY', 'gyroZ'] as $k) {
        if (isset($m[$k]) && is_numeric($m[$k])) {
            $m[$k] = round((float) $m[$k], 1);
        }
    }
    if (isset($m['altitude']) && is_numeric($m['altitude'])) {
        $m['altitude'] = round((float) $m['altitude'], 0);
    }
    if (isset($m['pace']) && is_numeric($m['pace'])) {
        $m['pace'] = round((float) $m['pace'], 0);
    }
}


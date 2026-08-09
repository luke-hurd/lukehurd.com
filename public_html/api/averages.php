<?php
/**
 * Averages API
 * 
 * Tracks running averages of biometric data over time
 * - Daily averages
 * - Weekly averages  
 * - Monthly averages
 * - All-time averages
 * 
 * GET: Retrieve current averages
 * POST: Internal - called by livedata.php to update averages (not exposed)
 */

header('Content-Type: application/json');

// CORS
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (strpos($origin, 'lukehurd.com') !== false || $origin === 'http://localhost') {
    header('Access-Control-Allow-Origin: ' . $origin);
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-API-Key');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Configuration
$AVERAGES_FILE = __DIR__ . '/averages_data.json';
$DAILY_FILE = __DIR__ . '/averages_daily.json';

/**
 * Initialize averages structure
 */
function initializeAverages() {
    return [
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
            'totalCalories' => 0,
            'totalExercise' => 0
        ],
        'week' => [
            'weekStart' => date('Y-m-d', strtotime('monday this week')),
            'dataPoints' => 0,
            'avgHeartRate' => null,
            'avgSteps' => null,
            'avgCalories' => null
        ],
        'month' => [
            'month' => date('Y-m'),
            'dataPoints' => 0,
            'avgHeartRate' => null,
            'avgSteps' => null,
            'avgCalories' => null
        ],
        'allTime' => [
            'dataPoints' => 0,
            'totalHeartRate' => 0,
            'avgHeartRate' => null,
            'totalSteps' => 0,
            'avgSteps' => null,
            'totalCalories' => 0,
            'avgCalories' => null,
            'daysTracked' => 0
        ]
    ];
}

/**
 * Load current averages
 */
function loadAverages() {
    global $AVERAGES_FILE;
    
    if (file_exists($AVERAGES_FILE)) {
        $data = json_decode(file_get_contents($AVERAGES_FILE), true);
        if ($data) {
            return $data;
        }
    }
    
    return initializeAverages();
}

/**
 * Save averages
 */
function saveAverages($averages) {
    global $AVERAGES_FILE;
    file_put_contents($AVERAGES_FILE, json_encode($averages, JSON_PRETTY_PRINT));
}

/**
 * Update averages with new data point
 */
function updateAverages($newData) {
    $averages = loadAverages();
    $today = date('Y-m-d');
    $thisWeek = date('Y-m-d', strtotime('monday this week'));
    $thisMonth = date('Y-m');
    
    // Check if we need to reset daily data
    if ($averages['today']['date'] !== $today) {
        // Archive yesterday's data to daily history
        archiveDailyData($averages['today']);
        
        // Reset today
        $averages['today'] = [
            'date' => $today,
            'dataPoints' => 0,
            'totalHeartRate' => 0,
            'avgHeartRate' => null,
            'minHeartRate' => null,
            'maxHeartRate' => null,
            'totalSteps' => 0,
            'totalCalories' => 0,
            'totalExercise' => 0
        ];
        
        // Increment days tracked
        $averages['allTime']['daysTracked']++;
    }
    
    // Check if we need to reset weekly data
    if ($averages['week']['weekStart'] !== $thisWeek) {
        $averages['week'] = [
            'weekStart' => $thisWeek,
            'dataPoints' => 0,
            'avgHeartRate' => null,
            'avgSteps' => null,
            'avgCalories' => null
        ];
    }
    
    // Check if we need to reset monthly data
    if ($averages['month']['month'] !== $thisMonth) {
        $averages['month'] = [
            'month' => $thisMonth,
            'dataPoints' => 0,
            'avgHeartRate' => null,
            'avgSteps' => null,
            'avgCalories' => null
        ];
    }
    
    // Extract values from new data
    $hr = $newData['watch']['heartRate'] ?? $newData['health']['heartRate'] ?? null;
    $steps = $newData['watch']['steps'] ?? $newData['health']['steps'] ?? null;
    $calories = $newData['watch']['activeCalories'] ?? $newData['health']['activeCalories'] ?? null;
    $exercise = $newData['watch']['exerciseMinutes'] ?? $newData['health']['exerciseMinutes'] ?? null;
    
    // Update today's data
    if ($hr) {
        $averages['today']['dataPoints']++;
        $averages['today']['totalHeartRate'] += $hr;
        $averages['today']['avgHeartRate'] = $averages['today']['totalHeartRate'] / $averages['today']['dataPoints'];
        
        if ($averages['today']['minHeartRate'] === null || $hr < $averages['today']['minHeartRate']) {
            $averages['today']['minHeartRate'] = $hr;
        }
        if ($averages['today']['maxHeartRate'] === null || $hr > $averages['today']['maxHeartRate']) {
            $averages['today']['maxHeartRate'] = $hr;
        }
        
        // Update all-time HR
        $averages['allTime']['dataPoints']++;
        $averages['allTime']['totalHeartRate'] += $hr;
        $averages['allTime']['avgHeartRate'] = $averages['allTime']['totalHeartRate'] / $averages['allTime']['dataPoints'];
    }
    
    // Update steps (take max for the day since it's cumulative)
    if ($steps !== null) {
        if ($steps > $averages['today']['totalSteps']) {
            $averages['today']['totalSteps'] = $steps;
        }
    }
    
    // Update calories
    if ($calories !== null) {
        if ($calories > $averages['today']['totalCalories']) {
            $averages['today']['totalCalories'] = $calories;
        }
    }
    
    // Update exercise
    if ($exercise !== null) {
        if ($exercise > $averages['today']['totalExercise']) {
            $averages['today']['totalExercise'] = $exercise;
        }
    }
    
    // Update weekly/monthly averages from daily history
    updatePeriodAverages($averages);
    
    // Update metadata
    $averages['lastUpdate'] = date('c');
    $averages['dataPoints']++;
    
    saveAverages($averages);
    
    return $averages;
}

/**
 * Archive daily data to history
 */
function archiveDailyData($dailyData) {
    global $DAILY_FILE;
    
    $history = [];
    if (file_exists($DAILY_FILE)) {
        $history = json_decode(file_get_contents($DAILY_FILE), true) ?: [];
    }
    
    // Add today's data
    $history[$dailyData['date']] = [
        'avgHeartRate' => $dailyData['avgHeartRate'],
        'minHeartRate' => $dailyData['minHeartRate'],
        'maxHeartRate' => $dailyData['maxHeartRate'],
        'steps' => $dailyData['totalSteps'],
        'calories' => $dailyData['totalCalories'],
        'exercise' => $dailyData['totalExercise'],
        'dataPoints' => $dailyData['dataPoints']
    ];
    
    // Keep only last 365 days
    $cutoff = date('Y-m-d', strtotime('-365 days'));
    $history = array_filter($history, function($date) use ($cutoff) {
        return $date >= $cutoff;
    }, ARRAY_FILTER_USE_KEY);
    
    file_put_contents($DAILY_FILE, json_encode($history, JSON_PRETTY_PRINT));
}

/**
 * Update weekly and monthly averages from daily history
 */
function updatePeriodAverages(&$averages) {
    global $DAILY_FILE;
    
    if (!file_exists($DAILY_FILE)) return;
    
    $history = json_decode(file_get_contents($DAILY_FILE), true) ?: [];
    
    // Calculate weekly averages
    $weekStart = date('Y-m-d', strtotime('monday this week'));
    $weekData = array_filter($history, function($date) use ($weekStart) {
        return $date >= $weekStart;
    }, ARRAY_FILTER_USE_KEY);
    
    if (!empty($weekData)) {
        $weekHR = array_filter(array_column($weekData, 'avgHeartRate'));
        $weekSteps = array_column($weekData, 'steps');
        $weekCalories = array_column($weekData, 'calories');
        
        $averages['week']['dataPoints'] = count($weekData);
        $averages['week']['avgHeartRate'] = !empty($weekHR) ? array_sum($weekHR) / count($weekHR) : null;
        $averages['week']['avgSteps'] = !empty($weekSteps) ? array_sum($weekSteps) / count($weekSteps) : null;
        $averages['week']['avgCalories'] = !empty($weekCalories) ? array_sum($weekCalories) / count($weekCalories) : null;
    }
    
    // Calculate monthly averages
    $monthStart = date('Y-m-01');
    $monthData = array_filter($history, function($date) use ($monthStart) {
        return $date >= $monthStart;
    }, ARRAY_FILTER_USE_KEY);
    
    if (!empty($monthData)) {
        $monthHR = array_filter(array_column($monthData, 'avgHeartRate'));
        $monthSteps = array_column($monthData, 'steps');
        $monthCalories = array_column($monthData, 'calories');
        
        $averages['month']['dataPoints'] = count($monthData);
        $averages['month']['avgHeartRate'] = !empty($monthHR) ? array_sum($monthHR) / count($monthHR) : null;
        $averages['month']['avgSteps'] = !empty($monthSteps) ? array_sum($monthSteps) / count($monthSteps) : null;
        $averages['month']['avgCalories'] = !empty($monthCalories) ? array_sum($monthCalories) / count($monthCalories) : null;
    }
    
    // Calculate all-time step/calorie averages
    if (!empty($history)) {
        $allSteps = array_column($history, 'steps');
        $allCalories = array_column($history, 'calories');
        
        $averages['allTime']['avgSteps'] = !empty($allSteps) ? array_sum($allSteps) / count($allSteps) : null;
        $averages['allTime']['avgCalories'] = !empty($allCalories) ? array_sum($allCalories) / count($allCalories) : null;
    }
}

/**
 * GET: Return current averages
 */
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $averages = loadAverages();
    echo json_encode($averages);
    exit;
}

/**
 * POST: Update averages (internal use)
 */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Validate API key
    $API_KEY = 'lh_live_' . hash('sha256', 'lukehurd_biometrics_2024');
    $providedKey = $_SERVER['HTTP_X_API_KEY'] ?? '';
    
    if ($providedKey !== $API_KEY) {
        http_response_code(401);
        echo json_encode(['error' => true, 'message' => 'Invalid API key']);
        exit;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => true, 'message' => 'Invalid data']);
        exit;
    }
    
    $averages = updateAverages($input);
    
    echo json_encode([
        'success' => true,
        'averages' => $averages
    ]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => true, 'message' => 'Method not allowed']);


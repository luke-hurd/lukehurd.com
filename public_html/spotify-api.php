<?php
/**
 * Spotify API Proxy
 * 
 * Handles token refresh and proxies API requests
 * Supports full playback control for visitors
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'spotify-config.php';

// Simple rate limiting (1 request per second per IP for control actions)
function checkRateLimit($action) {
    $controlActions = ['play', 'pause', 'next', 'previous', 'seek', 'volume', 'shuffle', 'repeat', 'queue-add', 'transfer'];
    if (!in_array($action, $controlActions)) {
        return true;
    }
    
    $rateLimitFile = sys_get_temp_dir() . '/spotify_rate_' . md5($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $now = time();
    
    if (file_exists($rateLimitFile)) {
        $lastRequest = (int)file_get_contents($rateLimitFile);
        if ($now - $lastRequest < 1) {
            return false;
        }
    }
    
    file_put_contents($rateLimitFile, $now);
    return true;
}

/**
 * Get a valid access token, refreshing if necessary
 */
function getAccessToken() {
    if (!file_exists(SPOTIFY_TOKEN_FILE)) {
        return null;
    }
    
    $tokens = json_decode(file_get_contents(SPOTIFY_TOKEN_FILE), true);
    
    // Check if token is expired
    if (time() >= $tokens['expires_at']) {
        // Refresh the token
        $refreshData = [
            'grant_type' => 'refresh_token',
            'refresh_token' => $tokens['refresh_token']
        ];
        
        $ch = curl_init('https://accounts.spotify.com/api/token');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => http_build_query($refreshData),
            CURLOPT_HTTPHEADER => [
                'Authorization: Basic ' . base64_encode(SPOTIFY_CLIENT_ID . ':' . SPOTIFY_CLIENT_SECRET),
                'Content-Type: application/x-www-form-urlencoded'
            ]
        ]);
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($httpCode !== 200) {
            return null;
        }
        
        $newTokens = json_decode($response, true);
        
        // Update stored tokens
        $tokens['access_token'] = $newTokens['access_token'];
        $tokens['expires_at'] = time() + $newTokens['expires_in'] - 60;
        
        if (isset($newTokens['refresh_token'])) {
            $tokens['refresh_token'] = $newTokens['refresh_token'];
        }
        
        file_put_contents(SPOTIFY_TOKEN_FILE, json_encode($tokens, JSON_PRETTY_PRINT));
    }
    
    return $tokens['access_token'];
}

/**
 * Make a Spotify API GET request
 */
function spotifyGet($endpoint) {
    $accessToken = getAccessToken();
    
    if (!$accessToken) {
        return ['error' => 'not_authenticated', 'message' => 'Spotify not connected'];
    }
    
    $ch = curl_init('https://api.spotify.com/v1' . $endpoint);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . $accessToken
        ]
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 204) {
        return ['success' => true, 'no_content' => true];
    }
    
    if ($httpCode >= 400) {
        $error = json_decode($response, true);
        return ['error' => 'api_error', 'message' => $error['error']['message'] ?? 'Unknown error', 'code' => $httpCode, 'raw' => $response];
    }
    
    return json_decode($response, true);
}

/**
 * Make a Spotify API PUT request
 */
function spotifyPut($endpoint, $body = null) {
    $accessToken = getAccessToken();
    
    if (!$accessToken) {
        return ['error' => 'not_authenticated', 'message' => 'Spotify not connected'];
    }
    
    $url = 'https://api.spotify.com/v1' . $endpoint;
    
    $ch = curl_init($url);
    $headers = [
        'Authorization: Bearer ' . $accessToken,
        'Content-Type: application/json',
        'Content-Length: ' . ($body !== null ? strlen(json_encode($body)) : 0)
    ];
    
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => 'PUT',
        CURLOPT_HTTPHEADER => $headers
    ]);
    
    if ($body !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
    } else {
        curl_setopt($ch, CURLOPT_POSTFIELDS, '');
    }
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);
    
    if ($curlError) {
        return ['error' => 'curl_error', 'message' => $curlError];
    }
    
    if ($httpCode === 204 || $httpCode === 200 || $httpCode === 202) {
        return ['success' => true];
    }
    
    $error = json_decode($response, true);
    return [
        'error' => 'api_error', 
        'message' => $error['error']['message'] ?? 'Unknown error', 
        'code' => $httpCode,
        'reason' => $error['error']['reason'] ?? null
    ];
}

/**
 * Make a Spotify API POST request
 */
function spotifyPost($endpoint, $body = null) {
    $accessToken = getAccessToken();
    
    if (!$accessToken) {
        return ['error' => 'not_authenticated', 'message' => 'Spotify not connected'];
    }
    
    $url = 'https://api.spotify.com/v1' . $endpoint;
    
    $ch = curl_init($url);
    $headers = [
        'Authorization: Bearer ' . $accessToken,
        'Content-Type: application/json',
        'Content-Length: ' . ($body !== null ? strlen(json_encode($body)) : 0)
    ];
    
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => $headers
    ]);
    
    if ($body !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body));
    } else {
        curl_setopt($ch, CURLOPT_POSTFIELDS, '');
    }
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);
    
    if ($curlError) {
        return ['error' => 'curl_error', 'message' => $curlError];
    }
    
    if ($httpCode === 204 || $httpCode === 200 || $httpCode === 202) {
        return ['success' => true];
    }
    
    $error = json_decode($response, true);
    return [
        'error' => 'api_error', 
        'message' => $error['error']['message'] ?? 'Unknown error', 
        'code' => $httpCode,
        'reason' => $error['error']['reason'] ?? null
    ];
}

// Route requests
$action = $_GET['action'] ?? 'now-playing';

// Check rate limit for control actions
if (!checkRateLimit($action)) {
    echo json_encode(['error' => 'rate_limited', 'message' => 'Please wait before trying again']);
    exit;
}

switch ($action) {
    case 'now-playing':
        $data = spotifyGet('/me/player/currently-playing');
        
        if (isset($data['error'])) {
            echo json_encode($data);
            exit;
        }
        
        if (isset($data['no_content']) || empty($data['item'])) {
            echo json_encode(['error' => 'nothing_playing', 'message' => 'Nothing currently playing']);
            exit;
        }
        
        $result = [
            'is_playing' => $data['is_playing'] ?? false,
            'shuffle_state' => $data['shuffle_state'] ?? false,
            'repeat_state' => $data['repeat_state'] ?? 'off',
            'track' => [
                'name' => $data['item']['name'] ?? '',
                'uri' => $data['item']['uri'] ?? '',
                'artists' => array_map(fn($a) => $a['name'], $data['item']['artists'] ?? []),
                'album' => $data['item']['album']['name'] ?? '',
                'album_art' => $data['item']['album']['images'][0]['url'] ?? null,
                'album_art_small' => $data['item']['album']['images'][2]['url'] ?? $data['item']['album']['images'][0]['url'] ?? null,
                'duration_ms' => $data['item']['duration_ms'] ?? 0,
                'progress_ms' => $data['progress_ms'] ?? 0,
                'external_url' => $data['item']['external_urls']['spotify'] ?? ''
            ],
            'device' => [
                'id' => $data['device']['id'] ?? null,
                'name' => $data['device']['name'] ?? 'Unknown',
                'type' => $data['device']['type'] ?? 'Unknown',
                'volume' => $data['device']['volume_percent'] ?? 50,
                'is_active' => $data['device']['is_active'] ?? false,
                'is_restricted' => $data['device']['is_restricted'] ?? false
            ]
        ];
        
        echo json_encode($result);
        break;
        
    case 'devices':
        $data = spotifyGet('/me/player/devices');
        echo json_encode($data);
        break;
        
    case 'player':
        $data = spotifyGet('/me/player');
        echo json_encode($data);
        break;
        
    case 'queue':
        $data = spotifyGet('/me/player/queue');
        
        if (isset($data['error'])) {
            echo json_encode($data);
            exit;
        }
        
        $result = [
            'currently_playing' => null,
            'queue' => []
        ];
        
        if (isset($data['currently_playing'])) {
            $result['currently_playing'] = [
                'name' => $data['currently_playing']['name'],
                'artists' => array_map(fn($a) => $a['name'], $data['currently_playing']['artists']),
                'album_art_small' => $data['currently_playing']['album']['images'][2]['url'] ?? null
            ];
        }
        
        if (isset($data['queue'])) {
            foreach (array_slice($data['queue'], 0, 10) as $track) {
                $result['queue'][] = [
                    'name' => $track['name'],
                    'uri' => $track['uri'],
                    'artists' => array_map(fn($a) => $a['name'], $track['artists']),
                    'album_art_small' => $track['album']['images'][2]['url'] ?? null
                ];
            }
        }
        
        echo json_encode($result);
        break;
        
    case 'recently-played':
        $data = spotifyGet('/me/player/recently-played?limit=1');
        
        if (isset($data['error'])) {
            echo json_encode($data);
            exit;
        }
        
        if (empty($data['items'])) {
            echo json_encode(['error' => 'no_recent', 'message' => 'No recent tracks']);
            exit;
        }
        
        $track = $data['items'][0]['track'];
        $result = [
            'played_at' => $data['items'][0]['played_at'],
            'track' => [
                'name' => $track['name'],
                'artists' => array_map(fn($a) => $a['name'], $track['artists']),
                'album' => $track['album']['name'],
                'album_art' => $track['album']['images'][0]['url'] ?? null,
                'album_art_small' => $track['album']['images'][2]['url'] ?? $track['album']['images'][0]['url'] ?? null,
                'external_url' => $track['external_urls']['spotify'] ?? ''
            ]
        ];
        
        echo json_encode($result);
        break;
        
    case 'search':
        $query = $_GET['q'] ?? '';
        if (empty($query)) {
            echo json_encode(['error' => 'missing_query', 'message' => 'Search query required']);
            exit;
        }
        
        $data = spotifyGet('/search?' . http_build_query([
            'q' => $query,
            'type' => 'track',
            'limit' => 8
        ]));
        
        if (isset($data['error'])) {
            echo json_encode($data);
            exit;
        }
        
        $results = [];
        foreach ($data['tracks']['items'] ?? [] as $track) {
            $results[] = [
                'name' => $track['name'],
                'uri' => $track['uri'],
                'artists' => array_map(fn($a) => $a['name'], $track['artists']),
                'album' => $track['album']['name'],
                'album_art_small' => $track['album']['images'][2]['url'] ?? null
            ];
        }
        
        echo json_encode(['results' => $results]);
        break;
        
    // Playback controls - all support optional device_id parameter
    case 'play':
        $deviceParam = isset($_GET['device_id']) ? '?device_id=' . urlencode($_GET['device_id']) : '';
        echo json_encode(spotifyPut('/me/player/play' . $deviceParam));
        break;
        
    case 'pause':
        $deviceParam = isset($_GET['device_id']) ? '?device_id=' . urlencode($_GET['device_id']) : '';
        echo json_encode(spotifyPut('/me/player/pause' . $deviceParam));
        break;
        
    case 'next':
        $deviceParam = isset($_GET['device_id']) ? '?device_id=' . urlencode($_GET['device_id']) : '';
        echo json_encode(spotifyPost('/me/player/next' . $deviceParam));
        break;
        
    case 'previous':
        $deviceParam = isset($_GET['device_id']) ? '?device_id=' . urlencode($_GET['device_id']) : '';
        echo json_encode(spotifyPost('/me/player/previous' . $deviceParam));
        break;
        
    case 'seek':
        $position = (int)($_GET['position_ms'] ?? 0);
        $deviceParam = isset($_GET['device_id']) ? '&device_id=' . urlencode($_GET['device_id']) : '';
        echo json_encode(spotifyPut('/me/player/seek?position_ms=' . $position . $deviceParam));
        break;
        
    case 'volume':
        $volume = max(0, min(100, (int)($_GET['volume'] ?? 50)));
        $deviceParam = isset($_GET['device_id']) ? '&device_id=' . urlencode($_GET['device_id']) : '';
        echo json_encode(spotifyPut('/me/player/volume?volume_percent=' . $volume . $deviceParam));
        break;
        
    case 'shuffle':
        $state = ($_GET['state'] ?? 'true') === 'true';
        $deviceParam = isset($_GET['device_id']) ? '&device_id=' . urlencode($_GET['device_id']) : '';
        echo json_encode(spotifyPut('/me/player/shuffle?state=' . ($state ? 'true' : 'false') . $deviceParam));
        break;
        
    case 'repeat':
        $state = $_GET['state'] ?? 'off';
        if (!in_array($state, ['off', 'track', 'context'])) {
            $state = 'off';
        }
        $deviceParam = isset($_GET['device_id']) ? '&device_id=' . urlencode($_GET['device_id']) : '';
        echo json_encode(spotifyPut('/me/player/repeat?state=' . $state . $deviceParam));
        break;
        
    case 'queue-add':
        $uri = $_GET['uri'] ?? '';
        if (empty($uri)) {
            echo json_encode(['error' => 'missing_uri', 'message' => 'Track URI required']);
            exit;
        }
        $deviceParam = isset($_GET['device_id']) ? '&device_id=' . urlencode($_GET['device_id']) : '';
        echo json_encode(spotifyPost('/me/player/queue?uri=' . urlencode($uri) . $deviceParam));
        break;
        
    case 'transfer':
        $deviceId = $_GET['device_id'] ?? '';
        if (empty($deviceId)) {
            echo json_encode(['error' => 'missing_device', 'message' => 'Device ID required']);
            exit;
        }
        echo json_encode(spotifyPut('/me/player', ['device_ids' => [$deviceId], 'play' => true]));
        break;
        
    case 'status':
        $accessToken = getAccessToken();
        $tokenInfo = [];
        if (file_exists(SPOTIFY_TOKEN_FILE)) {
            $tokens = json_decode(file_get_contents(SPOTIFY_TOKEN_FILE), true);
            $tokenInfo = [
                'has_token' => !empty($tokens['access_token']),
                'has_refresh' => !empty($tokens['refresh_token']),
                'expires_at' => $tokens['expires_at'] ?? 0,
                'expired' => time() >= ($tokens['expires_at'] ?? 0),
                'scopes' => $tokens['scopes'] ?? 'unknown'
            ];
        }
        echo json_encode([
            'connected' => $accessToken !== null,
            'message' => $accessToken ? 'Spotify connected' : 'Spotify not connected',
            'token_info' => $tokenInfo
        ]);
        break;
        
    case 'test':
        // Test endpoint to debug
        $results = [
            'token_file_exists' => file_exists(SPOTIFY_TOKEN_FILE),
            'access_token' => getAccessToken() ? 'present' : 'missing'
        ];
        
        // Test getting player state
        $playerState = spotifyGet('/me/player');
        $results['player_state'] = $playerState;
        
        // Test a simple control
        $pauseResult = spotifyPut('/me/player/pause');
        $results['pause_test'] = $pauseResult;
        
        echo json_encode($results, JSON_PRETTY_PRINT);
        break;
        
    default:
        echo json_encode(['error' => 'invalid_action', 'message' => 'Unknown action']);
}

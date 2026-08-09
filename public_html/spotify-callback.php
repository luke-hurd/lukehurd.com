<?php
/**
 * Spotify OAuth Callback Handler
 * 
 * Visit this page to authorize (one-time setup):
 * https://www.lukehurd.com/spotify-callback.php?action=auth
 */

require_once 'spotify-config.php';

// Start authorization flow
if (isset($_GET['action']) && $_GET['action'] === 'auth') {
    // Full scopes for playback control
    $scopes = implode(' ', [
        'user-read-currently-playing',
        'user-read-playback-state',
        'user-modify-playback-state',
        'user-read-recently-played'
    ]);
    
    $state = bin2hex(random_bytes(16));
    
    // Store state for verification
    session_start();
    $_SESSION['spotify_state'] = $state;
    
    $authUrl = 'https://accounts.spotify.com/authorize?' . http_build_query([
        'response_type' => 'code',
        'client_id' => SPOTIFY_CLIENT_ID,
        'scope' => $scopes,
        'redirect_uri' => SPOTIFY_REDIRECT_URI,
        'state' => $state,
        'show_dialog' => 'true'
    ]);
    
    header('Location: ' . $authUrl);
    exit;
}

// Handle callback from Spotify
if (isset($_GET['code'])) {
    session_start();
    
    // Verify state
    if (!isset($_GET['state']) || $_GET['state'] !== ($_SESSION['spotify_state'] ?? '')) {
        die('State mismatch. Possible CSRF attack.');
    }
    
    $code = $_GET['code'];
    
    // Exchange code for tokens
    $tokenData = [
        'grant_type' => 'authorization_code',
        'code' => $code,
        'redirect_uri' => SPOTIFY_REDIRECT_URI
    ];
    
    $ch = curl_init('https://accounts.spotify.com/api/token');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query($tokenData),
        CURLOPT_HTTPHEADER => [
            'Authorization: Basic ' . base64_encode(SPOTIFY_CLIENT_ID . ':' . SPOTIFY_CLIENT_SECRET),
            'Content-Type: application/x-www-form-urlencoded'
        ]
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode !== 200) {
        die('Token exchange failed: ' . $response);
    }
    
    $tokens = json_decode($response, true);
    
    // Store tokens with expiry time
    $tokenStore = [
        'access_token' => $tokens['access_token'],
        'refresh_token' => $tokens['refresh_token'],
        'expires_at' => time() + $tokens['expires_in'] - 60,
        'scopes' => $scopes
    ];
    
    file_put_contents(SPOTIFY_TOKEN_FILE, json_encode($tokenStore, JSON_PRETTY_PRINT));
    
    echo '<!DOCTYPE html>
<html>
<head>
    <title>Spotify Connected</title>
    <style>
        body { font-family: monospace; background: #0a0a0a; color: #33ff33; padding: 40px; }
        .success { font-size: 24px; margin-bottom: 20px; }
        a { color: #33ff33; }
        .scopes { color: #1DB954; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="success">Spotify Connected Successfully!</div>
    <p>Your Spotify account is now linked with full playback control.</p>
    <div class="scopes">
        <strong>Permissions granted:</strong><br>
        - Read currently playing<br>
        - Read playback state<br>
        - Control playback (play/pause/skip/volume/queue)<br>
        - Read recently played
    </div>
    <p><a href="/">Return to terminal</a></p>
</body>
</html>';
    exit;
}

// Handle errors
if (isset($_GET['error'])) {
    die('Spotify authorization error: ' . htmlspecialchars($_GET['error']));
}

// Default: show auth link
echo '<!DOCTYPE html>
<html>
<head>
    <title>Spotify Authorization</title>
    <style>
        body { font-family: monospace; background: #0a0a0a; color: #33ff33; padding: 40px; }
        a { color: #33ff33; font-size: 20px; }
        .warning { color: #f4b400; margin: 20px 0; }
    </style>
</head>
<body>
    <h1>Spotify Authorization Required</h1>
    <p>Click below to connect your Spotify account:</p>
    <p><a href="?action=auth">Connect Spotify Account</a></p>
    <div class="warning">
        <strong>Note:</strong> This will grant visitors the ability to control your Spotify playback!
    </div>
</body>
</html>';

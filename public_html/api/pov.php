<?php
/**
 * POV Photo API
 * 
 * POST: Upload a new POV photo from Luke's Meta glasses
 * GET: Retrieve the latest POV photo metadata
 * 
 * Authentication: X-API-Key header (same as livedata.php)
 */

header('Content-Type: application/json');

// CORS for lukehurd.com
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (strpos($origin, 'lukehurd.com') !== false || $origin === 'http://localhost') {
    header('Access-Control-Allow-Origin: ' . $origin);
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-API-Key');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Configuration - must match livedata.php and iOS Config.swift
$API_KEY = 'lh_live_' . hash('sha256', 'lukehurd_biometrics_2024');
$POV_DIR = __DIR__ . '/pov/';
$POV_METADATA_FILE = __DIR__ . '/pov_metadata.json';
$MAX_PHOTOS = 10; // Keep last 10 photos

// Ensure POV directory exists
if (!is_dir($POV_DIR)) {
    mkdir($POV_DIR, 0755, true);
}

/**
 * GET: Return latest POV photo metadata
 */
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (file_exists($POV_METADATA_FILE)) {
        $metadata = json_decode(file_get_contents($POV_METADATA_FILE), true);
        
        // Add age calculation
        if (isset($metadata['timestamp'])) {
            $timestamp = strtotime($metadata['timestamp']);
            $metadata['age'] = time() - $timestamp;
            $metadata['fresh'] = $metadata['age'] < 300; // Fresh if < 5 minutes old
        }
        
        echo json_encode($metadata);
    } else {
        echo json_encode([
            'error' => false,
            'hasPhoto' => false,
            'message' => 'No POV photo available'
        ]);
    }
    exit;
}

/**
 * POST: Upload new POV photo
 */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Validate API key
    $providedKey = $_SERVER['HTTP_X_API_KEY'] ?? '';
    if ($providedKey !== $API_KEY) {
        http_response_code(401);
        echo json_encode(['error' => true, 'message' => 'Invalid API key']);
        exit;
    }
    
    // Get image data from various sources
    $imageData = null;
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    
    // Method 1: Raw image data (Content-Type: image/jpeg or image/png)
    if (strpos($contentType, 'image/') === 0) {
        $imageData = file_get_contents('php://input');
    }
    // Method 2: Form file upload
    elseif (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
        $imageData = file_get_contents($_FILES['photo']['tmp_name']);
    }
    // Method 3: Base64 in JSON body
    else {
        $input = json_decode(file_get_contents('php://input'), true);
        if (isset($input['photo_base64'])) {
            $imageData = base64_decode($input['photo_base64']);
        }
    }
    
    if (!$imageData || strlen($imageData) < 100) {
        http_response_code(400);
        echo json_encode(['error' => true, 'message' => 'No valid photo data provided']);
        exit;
    }
    
    // Validate it's actually an image
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mimeType = $finfo->buffer($imageData);
    
    if (!in_array($mimeType, ['image/jpeg', 'image/png', 'image/webp'])) {
        http_response_code(400);
        echo json_encode(['error' => true, 'message' => 'Invalid image type: ' . $mimeType]);
        exit;
    }
    
    // Generate filename with timestamp
    $timestamp = date('Y-m-d_H-i-s');
    $extension = $mimeType === 'image/png' ? 'png' : ($mimeType === 'image/webp' ? 'webp' : 'jpg');
    $filename = "pov_{$timestamp}.{$extension}";
    $filepath = $POV_DIR . $filename;
    
    // Save the photo
    if (file_put_contents($filepath, $imageData) === false) {
        http_response_code(500);
        echo json_encode(['error' => true, 'message' => 'Failed to save photo']);
        exit;
    }
    
    // Get image dimensions
    $imageInfo = getimagesizefromstring($imageData);
    $width = $imageInfo[0] ?? 0;
    $height = $imageInfo[1] ?? 0;
    
    // Update metadata
    $metadata = [
        'error' => false,
        'hasPhoto' => true,
        'filename' => $filename,
        'url' => '/api/pov/' . $filename,
        'timestamp' => date('c'),
        'width' => $width,
        'height' => $height,
        'size' => strlen($imageData),
        'source' => $_POST['source'] ?? $input['source'] ?? 'glasses'
    ];
    
    file_put_contents($POV_METADATA_FILE, json_encode($metadata, JSON_PRETTY_PRINT));
    
    // Clean up old photos (keep only last N)
    $photos = glob($POV_DIR . 'pov_*.{jpg,png,webp}', GLOB_BRACE);
    if (count($photos) > $MAX_PHOTOS) {
        usort($photos, function($a, $b) {
            return filemtime($a) - filemtime($b);
        });
        
        $toDelete = array_slice($photos, 0, count($photos) - $MAX_PHOTOS);
        foreach ($toDelete as $oldPhoto) {
            unlink($oldPhoto);
        }
    }
    
    echo json_encode([
        'error' => false,
        'success' => true,
        'message' => 'Photo uploaded successfully',
        'photo' => $metadata
    ]);
    exit;
}

// Invalid method
http_response_code(405);
echo json_encode(['error' => true, 'message' => 'Method not allowed']);

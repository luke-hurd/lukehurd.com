<?php
// api/nutrition.php
// Proxies requests to CalorieNinjas to keep API key hidden from client

header('Content-Type: application/json');

// ---------------------------------------------------------
// CONFIGURATION
// ---------------------------------------------------------
// TODO: Replace this with your actual API Key from calorieninjas.com
$API_KEY = "2SIfq9hCtQFulQdA//YqHg==k0kYk3dF1XvwIcu2"; 
// ---------------------------------------------------------

// Helper: respond with JSON error
function respond_error($code, $message) {
    http_response_code($code);
    echo json_encode(["error" => $message]);
    exit;
}

// If an image is uploaded, proxy to imagetextnutrition
if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty($_FILES)) {
    // Use the api. host for image OCR (per working fallback)
    $imageUrl = "https://api.calorieninjas.com/v1/imagetextnutrition";

    // Accept either "media" (our client) or "file" (API sample) field names
    $fileKey = null;
    if (isset($_FILES['media'])) {
        $fileKey = 'media';
    } else if (isset($_FILES['file'])) {
        $fileKey = 'file';
    }

    if ($fileKey === null) {
        respond_error(400, "Missing image file (media/file)");
    }

    $tmpPath = $_FILES[$fileKey]['tmp_name'] ?? null;
    $origName = $_FILES[$fileKey]['name'] ?? 'upload.jpg';
    if (!$tmpPath || !file_exists($tmpPath)) {
        respond_error(400, "Invalid uploaded file");
    }

    $mime = mime_content_type($tmpPath) ?: 'image/jpeg';
    $cfile = new CURLFile($tmpPath, $mime, $origName);
    $postFields = ['file' => $cfile];

    $ch = curl_init($imageUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "X-Api-Key: $API_KEY"
    ]);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postFields);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlErr = curl_errno($ch) ? curl_error($ch) : null;
    curl_close($ch);

    if ($curlErr) {
        respond_error(500, "Curl error: " . $curlErr);
    }

    http_response_code($httpCode);
    echo $response ?: json_encode(["error" => "Upstream returned $httpCode"]);
    exit;
}

// Otherwise, expect text query
if (isset($_GET['query'])) {
    $query = $_GET['query'];
    $url = "https://api.calorieninjas.com/v1/nutrition?query=" . urlencode($query);

    // Initialize cURL
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "X-Api-Key: $API_KEY"
    ]);

    // Execute
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    if (curl_errno($ch)) {
        http_response_code(500);
        echo json_encode(["error" => "Curl error: " . curl_error($ch)]);
    } else {
        http_response_code($httpCode);
        echo $response;
    }

    curl_close($ch);
    exit;
}

http_response_code(400);
echo json_encode(["error" => "Missing 'query' parameter or image upload"]);
?>

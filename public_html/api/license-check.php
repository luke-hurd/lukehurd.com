<?php
/**
 * AJAX endpoint: look up (or create) a license for a Stripe checkout session.
 * Used by success.php to poll until the license is ready.
 *
 * GET /api/license-check.php?session_id=cs_xxx
 * Returns JSON: { "status": "found"|"created"|"pending"|"error", "key": "..." }
 */

require_once __DIR__ . '/talktrack-config.php';

header('Content-Type: application/json; charset=utf-8');

$config = getTalktrackConfig();

if (empty($config['STRIPE_SECRET_KEY']) || empty($config['KEYGEN_API_TOKEN'])) {
    echo json_encode(['status' => 'error', 'message' => 'Server misconfigured']);
    exit;
}

$sessionId = trim($_GET['session_id'] ?? '');
if (empty($sessionId) || !str_starts_with($sessionId, 'cs_')) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid session']);
    exit;
}

// Check if license already exists
$license = findLicenseBySession($config, $sessionId);
if ($license) {
    echo json_encode(['status' => 'found', 'key' => $license['attributes']['key']]);
    exit;
}

// Not found yet — verify Stripe session is paid, then create as fallback
$session = getStripeSession($sessionId, $config['STRIPE_SECRET_KEY']);
if (!$session || ($session['payment_status'] ?? '') !== 'paid') {
    echo json_encode(['status' => 'pending']);
    exit;
}

$email = $session['customer_details']['email'] ?? $session['customer_email'] ?? '';
if (empty($email)) {
    echo json_encode(['status' => 'error', 'message' => 'No email in session']);
    exit;
}

$licenseKey = createKeygenLicense($config, $email, $sessionId);
if ($licenseKey) {
    sendLicenseEmail($email, $licenseKey);
    echo json_encode(['status' => 'created', 'key' => $licenseKey]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to create license']);
}

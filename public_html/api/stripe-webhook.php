<?php
/**
 * Stripe webhook handler for talktrack license fulfillment.
 * Receives checkout.session.completed, creates Keygen license, idempotent.
 *
 * Stripe webhook URL: https://www.lukehurd.com/api/stripe-webhook.php
 * Required: PHP 7.4+ with json, curl extensions
 */

require_once __DIR__ . '/talktrack-config.php';

$config = getTalktrackConfig();

if (empty($config['STRIPE_WEBHOOK_SECRET']) || empty($config['KEYGEN_API_TOKEN'])) {
    error_log('Stripe webhook: missing STRIPE_WEBHOOK_SECRET or KEYGEN_API_TOKEN');
    http_response_code(500);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit;
}

$payload = file_get_contents('php://input');
$sigHeader = $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '';

if (empty($payload) || empty($sigHeader)) {
    http_response_code(400);
    exit;
}

if (!verifyStripeSignature($payload, $sigHeader, $config['STRIPE_WEBHOOK_SECRET'])) {
    http_response_code(400);
    exit;
}

$event = json_decode($payload, true);
if (!$event || ($event['type'] ?? '') !== 'checkout.session.completed') {
    http_response_code(200);
    exit;
}

$session = $event['data']['object'] ?? null;
if (!$session) {
    http_response_code(400);
    exit;
}

$customerEmail = $session['customer_details']['email'] ?? $session['customer_email'] ?? null;
if (empty($customerEmail)) {
    error_log('Stripe webhook: no email in session ' . ($session['id'] ?? 'unknown'));
    http_response_code(400);
    exit;
}

$sessionId = $session['id'] ?? '';

// Idempotency: skip if license already exists for this checkout session
if (findLicenseBySession($config, $sessionId)) {
    http_response_code(200);
    exit;
}

$licenseKey = createKeygenLicense($config, $customerEmail, $sessionId);

if ($licenseKey) {
    sendLicenseEmail($customerEmail, $licenseKey);
    http_response_code(200);
} else {
    http_response_code(500);
}

// --- Stripe signature verification (webhook-only) ---

function verifyStripeSignature(string $payload, string $sigHeader, string $secret): bool {
    $parts = [];
    foreach (explode(',', $sigHeader) as $elem) {
        $kv = explode('=', $elem, 2);
        $parts[trim($kv[0])] = $kv[1] ?? '';
    }
    $timestamp = $parts['t'] ?? '';
    $signature = $parts['v1'] ?? '';

    if (empty($timestamp) || empty($signature)) {
        return false;
    }

    if (abs(time() - (int)$timestamp) > 300) {
        return false;
    }

    $signedPayload = $timestamp . '.' . $payload;
    $expected = hash_hmac('sha256', $signedPayload, $secret);

    return hash_equals($expected, $signature);
}

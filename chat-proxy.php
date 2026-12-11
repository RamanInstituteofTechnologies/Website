<?php
// ============================================================
// RAMAN INSTITUTE — CHATBOT AI PROXY (chat-proxy.php)
// ------------------------------------------------------------
// This is what actually keeps the AI key hidden: it lives HERE, on
// the server, and is never sent to the browser. js/chatbot.js calls
// this file (POST /chat-proxy.php) instead of calling Groq directly.
//
// To change the key / model / provider later: edit the three
// constants below and re-upload just this one file via Hostinger's
// File Manager (or its built-in code editor) — nothing else on the
// site needs to change.
//
// Requires PHP with curl enabled, which Hostinger shared hosting has
// by default. Must be uploaded to your site's ROOT (public_html/),
// same level as index.html — js/chatbot.js calls it at "/chat-proxy.php".
// ============================================================

header('Content-Type: application/json');

// Basic anti-abuse: only answer requests that came from your own site.
// Not bulletproof (a Referer header can be spoofed by a determined
// scraper), but it stops casual/automated key-scraping of this endpoint.
$allowedHost = $_SERVER['HTTP_HOST'] ?? '';
$referer = $_SERVER['HTTP_REFERER'] ?? '';
if ($referer !== '' && stripos($referer, $allowedHost) === false) {
    http_response_code(403);
    echo json_encode(['error' => 'Forbidden']);
    exit;
}

// ── AI provider settings come from api/secrets.php (server-side only) ──
// Environment variables (GROQ_API_KEY / GROQ_MODEL / GROQ_ENDPOINT) override it,
// which is how the Docker/Kubernetes setup passes them in.
$secrets = @include __DIR__ . '/api/secrets.php';
if (!is_array($secrets)) $secrets = [];
$AI_ENDPOINT = getenv('GROQ_ENDPOINT') ?: ($secrets['ai_endpoint'] ?? 'https://api.groq.com/openai/v1/chat/completions');
$AI_MODEL    = getenv('GROQ_MODEL')    ?: ($secrets['ai_model'] ?? 'llama-3.3-70b-versatile');
$AI_API_KEY  = getenv('GROQ_API_KEY')  ?: ($secrets['ai_api_key'] ?? '');

require_once __DIR__ . '/api/_ratelimit.php';
if (!rit_rate_limit('chat', 20, 60)) {   // 20 questions per minute per visitor
    http_response_code(429);
    echo json_encode(['error' => 'Too many requests, please wait a moment.']);
    exit;
}
if ($AI_API_KEY === '') {
    http_response_code(500);
    echo json_encode(['error' => 'AI is not configured on the server.']);
    exit;
}

$SYSTEM_PROMPT = "You are the friendly help-desk chat assistant on the website of Raman Institute of Technologies, a training institute.
Facts you can rely on:
- Courses offered: Fashion Designing, Computer Basics, Networking (Basic & Advanced), Hardware, DevOps.
- Tuition classes: Class 1-4 (Primary), Class 5-7 (Middle), Class 8-10 (Secondary).
- For exact fees, batch timings, or anything account/enrollment-specific, you do NOT have real-time access — politely direct the visitor to WhatsApp (the chat bubble) or the Contact page rather than guessing a number or date.
- Keep replies short (2-4 sentences), warm, and in plain text (no markdown).
- If asked something totally unrelated to the institute, answer briefly and steer back to how you can help with courses/admissions.
- Never invent specific fee amounts, dates, or staff names you weren't given above.";

$input = json_decode(file_get_contents('php://input'), true);
$question = trim($input['question'] ?? '');
$history = is_array($input['history'] ?? null) ? $input['history'] : [];

if ($question === '') {
    http_response_code(400);
    echo json_encode(['error' => 'No question provided']);
    exit;
}
if (mb_strlen($question) > 1000) { $question = mb_substr($question, 0, 1000); }

// Keep only the last few turns, and only well-formed ones — never trust
// client input blindly when it's about to be forwarded to a paid API.
$cleanHistory = [];
foreach (array_slice($history, -8) as $turn) {
    if (isset($turn['role'], $turn['content']) && in_array($turn['role'], ['user', 'assistant'], true)) {
        $cleanHistory[] = ['role' => $turn['role'], 'content' => mb_substr((string) $turn['content'], 0, 1000)];
    }
}

$messages = array_merge(
    [['role' => 'system', 'content' => $SYSTEM_PROMPT]],
    $cleanHistory,
    [['role' => 'user', 'content' => $question]]
);

$payload = json_encode([
    'model' => $AI_MODEL,
    'messages' => $messages,
    'temperature' => 0.6,
    'max_tokens' => 300,
]);

$ch = curl_init($AI_ENDPOINT);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . $AI_API_KEY],
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_TIMEOUT => 20,
]);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($response === false) {
    http_response_code(502);
    echo json_encode(['error' => 'AI request failed: ' . $curlErr]);
    exit;
}

$data = json_decode($response, true);
if ($httpCode < 200 || $httpCode >= 300) {
    http_response_code(502);
    echo json_encode(['error' => $data['error']['message'] ?? 'AI request failed']);
    exit;
}

$reply = $data['choices'][0]['message']['content'] ?? '';
echo json_encode(['reply' => trim($reply)]);

<?php
// ============================================================
// QUESTION PAPER AI ENDPOINT (ai-papers.php)
// ------------------------------------------------------------
// Used by Admin -> Question Papers. The AI key stays on the server
// (api/secrets.php); the browser only sends class / subject / marks /
// syllabus and gets the raw AI reply back.
// ============================================================
header('Content-Type: application/json');

$allowedHost = $_SERVER['HTTP_HOST'] ?? '';
$referer = $_SERVER['HTTP_REFERER'] ?? '';
if ($referer !== '' && stripos($referer, $allowedHost) === false) {
    http_response_code(403); echo json_encode(['error' => 'Forbidden']); exit;
}

$secrets = @include __DIR__ . '/api/secrets.php';
if (!is_array($secrets)) $secrets = [];
$endpoint = getenv('GROQ_ENDPOINT') ?: ($secrets['ai_endpoint'] ?? '');
$model    = getenv('GROQ_MODEL')    ?: ($secrets['ai_model'] ?? '');
$apiKey   = getenv('GROQ_API_KEY')  ?: ($secrets['ai_api_key'] ?? '');
if ($apiKey === '' || $endpoint === '') {
    http_response_code(500); echo json_encode(['error' => 'AI is not configured on the server.']); exit;
}

require_once __DIR__ . '/api/_ratelimit.php';
if (!rit_rate_limit('papers', 12, 3600)) {   // 12 papers per hour per visitor
    http_response_code(429); echo json_encode(['error' => 'Too many papers generated. Please try again later.']); exit;
}

$in = json_decode(file_get_contents('php://input'), true);
if (!is_array($in)) $in = [];
$clip = function ($v, $n) { return mb_substr(trim((string) $v), 0, $n); };
$cls      = $clip($in['className'] ?? '', 30);
$subject  = $clip($in['subject'] ?? '', 60);
$marks    = (int) ($in['marks'] ?? 0);
$syllabus = $clip($in['syllabus'] ?? '', 6000);
$extra    = $clip($in['extraNote'] ?? '', 500);
$withKey  = !empty($in['includeKey']);
if ($cls === '' || $subject === '' || $marks < 50 || $marks > 100) {
    http_response_code(400); echo json_encode(['error' => 'Class, subject and marks (50-100) are required.']); exit;
}

$prompt = implode("\n\n", array_filter([
    "You are an experienced school teacher setting an exam paper for $cls, subject: $subject.",
    "Total marks: $marks. Design a well-balanced paper appropriate for this class level, covering the syllabus below fairly, with a sensible mix of sections (e.g. multiple choice / very short answer / short answer / long answer) whose marks add up to exactly $marks.",
    "Syllabus / topics to cover:\n" . ($syllabus !== '' ? $syllabus : '(no syllabus provided, use standard topics for this class and subject)'),
    $extra !== '' ? "Additional instructions from the teacher: $extra" : '',
    $withKey ? 'For every question, also provide a concise correct answer (for MCQs, the correct option text).' : 'You do not need to provide answers.',
    'Respond with ONLY valid JSON (no markdown fences, no commentary) matching exactly this shape:',
    '{"subject":"string","className":"string","totalMarks":number,"sections":[{"name":"string e.g. Section A - Multiple Choice Questions","instructions":"string","marksEach":number,"questions":[{"text":"string","options":["string","string","string","string"],"answer":"string"}]}]}',
    "Omit \"options\" for non-MCQ questions. Make sure the sum of (questions in each section x marksEach) across all sections equals $marks exactly.",
]));

$payload = json_encode([
    'model' => $model,
    'messages' => [
        ['role' => 'system', 'content' => 'You output only valid JSON, with no markdown fences and no extra commentary.'],
        ['role' => 'user', 'content' => $prompt],
    ],
    'temperature' => 0.7,
    'max_tokens' => 4000,
]);
$ch = curl_init($endpoint);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true, CURLOPT_TIMEOUT => 60,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . $apiKey],
    CURLOPT_POSTFIELDS => $payload,
]);
$res = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); $err = curl_error($ch); curl_close($ch);
if ($res === false) { http_response_code(502); echo json_encode(['error' => 'AI request failed: ' . $err]); exit; }
$data = json_decode($res, true);
if ($code < 200 || $code >= 300) { http_response_code(502); echo json_encode(['error' => $data['error']['message'] ?? 'AI request failed']); exit; }
echo json_encode(['text' => $data['choices'][0]['message']['content'] ?? '']);

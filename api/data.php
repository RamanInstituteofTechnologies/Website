<?php
// ============================================================
// RAMAN INSTITUTE — SHARED DATABASE API (api/data.php)
// ------------------------------------------------------------
// This is what makes "everything hosted on Hostinger, syncing
// everywhere" work: it's a small JSON API backed by the MySQL
// database you create in hPanel (see mysql/schema.sql), and
// js/db.js's cloud sync layer talks to it automatically once
// js/cloud-config.js points at it (already set up by default —
// see that file).
//
// You do not need to understand this file to use the site — fill
// in api/db-config.php with your database credentials, run
// mysql/schema.sql once, and this starts working. Full walkthrough
// in SETUP-GUIDE-HOSTINGER-AND-DATABASE.md.
// ============================================================

header('Content-Type: application/json');

// Basic anti-abuse: only accept requests that came from your own site.
// Not bulletproof (a Referer header can be spoofed), but it stops
// casual/automated scraping of this endpoint.
$allowedHost = $_SERVER['HTTP_HOST'] ?? '';
$referer = $_SERVER['HTTP_REFERER'] ?? '';
if ($referer !== '' && stripos($referer, $allowedHost) === false) {
    http_response_code(403);
    echo json_encode(['error' => 'Forbidden']);
    exit;
}

$config = require __DIR__ . '/db-config.php';

try {
    $pdo = new PDO(
        "mysql:host={$config['host']};dbname={$config['name']};charset=utf8mb4",
        $config['user'],
        $config['pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed — check api/db-config.php. (' . $e->getMessage() . ')']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) $input = [];
$action = $input['action'] ?? '';

// The full list of collections the site knows about — kept in sync
// with KNOWN_TABLES in js/db.js. Used by pullAll to fetch everything
// in one round trip instead of one request per collection.
$KNOWN_TABLES = ['students','attendance','gallery','alumni','courses','news',
    'enquiries','examresults','settings','theme','examQuestions','examUnlocks',
    'examLocks','chatbotQuestions','qpSyllabus','questionPapers'];

// Keys only a logged-in admin may read. Visitors' browsers never receive them.
$PRIVATE_KEYS = ['enquiries', 'chatbotQuestions', 'questionPapers', 'qpSyllabus'];
// Keys visitors may append ONE item to (server validates + caps), never overwrite.
$APPEND_KEYS = ['enquiries', 'chatbotQuestions'];

require_once __DIR__ . '/_ratelimit.php';

// Extra tables (created automatically the first time, so old installs upgrade themselves).
$pdo->exec("CREATE TABLE IF NOT EXISTS rit_data_history (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, `key` VARCHAR(191) NOT NULL, `value` LONGTEXT NOT NULL,
  saved_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX idx_hist_key (`key`, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
$pdo->exec("CREATE TABLE IF NOT EXISTS rit_admin_sessions (
  token_hash CHAR(64) PRIMARY KEY, expires_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

function rit_is_admin($pdo) {
    $t = $_COOKIE['rit_admin'] ?? '';
    if (!preg_match('/^[a-f0-9]{64}$/', $t)) return false;
    $st = $pdo->prepare('SELECT 1 FROM rit_admin_sessions WHERE token_hash = ? AND expires_at > NOW()');
    $st->execute([hash('sha256', $t)]);
    return (bool) $st->fetchColumn();
}
// Never let secrets or private fields ride along inside shared blobs.
function rit_clean($key, $val) {
    if ($key === 'settings' && (is_array($val) || is_object($val))) {
        $val = (array) $val;
        foreach (['aiApiKey','aiEndpoint','aiModel','netlifyToken','buildHook','emailjsPrivateKey'] as $k) unset($val[$k]);
    }
    return $val;
}
$isAdmin = rit_is_admin($pdo);


switch ($action) {

    case 'ping':
        echo json_encode(['ok' => true]);
        break;

    case 'adminLogin': {
        // Verifies the master admin credentials on the SERVER and starts a 12-hour
        // session cookie. This is what unlocks private keys (enquiries, chatbot log...).
        if (!rit_rate_limit('adminlogin', 8, 300)) { http_response_code(429); echo json_encode(['error' => 'Too many attempts. Wait a few minutes.']); break; }
        $sec = @include __DIR__ . '/secrets.php';
        $user = strtolower(trim((string) ($input['username'] ?? '')));
        $pass = strtolower(trim((string) ($input['password'] ?? '')));
        $okUser = isset($sec['admin_username']) && $user === strtolower($sec['admin_username']);
        $okPass = false;
        foreach (($sec['admin_passwords'] ?? []) as $p) { if (hash_equals(strtolower($p), $pass)) $okPass = true; }
        if (!$okUser || !$okPass) { http_response_code(401); echo json_encode(['error' => 'Invalid credentials']); break; }
        $token = bin2hex(random_bytes(32));
        $pdo->prepare('DELETE FROM rit_admin_sessions WHERE expires_at < NOW()')->execute();
        $pdo->prepare('INSERT INTO rit_admin_sessions (token_hash, expires_at) VALUES (?, DATE_ADD(NOW(), INTERVAL 12 HOUR))')->execute([hash('sha256', $token)]);
        $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
        setcookie('rit_admin', $token, ['expires' => time() + 43200, 'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax']);
        echo json_encode(['ok' => true]);
        break;
    }

    case 'adminLogout': {
        if (!empty($_COOKIE['rit_admin'])) $pdo->prepare('DELETE FROM rit_admin_sessions WHERE token_hash = ?')->execute([hash('sha256', $_COOKIE['rit_admin'])]);
        setcookie('rit_admin', '', ['expires' => time() - 3600, 'path' => '/']);
        echo json_encode(['ok' => true]);
        break;
    }

    case 'get': {
        $key = $input['key'] ?? '';
        if (!in_array($key, $KNOWN_TABLES, true)) { http_response_code(400); echo json_encode(['error' => 'Unknown key']); break; }
        if (in_array($key, $PRIVATE_KEYS, true) && !$isAdmin) { echo json_encode(['value' => null]); break; }
        $stmt = $pdo->prepare('SELECT value FROM rit_data WHERE `key` = ?');
        $stmt->execute([$key]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode(['value' => $row ? rit_clean($key, json_decode($row['value'], true)) : null]);
        break;
    }

    case 'pullAll': {
        $keys = array_values(array_filter($KNOWN_TABLES, function ($k) use ($PRIVATE_KEYS, $isAdmin) {
            return $isAdmin || !in_array($k, $PRIVATE_KEYS, true);
        }));
        $placeholders = implode(',', array_fill(0, count($keys), '?'));
        $stmt = $pdo->prepare("SELECT `key`, value FROM rit_data WHERE `key` IN ($placeholders)");
        $stmt->execute($keys);
        $out = [];
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $out[$row['key']] = rit_clean($row['key'], json_decode($row['value'], true));
        }
        echo json_encode(['data' => $out]);
        break;
    }

    case 'set': {
        $key = $input['key'] ?? '';
        $value = array_key_exists('value', $input) ? $input['value'] : null;
        if (!in_array($key, $KNOWN_TABLES, true)) { http_response_code(400); echo json_encode(['error' => 'Unknown key']); break; }
        if (in_array($key, $PRIVATE_KEYS, true) && !$isAdmin) { http_response_code(401); echo json_encode(['error' => 'Admin login required']); break; }
        if (!rit_rate_limit('write', 90, 600)) { http_response_code(429); echo json_encode(['error' => 'Too many saves. Slow down.']); break; }
        $json = json_encode(rit_clean($key, $value));
        if (strlen($json) > 6 * 1024 * 1024) { http_response_code(413); echo json_encode(['error' => 'Data too large']); break; }
        // Keep a recoverable copy of what we are about to overwrite (last 15 per key).
        $old = $pdo->prepare('SELECT value FROM rit_data WHERE `key` = ?'); $old->execute([$key]);
        $prev = $old->fetchColumn();
        if ($prev !== false && $prev !== $json) {
            $pdo->prepare('INSERT INTO rit_data_history (`key`, value) VALUES (?, ?)')->execute([$key, $prev]);
            $pdo->prepare('DELETE FROM rit_data_history WHERE `key` = ? AND id NOT IN (SELECT id FROM (SELECT id FROM rit_data_history WHERE `key` = ? ORDER BY id DESC LIMIT 15) t)')->execute([$key, $key]);
        }
        $stmt = $pdo->prepare('INSERT INTO rit_data (`key`, value) VALUES (?, ?)
            ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = CURRENT_TIMESTAMP');
        $stmt->execute([$key, $json]);
        echo json_encode(['ok' => true]);
        break;
    }

    // Public, append-only: visitors can add ONE validated item (an enquiry or a chatbot
    // question) but can never read or overwrite the list. Safe against blob races too.
    case 'append': {
        $key = $input['key'] ?? '';
        $item = $input['item'] ?? null;
        if (!in_array($key, $APPEND_KEYS, true) || !is_array($item)) { http_response_code(400); echo json_encode(['error' => 'Bad request']); break; }
        if (!rit_rate_limit('append_' . $key, $key === 'enquiries' ? 5 : 40, $key === 'enquiries' ? 3600 : 600)) { http_response_code(429); echo json_encode(['error' => 'Too many submissions. Please try again later.']); break; }
        $clip = function ($v, $n) { return mb_substr(trim(strip_tags((string) $v)), 0, $n); };
        if ($key === 'enquiries') {
            if (!empty($item['website'])) { echo json_encode(['ok' => true]); break; }        // honeypot: silently drop bots
            $clean = ['name' => $clip($item['name'] ?? '', 80), 'phone' => $clip($item['phone'] ?? '', 20),
                      'email' => $clip($item['email'] ?? '', 120), 'course' => $clip($item['course'] ?? '', 120),
                      'message' => $clip($item['message'] ?? '', 1500), 'read' => false,
                      'date' => (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('j/n/Y'),
                      'id' => 'e' . bin2hex(random_bytes(6))];
            if ($clean['name'] === '' || !preg_match('/^[0-9+\-\s]{7,20}$/', $clean['phone'])) { http_response_code(422); echo json_encode(['error' => 'Name and a valid phone number are required.']); break; }
            if ($clean['email'] !== '' && !filter_var($clean['email'], FILTER_VALIDATE_EMAIL)) { http_response_code(422); echo json_encode(['error' => 'Invalid email address.']); break; }
        } else {
            $clean = ['text' => $clip($item['text'] ?? '', 500), 'matched' => !empty($item['matched']),
                      'source' => in_array($item['source'] ?? '', ['ai', 'faq', 'none'], true) ? $item['source'] : 'none',
                      'page' => $clip($item['page'] ?? '', 60), 'time' => gmdate('c')];
            if ($clean['text'] === '') { http_response_code(422); echo json_encode(['error' => 'Empty']); break; }
        }
        $pdo->beginTransaction();
        $st = $pdo->prepare('SELECT value FROM rit_data WHERE `key` = ? FOR UPDATE'); $st->execute([$key]);
        $cur = json_decode((string) $st->fetchColumn(), true);
        if (!is_array($cur)) $cur = [];
        array_unshift($cur, $clean);
        if (count($cur) > 500) $cur = array_slice($cur, 0, 500);
        $pdo->prepare('INSERT INTO rit_data (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value), updated_at = CURRENT_TIMESTAMP')->execute([$key, json_encode($cur)]);
        $pdo->commit();
        echo json_encode(['ok' => true]);
        break;
    }

    // Only exam_results uses true per-row insert/select today (see
    // mysql/schema.sql for why) — everything else goes through get/set.
    case 'insertRow': {
        $table = $input['table'] ?? '';
        $row = $input['row'] ?? [];
        if ($table !== 'exam_results') { http_response_code(400); echo json_encode(['error' => 'Unsupported table']); break; }
        if (!rit_rate_limit('examresult', 30, 600)) { http_response_code(429); echo json_encode(['error' => 'Too many submissions.']); break; }
        $stmt = $pdo->prepare('INSERT INTO exam_results
            (id, roll, name, course_id, course_name, set_id, correct, total, percent, time_taken_sec)
            VALUES (:id, :roll, :name, :course_id, :course_name, :set_id, :correct, :total, :percent, :time_taken_sec)');
        $stmt->execute([
            ':id' => $row['id'] ?? null,
            ':roll' => $row['roll'] ?? '',
            ':name' => $row['name'] ?? null,
            ':course_id' => $row['course_id'] ?? '',
            ':course_name' => $row['course_name'] ?? null,
            ':set_id' => $row['set_id'] ?? null,
            ':correct' => $row['correct'] ?? 0,
            ':total' => $row['total'] ?? 0,
            ':percent' => $row['percent'] ?? 0,
            ':time_taken_sec' => $row['time_taken_sec'] ?? null,
        ]);
        echo json_encode(['ok' => true]);
        break;
    }

    case 'selectRows': {
        $table = $input['table'] ?? '';
        $match = is_array($input['match'] ?? null) ? $input['match'] : [];
        if ($table !== 'exam_results') { http_response_code(400); echo json_encode(['error' => 'Unsupported table']); break; }
        // Whitelist which columns can be filtered on — never build SQL
        // directly from client-supplied keys.
        $allowedCols = ['roll', 'course_id', 'set_id'];
        $where = []; $params = [];
        foreach ($match as $k => $v) {
            if (!in_array($k, $allowedCols, true)) continue;
            $where[] = "`$k` = ?";
            $params[] = $v;
        }
        $sql = 'SELECT * FROM exam_results' . ($where ? ' WHERE ' . implode(' AND ', $where) : '');
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        echo json_encode(['rows' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
        break;
    }

    case 'uploadPhoto': {
        $dataURL = $input['dataURL'] ?? '';
        $pathHint = preg_replace('/[^a-zA-Z0-9_-]/', '', $input['pathHint'] ?? 'img');
        if ($pathHint === '') $pathHint = 'img';
        if (!preg_match('#^data:image/(\w+);base64,(.+)$#', $dataURL, $m)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid image data']);
            break;
        }
        if (!rit_rate_limit('upload', 40, 600)) { http_response_code(429); echo json_encode(['error' => 'Too many uploads.']); break; }
        $bytes = base64_decode($m[2]);
        if ($bytes !== false && strlen($bytes) > 6 * 1024 * 1024) { http_response_code(413); echo json_encode(['error' => 'Image too large']); break; }
        if ($bytes === false) { http_response_code(400); echo json_encode(['error' => 'Could not decode image']); break; }
        $dir = __DIR__ . '/../uploads/photos';
        if (!is_dir($dir)) mkdir($dir, 0775, true);
        $filename = $pathHint . '_' . time() . '_' . random_int(1000, 9999) . '.jpg';
        file_put_contents($dir . '/' . $filename, $bytes);
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $url = $scheme . '://' . $allowedHost . '/uploads/photos/' . $filename;
        echo json_encode(['url' => $url]);
        break;
    }

    default:
        http_response_code(400);
        echo json_encode(['error' => 'Unknown action']);
}

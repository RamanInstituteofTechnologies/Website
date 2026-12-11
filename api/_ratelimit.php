<?php
// Tiny file-based rate limiter (no database needed).
// rit_rate_limit('chat', 20, 60) => allow 20 calls per 60 seconds per visitor IP.
function rit_rate_limit($bucket, $max, $windowSec) {
    $ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $dir = sys_get_temp_dir() . '/rit_rl';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    $file = $dir . '/' . $bucket . '_' . md5($ip);
    $now = time();
    $hits = [];
    if (is_file($file)) {
        $hits = array_filter(array_map('intval', explode(',', (string) @file_get_contents($file))),
            function ($t) use ($now, $windowSec) { return $t > $now - $windowSec; });
    }
    if (count($hits) >= $max) return false;
    $hits[] = $now;
    @file_put_contents($file, implode(',', $hits), LOCK_EX);
    return true;
}

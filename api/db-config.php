<?php
// ============================================================
// RAMAN INSTITUTE — MySQL CONNECTION CONFIG (api/db-config.php)
// ------------------------------------------------------------
// Two ways to configure this, both supported at once:
//
// 1. HOSTINGER (plain file hosting): fill in the four values below
//    directly, from hPanel -> Databases -> MySQL Databases. If you
//    haven't created one yet: click "Create Database", give it a
//    name, and Hostinger auto-creates a matching database user for
//    you — copy all four values it shows you into here.
//
// 2. DOCKER / KUBERNETES: leave the values below as they are — they
//    are only used as a FALLBACK. Set the DB_HOST / DB_NAME / DB_USER
//    / DB_PASS environment variables instead (docker-compose.yml and
//    the k8s/ manifests already do this for you). See
//    DEPLOY-DOCKER-K8S-AWS.md for the full practice walkthrough.
//
// This file stays on the server and is never sent to the browser, so
// it's safe to put real credentials in it (same idea as chat-proxy.php).
// ============================================================

return [
    'host' => getenv('DB_HOST') ?: 'localhost',                    // almost always 'localhost' on Hostinger
    'name' => getenv('DB_NAME') ?: 'u123456789_ritdata',            // your database name (Hostinger prefixes it with u123456789_)
    'user' => getenv('DB_USER') ?: 'u123456789_ritadmin',           // your database user (also prefixed)
    'pass' => getenv('DB_PASS') ?: 'PASTE_YOUR_DB_PASSWORD_HERE',
];

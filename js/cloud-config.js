// ============================================================
//  CLOUD DATABASE CONFIG (optional)
// ------------------------------------------------------------
//  The website works perfectly fine WITHOUT this — data is just
//  cached in each visitor's browser. But that also means an
//  upload on one device won't show up on another.
//
//  This file is already set up so the SAME zip works everywhere:
//    - On a PHP host (Hostinger, etc.): uses your own MySQL database
//      via api/data.php, entirely inside your hosting account.
//    - On a host that can't run PHP (Netlify, GitHub Pages,
//      etc.): automatically detects that on load and switches
//      to the Supabase fallback below instead. Same files, any
//      host, no re-upload needed when you move.
//    - Neither set up yet: falls back to each visitor's local
//      storage, same as having nothing configured at all.
//
//  — Set up your own MySQL on Hostinger (recommended, since that's
//    where this runs) — full walkthrough in
//    SETUP-GUIDE-HOSTINGER-AND-DATABASE.md — short version:
//    1. hPanel -> Databases -> MySQL Databases -> create a database.
//    2. hPanel -> phpMyAdmin -> your database -> SQL tab -> paste and
//       run the contents of /mysql/schema.sql from this zip.
//    3. Open /api/db-config.php and fill in the host/db/user/pass
//       Hostinger gave you in step 1.
//    4. That's it — apiUrl below already points at api/data.php.
//
//  — Set up the Supabase fallback (only needed if you ever host
//    somewhere without PHP) —
//    1. Create a free project at https://supabase.com
//    2. In the Supabase dashboard: SQL Editor -> New query -> paste
//       and run the contents of /supabase/schema.sql from this zip.
//    3. Storage -> New bucket -> name it exactly "photos" -> make it
//       Public. Then bucket -> Policies -> allow public INSERT too.
//    4. Project Settings -> API -> copy the Project URL and the
//       anon/public key, and paste them into fallback below.
// ============================================================
window.RIT_CLOUD = {
  provider: 'mysql',
  apiUrl: '/api/data.php',   // relative to the site root

  fallback: {
    url: 'https://ztqseesxlfexsfoodaqs.supabase.co',       // e.g. 'https://abcd1234.supabase.co'
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp0cXNlZXN4bGZleHNmb29kYXFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1MzQ0MjEsImV4cCI6MjExNDExMDQyMX0.uiOqWy12GffCpyLs1Onu0xdvkerazMBoZWE-qb_i-Es'    // the anon/public key (safe to expose)
  }

  // Prefer Supabase everywhere and skip MySQL entirely? On Hostinger,
  // just delete api/db-config.php's real values (leave placeholders)
  // and this fallback takes over automatically — no other change.
};
/* ROOT FIX incognito 0: on Netlify force Supabase directly; MySQL probe/fallback must not leave a fresh browser on an empty provider. */
try{if(location.hostname.endsWith('netlify.app')&&typeof CLOUD_CONFIG!=='undefined'){CLOUD_CONFIG.provider='supabase';if(CLOUD_CONFIG.fallback){CLOUD_CONFIG.supabaseUrl=CLOUD_CONFIG.fallback.supabaseUrl;CLOUD_CONFIG.supabaseAnonKey=CLOUD_CONFIG.fallback.supabaseAnonKey}window.CLOUD_CONFIG=CLOUD_CONFIG}}catch(e){}
try{if(location.hostname.endsWith('netlify.app')&&window.RIT_CLOUD){window.RIT_CLOUD.provider='supabase';if(window.RIT_CLOUD.fallback){window.RIT_CLOUD.url=window.RIT_CLOUD.fallback.url;window.RIT_CLOUD.anonKey=window.RIT_CLOUD.fallback.anonKey}}}catch(e){}

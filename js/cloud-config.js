// ============================================================
// CLOUD DATABASE CONFIG (optional)
// ------------------------------------------------------------
// The website works perfectly fine WITHOUT any of this — data is
// cached in each visitor's browser. But that means an admin's
// upload on one device won't show up on another device/visitor.
//
// This file is already set up so the SAME zip works on any host:
//   - On a PHP host (Hostinger, etc.): uses your own MySQL database
//     via api/data.php, entirely inside your hosting account.
//   - On a host that can't run PHP (Netlify, GitHub Pages, Vercel,
//     etc.): automatically detects that on first load and switches
//     to the Supabase fallback below instead — no file to edit per
//     host, no re-upload needed when you move hosts.
//   - Neither set up yet: falls back to each visitor's own browser
//     storage, same as having nothing configured at all.
//
// ── Set up your own MySQL on Hostinger (recommended if Hostinger is
//    where this runs) — full walkthrough in
//    SETUP-GUIDE-HOSTINGER-AND-DATABASE.md ──
//   1. hPanel -> Databases -> MySQL Databases -> create a database
//   2. hPanel -> phpMyAdmin -> your database -> SQL tab -> paste &
//      run the contents of /mysql/schema.sql
//   3. Open /api/db-config.php and fill in the host/name/user/pass
//      Hostinger gave you in step 1
//   4. That's it — apiUrl below already points at the right place.
//
// ── Also want it to work on Netlify/GitHub Pages/etc, or don't plan
//    to use Hostinger's MySQL at all? Set up the free Supabase
//    fallback too (~5 minutes) ──
//   1. supabase.com -> free account -> New project
//   2. SQL Editor -> paste & run the contents of /supabase/schema.sql
//   3. Storage -> New bucket -> name it exactly "photos" -> Public ON -> Create
//   4. Project Settings -> API -> copy the Project URL and the anon public key
//   5. Paste both into the `fallback` block below
// ============================================================

window.RIT_CLOUD = {
  provider: 'mysql',
  apiUrl: '/api/data.php',   // relative to your site's root — correct as-is on Hostinger

  fallback: {
    url: '',      // e.g. 'https://xxxxxxxxxxxx.supabase.co'
    anonKey: ''   // e.g. 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }

  // Prefer Supabase as the ONLY/primary database everywhere (skip
  // Hostinger's MySQL entirely)? Replace the whole block above with:
  //   window.RIT_CLOUD = { url: 'https://xxxxxxxxxxxx.supabase.co', anonKey: '...' };
};

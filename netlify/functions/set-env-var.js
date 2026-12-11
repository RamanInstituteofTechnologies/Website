// ============================================================
// SET ENV VAR — serverless function (netlify/functions/set-env-var.js)
// ------------------------------------------------------------
// ⚠️ HIGH-PRIVILEGE FUNCTION — read this before using it.
//
// This lets the Admin GUI set/update ANY environment variable on
// this Netlify site (new API keys, etc.) and trigger a redeploy —
// without ever opening the Netlify dashboard again. It does this
// using a Netlify Personal Access Token (PAT), which is an
// ACCOUNT-WIDE credential: it can manage every site in the
// account, billing, everything — not just this one site's env
// vars. That's a much bigger blast radius than the scoped Build
// Hook used elsewhere in this project (see js admin panel "One-
// Click Redeploy" card), which can only trigger a rebuild and
// nothing else.
//
// This function exists because the site owner explicitly asked
// for this trade-off after being warned about it. If you did not
// explicitly choose this, delete this file and use the Build Hook
// approach instead (SETUP.md §14a) plus manual env var entry in
// the Netlify dashboard for new secrets.
//
// ONE-TIME SETUP (this is the only manual step, ever — everything
// after this is done through the GUI):
//   1. Netlify → User settings → Applications → New access token
//      → copy it
//   2. This site → Site configuration → Environment variables →
//      add THREE variables:
//        NETLIFY_PAT            = the token from step 1
//        NETLIFY_SITE_ID        = this site's API ID (Site
//                                  configuration → General → Site
//                                  details → shows "Site ID")
//        ADMIN_ACTION_SECRET    = any password you make up yourself
//                                  (this is NOT a Netlify value —
//                                  you invent it; it's a shared
//                                  secret between this function and
//                                  the admin GUI so random internet
//                                  traffic can't use this endpoint)
//   3. Redeploy once (use the Build Hook button, or push a commit)
//   4. In Admin → Settings → Cloud Database → "🔑 Set Any Secret
//      (Advanced)" card, enter that same ADMIN_ACTION_SECRET once
//      — the GUI remembers it in this browser from then on.
//
// After that one-time setup, every future key (Anthropic, Fast2SMS,
// Supabase, EmailJS, anything) can be typed into that same GUI card
// and takes effect automatically, redeploy included.
// ============================================================

exports.handler = async (event) => {
  const headers = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' };

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const PAT = process.env.NETLIFY_PAT;
  const SITE_ID = process.env.NETLIFY_SITE_ID;
  const ACTION_SECRET = process.env.ADMIN_ACTION_SECRET;

  if (!PAT || !SITE_ID || !ACTION_SECRET) {
    return { statusCode: 200, headers, body: JSON.stringify({ notConfigured: true }) };
  }

  let payload;
  try { payload = JSON.parse(event.body || '{}'); }
  catch (e) { return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid request body' }) }; }

  if (payload.secret !== ACTION_SECRET) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Invalid admin action secret' }) };
  }

  const key = String(payload.key || '').trim();
  const value = String(payload.value || '');
  if (!/^[A-Z][A-Z0-9_]*$/.test(key)) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Key must look like an env var name, e.g. FAST2SMS_API_KEY (letters, numbers, underscores, starting with a letter).' }) };
  }
  if (!value) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Value is required' }) };
  }

  const netlifyHeaders = { Authorization: `Bearer ${PAT}`, 'Content-Type': 'application/json' };

  try {
    // Need the account_id to call the env var API.
    const siteRes = await fetch(`https://api.netlify.com/api/v1/sites/${SITE_ID}`, { headers: netlifyHeaders });
    if (!siteRes.ok) {
      const t = await siteRes.text().catch(() => '');
      return { statusCode: 200, headers, body: JSON.stringify({ ok: false, error: `Could not look up site (check NETLIFY_SITE_ID): ${t}` }) };
    }
    const site = await siteRes.json();
    const accountId = site.account_id || site.account_slug;

    // Create-or-update the variable across all deploy contexts.
    const envRes = await fetch(
      `https://api.netlify.com/api/v1/accounts/${accountId}/env/${encodeURIComponent(key)}?site_id=${SITE_ID}`,
      {
        method: 'PATCH',
        headers: netlifyHeaders,
        body: JSON.stringify({ key, values: [{ value, context: 'all' }] })
      }
    );

    if (!envRes.ok) {
      // If it doesn't exist yet, PATCH 404s — create it instead.
      const createRes = await fetch(
        `https://api.netlify.com/api/v1/accounts/${accountId}/env?site_id=${SITE_ID}`,
        {
          method: 'POST',
          headers: netlifyHeaders,
          body: JSON.stringify({ key, scopes: ['functions', 'builds'], values: [{ value, context: 'all' }] })
        }
      );
      if (!createRes.ok) {
        const t = await createRes.text().catch(() => '');
        return { statusCode: 200, headers, body: JSON.stringify({ ok: false, error: `Failed to set ${key}: ${t}` }) };
      }
    }

    // Trigger a new deploy so the change takes effect.
    const deployRes = await fetch(`https://api.netlify.com/api/v1/sites/${SITE_ID}/builds`, {
      method: 'POST',
      headers: netlifyHeaders
    });
    const deployed = deployRes.ok;

    return { statusCode: 200, headers, body: JSON.stringify({ ok: true, key, deployTriggered: deployed }) };
  } catch (err) {
    console.error('set-env-var error', err);
    return { statusCode: 200, headers, body: JSON.stringify({ ok: false, error: 'Unexpected error, see function logs' }) };
  }
};

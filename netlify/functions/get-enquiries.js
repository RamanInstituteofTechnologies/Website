// ============================================================
// GET ENQUIRIES — serverless function (netlify/functions/get-enquiries.js)
// ------------------------------------------------------------
// Lets the Admin dashboard show every enquiry submitted through the
// Netlify form "contact", from ANY browser or phone.
//
// Uses the same three environment variables as set-env-var.js:
//   NETLIFY_PAT          Netlify personal access token
//   NETLIFY_SITE_ID      this site's Site ID
//   ADMIN_ACTION_SECRET  a password you invent (the admin page asks for it once)
// ============================================================
exports.handler = async (event) => {
  const headers = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };

  const PAT = process.env.NETLIFY_PAT, SITE_ID = process.env.NETLIFY_SITE_ID || process.env.SITE_ID, SECRET = process.env.ADMIN_ACTION_SECRET;
  if (!PAT || !SITE_ID || !SECRET) return { statusCode: 200, headers, body: JSON.stringify({ notConfigured: true }) };

  let payload; try { payload = JSON.parse(event.body || '{}'); } catch (e) { return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid request' }) }; }
  if (payload.secret !== SECRET) return { statusCode: 401, headers, body: JSON.stringify({ error: 'Wrong admin secret' }) };

  const api = (path) => fetch('https://api.netlify.com/api/v1' + path, { headers: { Authorization: 'Bearer ' + PAT } });
  try {
    const fr = await api('/sites/' + SITE_ID + '/forms');
    if (!fr.ok) return { statusCode: 200, headers, body: JSON.stringify({ error: 'Netlify said ' + fr.status + ' when listing forms. Check NETLIFY_PAT and NETLIFY_SITE_ID.' }) };
    const forms = await fr.json();
    const form = forms.find((f) => f.name === 'contact');
    if (!form) return { statusCode: 200, headers, body: JSON.stringify({ enquiries: [], note: 'No "contact" form found yet. Redeploy once with form detection enabled.' }) };
    const sr = await api('/forms/' + form.id + '/submissions?per_page=100');
    if (!sr.ok) return { statusCode: 200, headers, body: JSON.stringify({ error: 'Netlify said ' + sr.status + ' when reading submissions.' }) };
    const subs = await sr.json();
    const enquiries = subs.map((s) => ({
      id: 'nl_' + s.id,
      name: (s.data && s.data.name) || s.name || '',
      phone: (s.data && s.data.phone) || '',
      email: (s.data && s.data.email) || s.email || '',
      course: (s.data && s.data.course) || '',
      message: (s.data && s.data.message) || '',
      date: s.created_at,
      source: 'netlify'
    }));
    return { statusCode: 200, headers, body: JSON.stringify({ enquiries }) };
  } catch (e) {
    return { statusCode: 200, headers, body: JSON.stringify({ error: 'Could not reach Netlify: ' + e.message }) };
  }
};

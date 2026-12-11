// ============================================================
// RAMAN INSTITUTE — CHATBOT AI PROXY, HOST-AGNOSTIC VERSION
// (cloudflare-worker/chat-proxy-worker.js)
// ------------------------------------------------------------
// Does the exact same job as chat-proxy.php (keeps your AI key off
// the browser) but runs on Cloudflare's network instead of your web
// host — so it keeps working no matter where your actual website is
// hosted (Hostinger, Netlify, GitHub Pages, Vercel, anywhere), and
// keeps working even if you move the site to a different host later.
//
// SETUP (free, ~5 minutes):
//   1. cloudflare.com -> sign up (free) -> Workers & Pages -> Create
//      -> "Create Worker"
//   2. Delete the sample code it shows you, paste this whole file in
//   3. Edit the three CONFIG values below (your key, your site's
//      domain, and the model) directly in Cloudflare's editor
//   4. Click Deploy — Cloudflare gives you a URL like
//      https://something.yourname.workers.dev
//   5. Open js/chat-proxy-config.js in this project and set
//      RIT_CHAT_PROXY_URL to that exact URL, then re-upload that one
//      file to your host
//
// To change the key/model later: edit the CONFIG block below,
// directly in the Cloudflare dashboard's editor, and click Deploy
// again — no need to touch your website's files at all.
// ============================================================

// ── CONFIG — edit these three, nothing else needs to change ──
const AI_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const AI_MODEL = 'llama-3.3-70b-versatile';
const AI_API_KEY = 'PASTE_YOUR_KEY_HERE_IN_CLOUDFLARE_EDITOR'; // paste the real key in Cloudflare's editor only, never commit it

// Your site's domain(s) — only requests from these are answered. Add
// every domain/subdomain you actually use (e.g. with and without
// "www."). Setting this to '*' would work from anywhere, including
// someone else's site copying your key's usage — keep it specific.
const ALLOWED_ORIGINS = [
  'https://yourdomain.com',
  'https://www.yourdomain.com'
];

const SYSTEM_PROMPT = `You are the friendly help-desk chat assistant on the website of Raman Institute of Technologies, a training institute.
Facts you can rely on:
- Courses offered: Fashion Designing, Computer Basics, Networking (Basic & Advanced), Hardware, DevOps.
- Tuition classes: Class 1-4 (Primary), Class 5-7 (Middle), Class 8-10 (Secondary).
- For exact fees, batch timings, or anything account/enrollment-specific, you do NOT have real-time access — politely direct the visitor to WhatsApp (the chat bubble) or the Contact page rather than guessing a number or date.
- Keep replies short (2-4 sentences), warm, and in plain text (no markdown).
- If asked something totally unrelated to the institute, answer briefly and steer back to how you can help with courses/admissions.
- Never invent specific fee amounts, dates, or staff names you weren't given above.`;

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };
}

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '';

    // Preflight — the browser sends this automatically before the real
    // POST because this is a cross-origin request (Worker domain !=
    // your site's domain). Just acknowledge it.
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders(origin) });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: corsHeaders(origin) });
    }

    if (!ALLOWED_ORIGINS.includes(origin)) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: corsHeaders(origin) });
    }

    let input;
    try { input = await request.json(); } catch (e) { input = {}; }

    let question = String(input.question || '').trim();
    if (!question) {
      return new Response(JSON.stringify({ error: 'No question provided' }), { status: 400, headers: corsHeaders(origin) });
    }
    if (question.length > 1000) question = question.slice(0, 1000);

    const rawHistory = Array.isArray(input.history) ? input.history : [];
    const cleanHistory = rawHistory.slice(-8)
      .filter(t => t && (t.role === 'user' || t.role === 'assistant') && typeof t.content === 'string')
      .map(t => ({ role: t.role, content: t.content.slice(0, 1000) }));

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...cleanHistory,
      { role: 'user', content: question }
    ];

    try {
      const aiRes = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + AI_API_KEY },
        body: JSON.stringify({ model: AI_MODEL, messages, temperature: 0.6, max_tokens: 300 })
      });
      const data = await aiRes.json();
      if (!aiRes.ok) {
        return new Response(JSON.stringify({ error: (data && data.error && data.error.message) || 'AI request failed' }), { status: 502, headers: corsHeaders(origin) });
      }
      const reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
      return new Response(JSON.stringify({ reply }), { headers: corsHeaders(origin) });
    } catch (e) {
      return new Response(JSON.stringify({ error: 'AI request failed: ' + e.message }), { status: 502, headers: corsHeaders(origin) });
    }
  }
};

// ============================================================
// CHATBOT AI PROXY — HOST-AGNOSTIC FALLBACK (js/chat-proxy-config.js)
// ------------------------------------------------------------
// The chatbot always tries chat-proxy.php first — that works with zero
// setup wherever this site runs on PHP (Hostinger, etc.), no config
// needed here at all.
//
// On a host that can't run PHP (Netlify, GitHub Pages, Vercel...),
// chat-proxy.php can't work — there's nothing to run it. For the SAME
// zip to still give real AI answers there, set up a free Cloudflare
// Worker (~5 minutes) and paste its URL below. The chatbot detects
// automatically which one is actually reachable — no per-host editing
// needed when you move hosts, and nothing breaks if you skip this
// (the chatbot just uses its FAQ list on a host with neither).
//
// Setup: see cloudflare-worker/chat-proxy-worker.js for the full
// walkthrough (Cloudflare dashboard -> Workers & Pages -> Create ->
// paste that file in -> edit its 3 CONFIG lines -> Deploy -> copy the
// https://....workers.dev URL it gives you -> paste it below).
// ============================================================

window.RIT_CHAT_PROXY_FALLBACK_URL = '';   // e.g. 'https://ritchat.yourname.workers.dev'

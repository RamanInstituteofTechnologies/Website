# Setup Guide — Hosting on Hostinger & Database Options

Two direct answers first, then the full step-by-step.

## Does this work on Hostinger?

**Yes.** This is a plain HTML/CSS/JS site — no build step, no Node server
needed to *run* it. Hostinger's shared/business hosting plans serve that
kind of site with zero extra configuration.

Two small PHP pieces run alongside it now: `chat-proxy.php` (keeps the AI
chatbot's key off the browser) and `api/data.php` (the shared database —
see below). Hostinger's shared hosting plans include PHP by default, so
both work out of the box on virtually every Hostinger plan.

## Does this work with "all databases"?

**Short, honest answer: not literally any database with zero code** — but
it now supports a real option that keeps everything inside Hostinger,
which is what most people mean when they ask this:

1. **Local browser storage** — already on, zero setup, but each
   device/browser has its own separate copy of the data.
2. **Your own MySQL database on Hostinger** (recommended, and the
   default) — a real shared database, entirely inside your Hostinger
   account, no third-party service involved. Full setup below.
3. **Supabase** (a free hosted Postgres database) — a separate
   third-party service, if you'd rather use that instead. Also
   supported, setup below.

Both #2 and #3 give you the same result: the same data on every device
and visitor. Pick whichever you prefer — you only need one.

---

## Part 1 — Deploying the site to Hostinger

1. Buy a hosting plan at hostinger.in (any shared/business plan — PHP is
   included by default).
2. In **hPanel → File Manager**, open `public_html`.
3. Delete the default placeholder `index.html` if one's there.
4. Upload the contents of the site zip **directly into** `public_html` —
   not nested in an extra folder. When you're done, `index.html` should
   sit right inside `public_html`, with `pages/`, `css/`, `js/`,
   `images/`, `api/`, `mysql/`, `uploads/`, and `chat-proxy.php`
   alongside it as siblings.
   - If you uploaded a `.zip`, use File Manager's **Extract**, then move
     the extracted contents up one level into `public_html` itself.
5. Visit your domain — the site should load fully, images included,
   since every path is relative.

**Double-check both PHP pieces landed at the root:** `chat-proxy.php` and
the `api/` folder (with `data.php` and `db-config.php` inside it) need
to sit directly in `public_html`, at the same level as `index.html` —
not inside `pages/` or any other subfolder. The site calls them at
`/chat-proxy.php` and `/api/data.php`.

### Quick way to confirm the chatbot's AI is actually working
1. Open your live site, click the 💬 bubble (bottom-left), and ask it
   something like "what courses do you offer?"
2. If you get a real, conversational answer within a couple of seconds —
   it's working.
3. If you instead get one of the canned FAQ answers immediately, the AI
   call failed silently and it fell back to the FAQ list. Check:
   - `chat-proxy.php` is actually at your site's root (see above)
   - Your Hostinger plan has PHP + the `curl` PHP extension enabled
     (default on all plans, but hPanel → Advanced → PHP Configuration
     lets you confirm/enable it if needed)
   - The Groq API key inside `chat-proxy.php` hasn't been revoked/expired

---

## Part 2 — Database setup

### Option A — Local browser storage (already on, zero setup)

The site already stores students, attendance, gallery photos, results,
etc. in **each visitor's own browser**. This is already a working small
database — it just lives inside the browser instead of a separate
database server. Nothing to configure; it's what you get until you
finish Option B or C below.

**The limitation:** an admin upload from your phone won't automatically
show up on your laptop, or for other visitors — each browser has its own
separate copy. Fine for testing; not for "the whole school sees the same
data."

### Option B — Your own MySQL on Hostinger (recommended, and already wired up)

This is the default the site is configured for (`js/cloud-config.js` is
already pointed at it) — you just need to actually create the database
and tell it the credentials. Three steps:

1. **hPanel → Databases → MySQL Databases** → create a new database
   (give it any name). Hostinger auto-creates a matching database user
   and lets you set a password — **copy all of these down** (database
   name, username, password), you'll need them in step 3.
2. **hPanel → phpMyAdmin** → select your new database → **SQL** tab →
   open `mysql/schema.sql` from this project, paste its entire contents
   in → click **Go**. This creates the two tables the site needs.
3. Open `api/db-config.php` (in File Manager, use its built-in code
   editor — right-click the file → Edit) and fill in the four values
   from step 1:
   ```php
   return [
       'host' => 'localhost',
       'name' => 'u123456789_ritdata',
       'user' => 'u123456789_ritadmin',
       'pass' => 'your-actual-password',
   ];
   ```
   Save — no re-upload needed if you edited it directly in File Manager.
4. Open Admin Dashboard → Settings → **Cloud Database** tab → click
   **🔌 Test Connection**. It should say "✅ Connected successfully."

That's it — students, attendance, gallery/alumni photos, results,
courses, news, enquiries, the chatbot question log, question papers,
and settings all now sync through this one database, visible from every
device and to every visitor, all inside your own Hostinger account.

**Photo uploads** are saved as actual files in `/uploads/photos/` on
your hosting (created automatically on first upload) and served as
normal image URLs — no separate storage service needed.

### Option C — Supabase (free hosted Postgres) instead of Hostinger's MySQL

If you'd rather use a separate free service instead of Hostinger's own
database (some people prefer keeping the database provider independent
of the hosting provider):

1. Go to **supabase.com** → create a free account → **New project**.
2. Open **SQL Editor** → paste in the contents of `supabase/schema.sql`
   (included in this project) → **Run**.
3. Go to **Storage** → **New bucket** → name it exactly `photos` →
   toggle **Public bucket** ON → **Create**.
4. Go to **Project Settings → API** → copy the **Project URL** and the
   **anon public** key.
5. Open `js/cloud-config.js` and replace the `window.RIT_CLOUD = {...}`
   block with:
   ```js
   window.RIT_CLOUD = {
     url: 'https://xxxxxxxxxxxx.supabase.co',
     anonKey: 'eyJhbGciOi...'
   };
   ```
6. Save, re-upload `js/cloud-config.js` to Hostinger (File Manager →
   navigate to `js/` → upload/overwrite that one file — no need to
   re-upload the whole site).
7. Admin Dashboard → Settings → **Cloud Database** tab → **🔌 Test
   Connection** → should say "✅ Connected successfully."

**Security note (both B and C):** writes happen directly from the
browser (this site has no separate backend for regular admin actions),
which is fine for a small institute site with no sensitive data (names,
attendance %, course info). Don't store ID numbers or payment details
in these tables.

---

## Part 3 — Want something that keeps working no matter where you host?

Everything above (`chat-proxy.php`, `api/data.php`) is tied to whichever
host runs it — it only works on hosts that support PHP (Hostinger does;
Netlify, for example, does not). If you'd rather have a setup that keeps
working even if you switch hosting providers later, use these two
instead — both are free, and neither cares where your HTML files are
hosted, because the browser talks to them directly over the internet:

- **Database → Supabase** (Option C above). Already fully built into
  this project — just fill in `js/cloud-config.js`. Works identically
  regardless of host.
- **Chatbot's AI key → a Cloudflare Worker** instead of `chat-proxy.php`.
  See `cloudflare-worker/chat-proxy-worker.js` — free, ~5-minute setup:
  1. cloudflare.com → sign up free → **Workers & Pages** → **Create** →
     **Create Worker**
  2. Delete the sample code, paste in the entire contents of
     `cloudflare-worker/chat-proxy-worker.js`
  3. Edit the 3 lines at the top marked `CONFIG` (your Groq key, model,
     and your actual site domain(s) in `ALLOWED_ORIGINS`) right there in
     Cloudflare's editor
  4. Click **Deploy** — you'll get a URL like
     `https://something.yourname.workers.dev`
  5. Open `js/chat-proxy-config.js` in this project and set
     `RIT_CHAT_PROXY_URL` to that exact URL, then re-upload just that
     one file to wherever your site is hosted

With both of those, you could host the actual HTML/CSS/JS files on
Hostinger, Netlify, GitHub Pages, or anywhere else — swap hosts anytime
without breaking the chatbot or the database. `chat-proxy.php` and
`api/data.php` simply go unused if you take this path (fine to leave
them in the zip; they're just extra files sitting there).

---

## Where things live, quick reference

| What | Where |
|---|---|
| Admin login | `pages/admin-login.html` — username `RamanIT` (any case), password `Rit@123#` or `Rit@2668#` (any case) |
| Teacher-only accounts | Admin Dashboard → Admin Users → add with Role = Teacher |
| Chatbot's AI key/model | `chat-proxy.php` (server-side, edit directly on Hostinger) |
| Question Papers' AI key | Admin Dashboard → Settings → 🤖 AI Settings (client-side, admin-only) |
| Shared database — which one to use | `js/cloud-config.js` (defaults to your own Hostinger MySQL) |
| Hostinger MySQL credentials | `api/db-config.php` |
| Hostinger MySQL table setup | `mysql/schema.sql` (run once in phpMyAdmin) |
| Supabase table setup (if used instead) | `supabase/schema.sql` (run once in Supabase SQL Editor) |
| Uploaded gallery/alumni photos (MySQL option) | `/uploads/photos/` on your Hostinger hosting |
| Chatbot FAQ fallback answers | `js/chatbot.js` → the `FAQS` list near the top |
| Which chatbot proxy to use (PHP vs Cloudflare Worker) | `js/chat-proxy-config.js` |
| Host-agnostic chatbot proxy (works on any host) | `cloudflare-worker/chat-proxy-worker.js` |

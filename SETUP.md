# Raman Institute of Technologies — Website Guide

This update fixes the broken photo upload, adds a real optional cloud
database, gives teachers daily attendance + bulk student import + exam
results + weekly parent reports, redesigns the site with a navy & gold
glass look, adds your YouTube/Instagram links everywhere, adds caching
for faster loads, and tightens up admin login security.

## 1. What was actually broken (and is now fixed)

Your gallery photo upload never compressed the image before saving it,
so a normal phone photo (4–8 MB) blew past the browser's ~5–10 MB
storage limit and silently failed to save — that's why uploaded photos
never showed up. Every photo upload (gallery + alumni) now automatically
resizes and compresses images before saving, and you'll get a clear
on-screen warning if a save ever fails instead of it disappearing
silently.

## 2. Admin login & security

**Your login:**
- Username: `RamanIT`
- Password: `Rit@123#` or `Rit@2668#` (either works, any letter case — e.g. `rit@123#`)

This is a real credential now, not a demo — the login page no longer
shows any hint or password on screen. Concrete protections added:

- **Passwords are hashed (SHA-256), never stored as plain text** — even
  looking inside the browser's storage, no one can read the actual
  password.
- **Brute-force lockout:** 5 wrong attempts locks the login for 5 minutes.
- **Sessions expire** after 2 hours, so a logged-in admin panel left open
  on a shared computer doesn't stay open forever.
- Any admin/teacher accounts you add later (Admin Dashboard → Admin
  Users) are hashed the same way.
- Login data is kept out of the shared cloud database (see §4 below), so
  it never ends up somewhere other people's requests could read it.

**Be honest with yourself about the real limit here:** this is a static
website with no server. All of the above raises the bar against casual
snooping, but a technically skilled person could still open their
browser's developer console on the live site and bypass the login
screen directly — there's no server to check them against. If this site
will ever hold information you'd consider sensitive, the one genuinely
secure option is **Supabase Auth** (a real server-verified login) once
you've connected the cloud database in §4 — ask a developer to wire it
up, or ask me and I'll build it.

**Locked out / need to reset?** Open the browser console on the admin
login page and run:
```js
localStorage.removeItem('rit_admin_users'); localStorage.removeItem('rit_admin_session'); localStorage.removeItem('rit_login_fails');
```
then reload — it recreates the RamanIT / Rit@123# login fresh (Rit@2668# also works, either password, any letter case).

## 3. Deploying

Nothing changes about how you deploy — drag-and-drop this whole folder
into Netlify (or push it to the same GitHub repo Netlify is watching),
same as before. Your `_redirects` file is untouched.

## 4. The database — two options

### Option A: Works immediately, zero setup (already on by default)

The site stores students, attendance, gallery/alumni photos, courses,
results, etc. in **each visitor's own browser** (localStorage) — this
already is a small local database, it just lives inside the browser
instead of a separate database program. It's quota-safe now and images
are compressed automatically. Good enough to run the site today.

**Limitation:** an admin upload from your phone won't automatically show
up on your laptop, or for other visitors, since each browser has its
own separate copy.

### Option B: Free shared cloud database (recommended)

This makes photos, attendance, students and results a real shared
database that every device/visitor sees the same data from.

1. Go to **supabase.com** → create a free account → **New project**.
2. Open **SQL Editor** → paste in the contents of `supabase/schema.sql`
   from this project → **Run**.
3. Go to **Storage** → **New bucket** → name it exactly `photos` →
   toggle **Public bucket** ON → Create.
4. Go to **Project Settings → API** → copy the **Project URL** and the
   **anon public** key.
5. Open `js/cloud-config.js` in this project and paste them in:
   ```js
   window.RIT_CLOUD = {
     url: 'https://xxxxxxxxxxxx.supabase.co',
     anonKey: 'eyJhbGciOi...'
   };
   ```
6. Save, redeploy to Netlify. Open the Admin Dashboard → Settings →
   **Cloud Database** tab — it should now say "☁️ Cloud DB Connected".

**Security note:** this uses Supabase's public "anon" key with open
read/write rules — appropriate for a small institute site with no
sensitive data (names, attendance %, course info). Don't store ID
numbers or payment details in these tables.

### Running that same database on your own computer (local testing)

If you (or a developer helping you) want a real database running
**locally on your laptop** — no internet needed, no cloud account
touched — before pushing changes live, Supabase has an official local
dev stack that's a copy of the exact same database:

1. Install **Docker Desktop** (free): docker.com/products/docker-desktop
   — open it once so it's running in the background.
2. Install **Node.js** if you don't have it: nodejs.org
3. In this project folder, open a terminal and run:
   ```
   npx supabase init
   npx supabase start
   ```
   The first run downloads a local Postgres database + a local file
   storage service, entirely on your machine. When it finishes, it
   prints a local `API URL` (usually `http://127.0.0.1:54321`) and an
   `anon key`.
4. Paste those into `js/cloud-config.js` **temporarily**, while testing
   locally:
   ```js
   window.RIT_CLOUD = { url: 'http://127.0.0.1:54321', anonKey: '<the local anon key>' };
   ```
5. Run the site locally with `npm start` (already set up in
   `package.json`) and open it in your browser — it now reads/writes to
   the database running on your own computer.
6. When you're ready to go live again, swap `js/cloud-config.js` back to
   your real Supabase project's URL/key from Option B (or just leave it
   empty to fall back to Option A).
7. Stop the local database anytime with `npx supabase stop`.

This local setup is the same database engine (Postgres) your live site
would use — it's genuinely useful for testing changes safely, but it's
a developer-oriented workflow (needs Docker). For day-to-day running of
the school, Option B (cloud) is what you want live, and Option A
(nothing installed) is what already works today with zero effort.

## 5. New admin features

- **Bulk Import** (sidebar): upload an `.xlsx` or `.csv` file to add many
  students at once. First row = column headers. Recognised columns
  (any order): `roll, name, course, phone, parentphone, email, joindate`.
  Only `roll` and `name` are required. You'll see a preview before
  anything is saved, and duplicate roll numbers are skipped automatically.
- **Exam Results** (sidebar): record marks per student/subject/exam,
  filterable by student.
- **Weekly Reports** (sidebar): pick a student → generates a 7-day
  attendance + recent-results summary. Click **Send via WhatsApp**
  (uses the parent's phone number on file) or **Print / Save PDF**.
  This is a one-click-per-student manual send today; true automated
  weekly sending (e.g. every Sunday night, no admin action needed) is a
  natural next step once the cloud database is connected.
- **Cloud Database status** (Settings → Cloud Database tab): shows
  whether you're synced, with setup steps.

## 6. Caching (why the site will feel faster)

A service worker (`sw.js`) now caches your CSS/JS/logo so repeat visits
load almost instantly, and works even with a flaky connection. Pages
themselves always fetch the freshest version first so your edits show
up immediately; only the static assets are cached.

## 7. Social links

Instagram and YouTube are now linked in the navigation bar and footer
on every page:
- Instagram: https://www.instagram.com/raman_institute_oftechnologies/
- YouTube: https://www.youtube.com/@RITAnkalagi

## 8. Design

The site uses a navy & gold "glass" design language — a floating
frosted navbar, frosted cards on soft colour-mesh backgrounds, layered
depth shadows — matching your RT crest logo's colours, defined in
`css/style.css`.

## 9. Attendance page

The public attendance lookup page (`pages/attendance.html`) is no
longer linked from the navigation menu or footer on any page — it's
not advertised for public browsing anymore. Daily attendance marking
by staff still lives inside the login-protected Admin Dashboard, as
before.

## 10. Roadmap ideas (not built yet, flagged for later)

- Real server-verified admin login via Supabase Auth (see §2)
- Automated weekly report sending (no manual click) once cloud DB is on
- Online exam result portal for parents

## 11. Deploying with Docker, Kubernetes, or AWS

For exact step-by-step commands to run this site in Docker, on a local
Kubernetes cluster, or on AWS (S3+CloudFront or ECS), see
**DEPLOY-DOCKER-K8S-AWS.md** in this same folder. For simpler free
hosting (Netlify, Cloudflare Pages, GitHub Pages) or budget paid
hosting (Hostinger), see the main **README.md** instead.

## 12. Set Any Secret from the GUI (Advanced — account-wide token risk)

Admin → Settings → Cloud Database tab → **"🔑 Set Any Secret
(Advanced)"** card. Once set up, you can type in any new API key
(Anthropic, Fast2SMS, Supabase, EmailJS, anything) directly in the
website's admin panel, and it's saved to Netlify **and** redeployed
automatically — no Netlify dashboard visit needed, ever again, for
any future integration.

**Read this before turning it on.** This works by using a Netlify
Personal Access Token — a credential that can manage **every site
in your Netlify account**, plus billing and account settings, not
just this one site's environment variables. That's a meaningfully
bigger blast radius than the scoped Build Hook approach (which can
only trigger a rebuild, nothing else). If this token ever leaked —
from a compromised browser, a shared computer, malware, anything —
whoever has it controls your whole Netlify account.

If you've decided that trade-off is worth the convenience, here's
the one-time setup (after this, nothing manual is needed again):

1. Netlify → your profile (top right) → **User settings** →
   **Applications** → **New access token** → copy it
2. This site → **Site configuration → Environment variables** →
   add three variables:
   - `NETLIFY_PAT` — the token from step 1
   - `NETLIFY_SITE_ID` — found at Site configuration → General →
     Site details ("Site ID" / API ID)
   - `ADMIN_ACTION_SECRET` — **you invent this yourself**, any
     password-like string. It's not a Netlify value — it's a shared
     secret between the admin GUI and this function so random
     internet traffic can't call it. Don't reuse an existing
     password.
3. Redeploy once (Build Hook button, or push a commit) — this is
   the only manual redeploy you'll ever need for this feature.
4. In the admin GUI card, enter that same `ADMIN_ACTION_SECRET` once
   — this browser remembers it after that (stored only in this
   browser's local storage, never sent anywhere except to your own
   function when you save a new key).

From then on: type a variable name (e.g. `FAST2SMS_API_KEY`) and its
value into the GUI, click Save — it's set on Netlify and a redeploy
is triggered automatically. That's the entire workflow for every
future secret.

**If you'd rather not accept the account-wide token risk**, the
Build Hook approach in §11a plus manually adding each new secret in
Netlify's dashboard the first time gives you 95% of the convenience
with a much smaller blast radius if anything ever leaks. Either
approach is fine — this section exists because it was explicitly
requested with the trade-off understood, not because it's the
recommended default.

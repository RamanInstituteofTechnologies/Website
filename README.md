# Raman Institute of Technologies — Website + Student Exam System

This is a plain HTML/CSS/JavaScript website. There is **no build step** —
no npm install, no compiling. You just need the files served over
`http://` (not opened directly as `file://`, see below) and everything
works, images included.

---

## 📁 What's in this folder

```
index.html              ← Homepage
pages/                  ← All other pages:
                           courses.html, gallery.html, alumni.html,
                           contact.html, attendance.html,
                           admin-login.html, admin-dashboard.html,
                           student-login.html, student-dashboard.html,
                           exam.html, exam-result.html
css/style.css           ← All site styling
js/                     ← All site logic:
                           db.js          — local data storage layer
                           auth.js        — admin login
                           student-auth.js — student login
                           exam-data.js   — 15 courses × question bank
                           exam.js        — exam timer/scoring engine
                           effects3d.js   — 3D tilt & hero animation
                           main.js        — shared page behavior
                           theme.js, cloud-config.js
images/                 ← All gallery/site photos
logo.png                ← Institute logo
```

Everything references images and other pages using **relative paths**
(e.g. `images/photo.jpg`, `pages/courses.html`), so as long as you keep
this folder structure intact — don't rename or move the `images/` or
`pages/` folders — image and page links will keep working wherever you
host it.

---

## 🖥️ How to run it locally

Because the site uses JavaScript and browser storage, double-clicking
`index.html` (which opens it as `file://...`) can cause some things to
silently fail in certain browsers. The safest way is to serve the folder
with a tiny local web server. Pick whichever you have installed:

### Option A — Python (usually already installed on Mac/Linux, and on
most Windows installs too)
1. Open a terminal / Command Prompt.
2. `cd` into this folder (the one containing `index.html`).
3. Run:
   ```
   python3 -m http.server 8000
   ```
   (On Windows, if `python3` isn't recognized, try `python -m http.server 8000`.)
4. Open your browser to **http://localhost:8000**

### Option B — Node.js
1. `cd` into this folder.
2. Run:
   ```
   npx serve .
   ```
3. It prints a local URL (usually **http://localhost:3000**) — open that.

### Option C — VS Code "Live Server" extension
1. Open this folder in VS Code.
2. Install the "Live Server" extension (by Ritwick Dey) if you don't have it.
3. Right-click `index.html` → **Open with Live Server**.

Once running locally, everything works exactly as it will online:
Admin Login, Student Login, taking exams, the gallery, etc.

> **Note on data:** student/admin logins, exam results, attendance, and
> gallery uploads made through the Admin Dashboard are stored in the
> browser's local storage on whichever device/browser you're using —
> that data won't automatically appear on a different computer or
> browser unless cloud sync is turned on (see `js/cloud-config.js`; ask
> me if you'd like this wired up to a real cloud database so every
> device shares the same data).

---

## 📧 Getting enquiries & new registrations emailed to you directly

By default, new contact-form enquiries and student registrations only
show up inside the Admin Dashboard — you'd have to check it manually.
To get a real email the moment one comes in:

1. Set up EmailJS (free, ~10 minutes) — full instructions are at the
   top of `js/emailjs-config.js`. Broadly: sign up at emailjs.com,
   connect your Gmail, create a template, paste the three IDs it gives
   you into that file.
2. In **Admin → Settings → Social & Contact**, set **"Admin Alert
   Email"** to the address you want these notifications sent to (can be
   the institute's Gmail, or your personal one).

Once both are done, you'll get an email automatically whenever someone
submits the contact form, or a student completes self-registration and
is awaiting your approval.

---

## 🔧 Troubleshooting: "I set up Supabase but sync still isn't working"

This is almost always one of a few specific things — check in this order:

1. **Re-run the full `supabase/schema.sql`, even if you ran it before.**
   Earlier versions of this file had a syntax error in the security
   policies (`create policy if not exists`, which isn't valid
   PostgreSQL) — it could silently fail partway through, leaving your
   tables created but with no working read/write permissions. The
   current version fixes this. Copy the **entire current file** into
   Supabase's SQL Editor and run it again — it's safe to re-run.
2. **Use the new "Test Connection" button** — Admin → Settings → Cloud
   Database Status → 🔌 Test Connection. This gives you the *actual*
   error message from Supabase (not just "connected/not connected"),
   which tells you exactly what's wrong.
3. **Double-check `js/cloud-config.js`** — the URL and anon key must
   have no extra spaces, quotes must be intact, and it must be the
   `anon` `public` key (not `service_role`).
4. **Confirm the Supabase project isn't paused** — free Supabase
   projects pause automatically after a week of no activity; open the
   project dashboard once to wake it back up.
5. **Check the browser console** (F12 → Console tab) while using the
   site — real errors are logged there even though they fail silently
   in the UI, and can be pasted back to me for diagnosis.

---

## 🔐 Setting up Google Sign-In for students (optional)

Students can already log in with their Roll Number — this adds an
extra "Continue with Google" option on top of that, not instead of it.
Requires cloud sync (see the Supabase section below) plus two things:

### 1. Create Google OAuth credentials (~5 min)
1. Go to **console.cloud.google.com** → create a new project (or use an
   existing one)
2. Left menu → **APIs & Services → OAuth consent screen** → choose
   "External" → fill in the app name (e.g. "Raman Institute Student
   Portal"), your email, and save
3. Left menu → **APIs & Services → Credentials** → **Create Credentials
   → OAuth client ID** → Application type: **Web application**
4. Under **Authorized redirect URIs**, add your Supabase callback URL —
   it looks like `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
   (find your exact one in Supabase → Authentication → Providers →
   Google, it's shown there)
5. Click Create — you'll get a **Client ID** and **Client Secret**

### 2. Connect it in Supabase (~2 min)
1. In your Supabase project → **Authentication → Providers**
2. Find **Google** in the list → toggle it on
3. Paste in the **Client ID** and **Client Secret** from step 1 → Save

### 3. Link students to their Google account
A student's Google account is matched by their **email address** — set
this from **Admin → Students**, click the **🔗 Google** button next to
any student and enter their Gmail address. Only that exact email can
sign in as that student; anyone else's Google account will be told to
contact the office instead of getting in.

**Worth knowing:** younger students (Primary/Middle tuition classes)
often don't have their own Gmail — Roll No login keeps working for
everyone regardless, this is purely an added convenience for students
who do have a Google account.

---

## 🎨 Making a theme change visible to every visitor

The Admin Dashboard → Settings → Theme tab lets you pick or build a color
theme for the whole site. By default (no setup needed) a theme change
only applies **on the admin's own browser/device** — that's just how a
plain static website works, since there's no shared server to broadcast
the change to everyone else's browser.

To make a theme change show up for **every visitor, on every device**,
connect the free cloud sync described above (Netlify + Supabase, ~5
minutes, no credit card):

1. Follow the steps at the top of `js/cloud-config.js` to create a free
   Supabase project and paste your `url` and `anonKey` into that file.
2. Re-upload/redeploy the site.
3. From then on, whenever an admin picks a theme, it's saved to the
   shared cloud database. Every other page — for any visitor, on any
   device — checks in periodically (about every 20 seconds, and also
   whenever the tab is switched back to) and updates its colors to
   match automatically, with no page refresh required.

The Theme tab in the Admin Dashboard tells you right there whether cloud
sync is currently connected, so you always know if a theme change will
broadcast to everyone or just to your own browser.

---

## ✏️ Editing site text from the Admin Dashboard

Most of the text on the public site can now be edited from the Admin
Dashboard and takes effect the next time each page loads (no code
editing needed):

- **Admin → Settings → Homepage Text**: the "Admissions Open" badge,
  the tagline under the institute name, all 4 homepage stats (Students
  Enrolled, Courses Offered, Years of Excellence, Satisfaction Rate),
  and the footer description/address shown on every page
- **Admin → Settings → Social & Contact**: the two phone numbers shown
  in the footer and on the Contact page, email, Instagram, Facebook
- **Admin → Courses → "Edit Course Names & Descriptions"**: rename or
  rewrite the description for any of the 15 built-in courses, exactly
  as shown on the public Courses page

Leaving a field blank keeps the original hand-written text — only
fields an admin actually fills in override what's shown.

**Not editable from admin (by design):** the "Raman Institute of
Technologies" name itself stays as real code, since it has the 3D
animation, festival theming, and interactive tilt effect built directly
into it — turning it into a plain editable text field would break those.
If you want the institute's name changed, that's a quick code edit I
can make directly.

## 🎉 Automatic festival themes on the institute name

The "Raman Institute of Technologies" name on the homepage automatically
themes itself for major festivals — a colored gradient, a small greeting
badge, and a themed animation, all contained to that banner only (the
rest of the site's colors stay as set in the Theme tab).

- **Independence Day / Republic Day** — tricolour gradient text + a
  small waving flag
- **Holi** — animated colour-gradient text + paint-splash colour bursts
- **Diwali** — golden gradient + a row of flickering diya lamps
- **Eid al-Fitr / Eid al-Adha** (Eid day only, not the whole of Ramzan) —
  Islamic green & gold, crescent moon, and hands raised in dua with a
  gentle glow (no human figure)
- **Christmas** — red/green/white, falling snow, and a little bouncing
  🎅 Santa
- Also covered: New Year, Lohri, Ram Navami, Raksha Bandhan,
  Janmashtami, Ganesh Chaturthi, Navratri, Dussehra, Gandhi Jayanti

**One thing to know:** festivals like Holi, Diwali, Eid, Navratri etc.
follow the lunar calendar, so their Gregorian dates shift every year.
The dates in `js/festivals.js` are confirmed for 2026 — when 2027
arrives, that file needs its year-specific dates updated (national
holidays like Independence Day, Republic Day, Christmas, and New Year
repeat automatically and never need updating). Ask me any time you want
next year's dates added, or if you'd like an Admin → Calendar panel
built so festival dates (and staff leave) can be managed from the
dashboard instead of code.

---

## 🧪 Testing everything offline, before you host it

You can — and should — test the whole site locally first. Nothing here
needs the internet except the optional cloud sync and the Three.js/
Google Fonts CDN links (those two need internet even when "running
locally," but everything else works fully offline).

### 1. Start it locally
Follow the **"How to run it locally"** section above (`python3 -m
http.server 8000` is the easiest) and open **http://localhost:8000**.

### 2. Walk through the core site
- [ ] Homepage loads, images show, nav works on desktop and mobile width
- [ ] Courses, Gallery, Alumni, Contact pages all load correctly
- [ ] Zoom in (Ctrl/Cmd + or browser zoom) and confirm nothing overlaps

### 3. Test the Admin side
- Go to `pages/admin-login.html` and log in with your admin credentials
- Try: adding a student, marking attendance, adding a gallery photo,
  changing the theme, and opening **Exam Questions** to add/edit a
  question

### 4. Test the Student/Exam side
- Go to `pages/student-login.html`
- Log in with a student's Roll No as both username and password (that's
  the default — resettable from Admin → Students)
- Start an exam, answer a few questions, submit, and confirm the score
  shows correctly
- Back in Admin → Exam Questions, scroll down to **Online Exam Results**
  and confirm that attempt shows up there too

### 5. Preview the festival animations (without waiting for the real date)
Since each festival only shows automatically on its real calendar date,
add `?festival=<id>` to the homepage URL to force-preview any of them
right now:

```
http://localhost:8000/index.html?festival=christmas
http://localhost:8000/index.html?festival=diwali2026
http://localhost:8000/index.html?festival=holi2026
http://localhost:8000/index.html?festival=eidfitr2026
http://localhost:8000/index.html?festival=independenceday
```

Full list of ids (open the browser console and it'll also warn you with
the full list if you typo one): `newyear`, `lohri`, `republicday`,
`eidfitr2026`, `holi2026`, `ramnavami2026`, `eidadha2026`,
`independenceday`, `rakshabandhan2026`, `janmashtami2026`,
`ganeshchaturthi2026`, `navratri2026`, `dussehra2026`, `diwali2026`,
`gandhijayanti`, `christmas`.

You can also simulate an entire date (useful for checking that the
right festival wins when two windows overlap) with:
```
http://localhost:8000/index.html?testdate=2026-11-08
```

### 6. Test on an actual phone (not just browser resize)
- Find your computer's local network IP (e.g. `192.168.1.5`) while the
  local server is running
- On your phone (same Wi-Fi), open `http://192.168.1.5:8000`
- This shows you real mobile rendering, not just a resized browser
  window

Once all of that checks out locally, you're safe to host it live using
the steps below.

---

## 🌐 How to host it online (free and paid budget options)

Any static web host works, since there's no server-side code to run —
just files. Here's a comparison, then step-by-step for each:

| Option | Cost | Best for |
|---|---|---|
| **Netlify** | Free | Easiest — drag & drop, done in 60 seconds |
| **Cloudflare Pages** | Free | Fastest worldwide loading, generous free tier |
| **GitHub Pages** | Free | If you're already comfortable with GitHub |
| **Hostinger** | ~₹79–150/mo | If you want a `.com`/`.in` domain + hosting bundled from one Indian-friendly company |
| **AWS (S3 + CloudFront)** | ~$1–3/mo (~₹100–250) | Cheapest *paid* option at real scale, more technical setup |

For a small institute site like this, **Netlify or Cloudflare Pages
(free) are genuinely the best choice** — same reliability as the paid
options, just without a server bill. Paid hosting only starts to matter
if you want everything (domain + hosting + email) bundled with one
Indian company for easier support, which is where Hostinger fits.

### Option 1 — Netlify (free, easiest)
1. Go to https://app.netlify.com/drop
2. Drag this **entire folder** (not the zip — the actual unzipped
   folder, with `index.html`, `pages/`, `css/`, `js/`, `images/`,
   `logo.png` all inside it) onto the page.
3. Netlify gives you a live URL in seconds (like `yoursite.netlify.app`).
4. Connect a custom domain later for free in Site settings → Domain
   management (you can buy just the domain separately, e.g. from
   Hostinger or GoDaddy, for ~₹500–1000/year, and point it at Netlify).

### Option 2 — Cloudflare Pages (free, fastest)
1. Go to https://pages.cloudflare.com → sign up (free) → "Create a
   project" → "Upload assets"
2. Upload this folder's contents the same way as Netlify above
3. You get a live URL immediately, with Cloudflare's global CDN making
   it load fast anywhere in the world, and very generous free bandwidth

### Option 3 — GitHub Pages (free, good if you already use GitHub)
1. Create a new GitHub repository and upload this whole folder's
   contents to it (keep the same structure — don't nest it inside an
   extra folder).
2. In the repo, go to **Settings → Pages**.
3. Under "Source", choose the `main` branch and `/ (root)` folder → Save.
4. GitHub gives you a URL like `https://yourusername.github.io/reponame/`.

### Option 4 — Hostinger (~₹79–150/month, budget-friendly paid option)
Good if you want domain + hosting + email from one company with phone
support, common for small Indian businesses/institutes.
1. Buy a "Premium Web Hosting" or "Business Hosting" plan at
   hostinger.in (often discounted for the first term)
2. In hPanel → **File Manager**, go to `public_html`
3. Delete the default `index.html` placeholder if there is one
4. Upload all the contents of this folder **directly into**
   `public_html` (so `index.html` sits right inside it, with `pages/`,
   `css/`, `js/`, `images/` alongside — not nested in an extra folder)
5. If you uploaded a zip, use hPanel's "Extract" option, then move the
   extracted contents up one level into `public_html` itself
6. Visit your domain — done, images included, since all paths are
   relative. Also confirm `chat-proxy.php` landed directly in
   `public_html` (needed for the AI chatbot — see
   `SETUP-GUIDE-HOSTINGER-AND-DATABASE.md` for details and how to
   verify it's working)

### Option 5 — AWS (S3 + CloudFront) (~$1–3/month, cheapest true pay-as-you-go)
More technical, best if you (or someone you know) is comfortable with
AWS's console, or you specifically want AWS on your resume/infra.
1. **S3**: Create a bucket (any unique name) → in bucket settings,
   enable **Static website hosting**, set `index.html` as the index
   document and `404.html` as the error document (already included in
   this project)
2. Upload every file/folder from this project into the bucket, keeping
   the same structure
3. Under **Permissions**, add a bucket policy allowing public
   `s3:GetObject` (AWS's static-hosting guide gives you the exact JSON
   to paste — search "AWS S3 static website hosting public bucket
   policy")
4. **CloudFront** (recommended, adds HTTPS + faster global loading):
   create a distribution pointing at your S3 bucket as the origin
5. Point your domain's DNS at the CloudFront distribution (or the S3
   website endpoint if skipping CloudFront)
6. Cost is pay-per-use — for a small site like this, typically $1–3/month

**Important for every option:** always upload the *contents* of this
folder so `index.html` ends up at the top level of your site, with
`images/`, `pages/`, `css/`, and `js/` as sibling folders right next to
it — never nested inside an extra folder, or every relative link/image
breaks.

Once you have a real domain, update the `YOUR-DOMAIN-HERE` placeholders
in `sitemap.xml` and `robots.txt` so search engines can index the site
properly.

---

## 🌍 Using a custom domain (e.g. www.ramaninstitute.com)

### Do you need to buy one?
**Short answer: every free host already gives you a working address at
zero cost** — `yoursite.netlify.app`, `yourname.github.io/repo`, or
`yoursite.pages.dev` all work immediately, are free forever, and need
no domain purchase at all. That alone is a completely valid permanent
option if you're fine with that address.

If you specifically want something like **www.ramaninstitute.com**
instead, that part does need to be bought — domain names aren't free
to register almost anywhere. Cheap, legitimate options:
- **Hostinger** — often ₹99–349/year for the first year on `.com`/`.in`
- **Namecheap** or **GoDaddy** — similar pricing, sometimes first-year
  promos under ₹500

⚠️ Be cautious of sites advertising "100% free domains" (e.g. Freenom's
old `.tk`/`.ml`/`.ga` domains) — that program shut down in 2023 and
similar offers are unreliable or scammy today. A real `.in`/`.com`
domain for ~₹99–500/year from a known registrar is the safer, genuinely
cheap route if you want a custom domain.

### Connecting a domain you already own
Once you have a domain (from any registrar), point it at whichever host
you're using by editing its **DNS records** — done in your registrar's
dashboard (e.g. Hostinger → Domains → DNS Zone Editor), not on the
hosting side.

**Netlify:**
1. Netlify dashboard → your site → Domain settings → Add custom domain
   → type your domain → Netlify shows you the exact DNS records to add
2. In your registrar's DNS settings, add a **CNAME record**: host `www`
   pointing to `yoursite.netlify.app` (Netlify also supports apex/root
   domains — it'll show you an A record option too if you want
   `ramaninstitute.com` with no `www`)
3. Wait 10 minutes–24 hours for DNS to propagate, then Netlify
   auto-issues a free HTTPS certificate

**Cloudflare Pages:**
1. Pages project → Custom domains → Add a domain
2. If your domain's nameservers are already on Cloudflare, this is
   instant (one click). Otherwise it shows you a CNAME record to add at
   your current registrar, same idea as Netlify above

**GitHub Pages:**
1. Repo → Settings → Pages → Custom domain → type your domain → Save
2. At your registrar, add either:
   - A **CNAME record**: `www` → `yourusername.github.io`, or
   - Four **A records** for the apex domain, pointing to GitHub's IPs:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
     `185.199.111.153`
3. Tick "Enforce HTTPS" once the certificate becomes available (can
   take a few hours)

**Hostinger (if hosting AND domain are both with Hostinger):**
If you bought the domain through Hostinger too, this is automatic —
domain and hosting are already linked in hPanel, nothing to configure.
If your domain is elsewhere but hosting is on Hostinger, point your
domain's nameservers to Hostinger's (shown in hPanel → Domains → point
to Hostinger).

**AWS (CloudFront):**
1. In your registrar's DNS, add a **CNAME record**: `www` → your
   CloudFront distribution's domain (e.g. `d111111abcdef8.cloudfront.net`)
2. For a free SSL certificate on your own domain, request one in **AWS
   Certificate Manager** (must be in the `us-east-1` region for
   CloudFront to use it) and attach it to the distribution in
   CloudFront settings

---

## ✅ Quick checklist after hosting

- [ ] Homepage loads and images in the gallery/hero show up
- [ ] Courses page loads and all 15 courses appear
- [ ] Admin Login → Admin Dashboard works, and you can see Students,
      Attendance, Exam Questions, etc.
- [ ] Student Login works with a Roll No + password (default password =
      the student's own Roll No, resettable from Admin → Students)
- [ ] A student can start and submit an exam and see their score

If anything doesn't load, it's almost always a folder-structure issue
(files uploaded one level too deep, or a folder renamed) — double-check
paths against the structure above.

---

Questions, or want me to set up real cloud sync so admin/student data is
shared across every device automatically? Just ask.

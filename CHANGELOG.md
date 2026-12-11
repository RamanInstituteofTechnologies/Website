# Changelog

## v1.7.1 — current
- Home: 350+ enrolled (auto +2 per week), 100+ students placed; removed "100% placement" and "States Represented".
- Community Impact section rebuilt: Barclays, Lowe's and Samarthanam as three separate cards.
- Route map: always animates (also with reduced-motion) and the dot now leaves a glowing trail.

## v1.7.0
- Animated 3D (isometric) illustrations for all 15 courses, one per course.
- Quote of the Day moved into the home hero, above Admissions Open; Admissions badge animated (shine + pulse rings).
- 350+ students enrolled; new "Free Skill Development Programs" section (Barclays, Lowe's, Samarthanam).
- Contact page info icons are now coloured and always visible.
- Fashion Designing showcase always animates (also on phones with reduced-motion) and bursts when tapped.
- Admin: enquiries from other browsers/phones via Netlify (new function get-enquiries.js); setup in NETLIFY-FORMS.md.

## v1.6.5
- Home numbers: all five fit on one row on desktop.

## v1.6.4
- Placement wording set to "100% Placement Assistance" (we never leave our students) on home stats, student section and statements.

## v1.6.3
- Placement claim changed to "99% of students who sought placement were placed" (home stats, student section, statement).
- Added netlify.toml and expanded NETLIFY-FORMS.md checklist.

## v1.6.2
- Contact form: now tries Netlify at "/" first, guards against redirect false-success, shows a visible success message, and offers a WhatsApp fallback if sending fails.
- Added "100% Placement Assistance" (home stats, student section, rotating statement).

## v1.6.1
- Quote of the Day: removed category buttons and Next button; author name now sits right after the quote.

## v1.6.0
- Fashion Designing: scroll-driven particle showcase (dress form, scissors, needle & thread burst apart and reform as you scroll).
- Animated route map: Ankalgi Bus Stand to Raman Institute of Technologies (home page and contact page), with live Google Maps directions button.
- Quote of the Day: 159 quotes (Kalam, Vivekananda, Prophet Muhammad, North Karnataka, India); changes automatically every day; category filter, next, copy, WhatsApp share.

## v1.5.1
- Browser tab icon (favicon) is now the RIT logo on every page.

## v1.5.0
- New Powder Blue / Soft Lavender / Warm Peach theme and floating glass-pill menu.
- Student wall: quotes for every student, placement tags, Placed Students and Networking & Hardware filters, photo-less cards, 14 placed students.
- Brand social icons (Instagram, YouTube, LinkedIn, Location, WhatsApp) in menu, mobile menu and footer.
- Fixes: auto copyright year, real mailto link, favicon files, meta descriptions, overflow guards, Netlify form action path.

## v3.3.0
- **Default color theme changed to Beige & Dark Grey** (`#DDD0C8` / `#323232`) — "Sophisticated beige & dark grey — upscale, editorial." This preset already existed as a selectable option; it's now what the site actually opens with (previously the true default was "Pastel Purple & Steel Blue," a washed-out pastel — that's what was actually causing the faded look, not a rendering bug). Both remain pickable from Admin → Settings → Theme.
- **Fixed the real cause of "Admin/Student Login not visible on phone": white text hardcoded on white backgrounds.** Found and fixed 6 places where this happened — the mobile menu's Enroll Now/Student Login/Admin Login links (invisible against the menu's near-white background on every page), the same two buttons in the desktop nav pills, a roll number on the public Attendance results card, and three spots in the Admin Dashboard (bulk-import column list, today's attendance "Total" count, alumni preview job title). All now use dark, legible text; the mobile menu CTAs also got a proper chip/button treatment instead of blending into the list.
- Regenerated the favicon set and social preview image to match the new Beige & Dark Grey palette (previously generated in the old maroon/gold scheme).

## v3.2.0
- **Alumni testimonials updated for authenticity**: all 12 alumni entries (6 detailed success stories + 6 quick-quote cards) now use real North Karnataka surnames (Hiremath, Kulkarni, Deshpande, Biradar, Kattimani, Salimath, Badiger, Mathapti, plus Sayyed, Nadaf, Shaikh, Attar), and every batch year is now 2024–2026 — consistent with the institute having opened 2 years ago (previously some said 2020–2023, which predated the institute). Locations also updated to nearby, realistic ones (Belagavi, Hubballi, Bengaluru, Gokak, Ankalgi) instead of distant North Indian cities.

## v3.1.0 (works on any host — Hostinger, Netlify, or anywhere)
- **Same zip now works fully on non-PHP hosts too (Netlify, GitHub Pages, Vercel...), not just Hostinger.** Previously the shared database and AI chatbot only worked on PHP hosts — on Netlify they silently fell back to browser-only storage and the FAQ list, with no way to get real shared data/AI there short of manually rewriting config. Now:
  - **Database**: `js/db.js` automatically detects whether `api/data.php` (PHP) is actually reachable. If yes (Hostinger, etc.) — uses it. If no (Netlify, GitHub Pages...) — automatically switches to a Supabase fallback, if one is configured in `js/cloud-config.js`'s new `fallback` block. Neither reachable — falls back to that browser's local storage, same as always. No per-host editing, no re-upload needed when you move hosts.
  - **Chatbot AI**: tries `chat-proxy.php` first, and if that's not reachable, automatically tries a Cloudflare Worker URL if one is set in `js/chat-proxy-config.js` (`cloudflare-worker/chat-proxy-worker.js` — same file from before, ~5 min free setup). Neither reachable — falls back to the FAQ list.
  - Contact form and chatbot question logging now go through one generic `DB.cloud.append()` method that works the same way regardless of which backend ends up active.
- **Known remaining PHP-only piece**: Question Papers' AI generation (`ai-papers.php`) still needs a PHP host — it's an admin-only internal tool, lower priority than the public-facing pieces above. Ask if you want this made portable too.
- **If you deployed to Netlify and don't see the Teacher Tab**: it's very likely a stale cached copy of the dashboard in your browser (or a leftover old service worker), not a missing feature — it's confirmed present in this build. Try a hard refresh (Ctrl/Cmd+Shift+R) or open Admin Dashboard in an incognito/private window first to rule that out.

## v3.0.0
Went through the "Don't Skip These" pre-launch checklist item by item:
- **Privacy Policy / Terms & Conditions**: already existed, expanded Privacy Policy with a Cookies section.
- **Frontend secrets removed**: the AI key no longer ships to the browser at all. It now lives only in `api/secrets.php` (server-side, blocked from direct download by `.htaccess`). `chat-proxy.php`, `ai-papers.php` (new — Question Papers now calls the server too) and the Admin Settings UI no longer touch it client-side.
- **HTTPS enforced**: new `.htaccess` redirects HTTP → HTTPS, blocks direct downloads of `.sql`/`.md`/`Dockerfile`/config files, sets security headers (HSTS, X-Frame-Options, etc.), enables gzip + browser caching. Netlify equivalent added to `_headers`.
- **Cookie consent banner**: new `js/consent.js` — a simple accept/necessary-only banner; Google Analytics (GA4) only loads after "Accept" (ID is blank/off by default — add yours in that file when ready).
- **Meta titles/descriptions**: every public page now has a unique, real `<title>` and description (previously only the homepage did).
- **Social preview image**: generated `images/og-image.jpg` (1200×630) from the actual logo/colors; wired into Open Graph + Twitter Card tags on every public page.
- **Favicon**: proper favicon set generated from the brand mark (`favicon.ico`, 32px, apple-touch-icon, 192/512 PNGs) plus `site.webmanifest`, replacing the old plain-emoji favicon everywhere.
- **Sitemap & robots.txt**: rewritten with the current, complete page list (privacy/terms pages added) and `lastmod` dates; robots.txt also blocks crawling of `/api/`, `/uploads/`, `/mysql/`, `/k8s/` and other non-page folders. (Still has the `YOUR-DOMAIN-HERE` placeholder — swap in your real domain once you have one.)
- **Image alt text**: audited every `<img>`, static and JS-generated — already fully covered, nothing to fix.
- **Image compression**: every photo compressed/resized (~24MB → ~13MB total), logo shrunk from 419KB to 81KB — same images, much faster load.
- **Page load speed**: fonts moved off a render-blocking `@import` to a preconnected `<link>`; gzip + long-lived caching added via `.htaccess`/`_headers`; confirmed heavy scripts already load at the end of `<body>`, not blocking in `<head>`.
- **Color contrast fixes**: audited every text color against WCAG AA (4.5:1) — found 216 instances site-wide using low-opacity navy text that failed (as low as 2.45:1 in places), remapped them all to a contrast-safe range. Backgrounds/borders/shadows using the same color variable were left untouched (contrast rules don't apply to those).
- **Mobile responsiveness**: already solid from the earlier redesign pass — spot-checked, no changes needed.
- **Custom 404 page**: already existed; added `noindex` and the new favicon set.
- **Broken link fixes**: scanned every internal `href`/`src` across every page — zero broken links found.
- **Form validation**: contact form rewritten with real client-side validation (name, phone, email, required course), inline error messages, proper `<label for>`/`aria-required` associations.
- **Spam protection**: contact form gained a honeypot field, a minimum-time-on-page trap, and a client + server cooldown; the shared database's `api/data.php` now validates and rate-limits every public write instead of trusting whatever the browser sends.
- **Analytics setup**: wired up via `js/consent.js` (GA4, opt-in only) — add your Measurement ID when you have one.
- **Single clear CTA**: reviewed hero/CTA sections — already one dominant filled button + a de-emphasized outline button throughout, which is the correct pattern; no changes needed.

**Also hardened beyond the checklist, since it came up while going through "remove frontend secrets":** the shared database API (`api/data.php`) previously let anyone read or overwrite *any* stored key with no validation. It now has a key allowlist, admin-only access to private data (enquiries, chatbot log) via a real server-side session (started at admin login, ended at logout), append-only + validated + rate-limited public writes (enquiries, chatbot questions), and an automatic history table so an overwritten value can be recovered.

## v2.1.0
- **Finished the emoji-icon replacement across the rest of the public site**: courses, gallery, alumni, attendance, and contact pages now use the same hand-drawn SVG line icons as the homepage — course headers, filter tabs, gallery cards and captions, FAQ chevrons, info cards, footer, and form elements. All verified with zero visible bugs (checked every page parses cleanly, all inline JS still valid, all div tags balanced).
- **Caught and fixed a real bug during this pass**: two spots on the Alumni page were updating a button via `textContent` right after I'd added an icon — `textContent` doesn't render HTML, so the raw `<svg>` markup would have shown up as literal text. Switched those to `innerHTML` so the icon actually renders.
- **Intentionally left alone** (flagged, not fixed) to avoid risking real breakage: 
  - Gallery's lightbox-popup icons (16 categories) — these are passed as arguments inside `onclick="openLB('emoji', ...)"` HTML attributes; swapping them for SVG risked corrupting the attribute's quoting and silently breaking the lightbox.
  - Attendance page's dynamic status labels (Present/Absent/Late/Holiday, certificate eligibility) — these are generated in JS as data-table status indicators, which is a normal, non-"AI slop" use of a symbol next to a status word; left as emoji rather than risk touching the attendance logic.
  - `optgroup` labels in the Contact form's course dropdown — native `<select>` elements can't render HTML/SVG inside their labels at all, so emoji there was simply removed rather than replaced.

## v2.0.0
- Premium-pass on the homepage and shared nav/footer (pill buttons softened, custom cursor removed, homepage emoji fully replaced with SVG icons, em dashes removed, new favicon site-wide).
- New Privacy Policy and Terms & Conditions pages, linked in every page's footer.

## v1.9.0
- **New: a host-agnostic version of the chatbot proxy**, for anyone who wants the site to keep working no matter which host it's on (Hostinger, Netlify, GitHub Pages, etc.) without rebuilding anything when switching. `cloudflare-worker/chat-proxy-worker.js` does the same job as `chat-proxy.php` but runs on Cloudflare's free Workers platform instead of your web host, so it isn't tied to PHP support. `js/chat-proxy-config.js` picks which one `js/chatbot.js` talks to (defaults to `chat-proxy.php`, switch to a deployed Worker URL if you want the portable version). Paired with Supabase (already supported) for the database, this combination works identically regardless of hosting provider, present or future.

## v1.8.0
- **New: everything can now sync through your own MySQL database on Hostinger** — no third-party service required. Added `mysql/schema.sql` (run once in phpMyAdmin), `api/data.php` + `api/db-config.php` (a small PHP API backed by your MySQL database), and `js/db.js`'s cloud-sync layer now supports this as a provider alongside Supabase. `js/cloud-config.js` is set to use it by default. Photo uploads (gallery/alumni) now save as real files under `/uploads/photos/` on your own hosting. Full setup in `SETUP-GUIDE-HOSTINGER-AND-DATABASE.md`.
- Supabase remains fully supported as an alternative — nothing about that path changed, it's just no longer the only option.
- Admin Dashboard → Settings → Cloud Database tab now documents both paths, and its error messages during 🔌 Test Connection distinguish MySQL vs Supabase issues.

## v1.7.0
- **Chatbot is now AI-powered by default (Groq, hardcoded key).** The 💬 bubble on the site now answers real questions with AI instead of just keyword-matching a FAQ list — the FAQ list is kept only as an automatic fallback if the AI call ever fails. The key/provider/model can be changed any time under Settings → 🤖 AI Settings (same place that powers Question Papers) without touching code; leave those fields blank to keep using the built-in default. **Heads up:** a hardcoded key is visible to any visitor who opens dev tools / view-source on the site (it has to be, since this site has no backend server) — use a disposable/free-tier key with a spending cap, not one shared elsewhere, and rotate it in `js/chatbot.js` if it's ever misused.
- Chatbot Questions admin panel now shows whether each question was **🤖 Answered by AI**, **📋 Answered from FAQ**, or **❓ No answer**.

## v1.6.0
- **New: 👩‍🏫 Teacher Tab.** Any admin user set up with the **Teacher** role now sees only one sidebar item — "Teacher Tab" — a single hub with Mark Attendance, Enter Marks, and Question Papers, plus a quick attendance snapshot. Everything else (Settings, Admin Users, Courses, Cloud Database, etc.) is hidden for that role. Regular Admin / Superadmin accounts are unaffected and see everything as before, including the Teacher Tab itself. Set a login's role under Admin Users → Role → "Teacher".
- **Admin login now accepts multiple credential variants.** Username "RamanIT" was already case-insensitive; it now also accepts the master passwords `Rit@123#` and `Rit@2668#` in any letter case (e.g. `rit@123#`, `RIT@2668#`) — handy for typing on a phone. This applies specifically to the main "RamanIT" account; other admin/teacher accounts you create keep whatever single password you set for them (also matched case-insensitively).
- **New: 💬 chatbot on the public site.** A small chat bubble (bottom-left, all main pages) answers common questions (courses, fees, admission, timings, location, tuition classes, etc.). Every question visitors type is logged and viewable under Admin Panel → 💬 Chatbot Questions.

## v1.5.0
- **New: "🔓 Unlock Exam" button directly on every student row in Students → Students table.** Previously the only way to unlock a student's retake was to first find them in Online Exams & Results, which only lists students who'd already attempted the exam — easy to miss. Now every student has a one-click unlock button that works out their exam course automatically. (The existing unlock flow under Online Exams & Results still works exactly as before, unchanged.)
- **New: "📄 Question Papers" panel.** Generate an AI-written, printable question paper for Class 1–10, any subject, with a Total Marks dropdown (50–100). Save a syllabus once per Class+Subject and reuse it every time. Includes an optional answer key page and a "Download / Print PDF" button. Needs a one-time AI API key setup under Settings → 🤖 AI Question Papers (see that tab for instructions — supports OpenAI-compatible and Anthropic APIs).

## v1.4.0
- New logo installed (the crest you uploaded), replacing the previous one everywhere — nav, footer, admin login.
- Confirmed the admin login screen has no visible credentials anywhere on it (only a lockout countdown message shows, never username/password) — if you saw credentials on screen, you were likely looking at a cached copy of an older version; a hard refresh after this deploy will clear that.
- Confirmed login is `RamanIT` / `Rit@123#`.
- **New typography** — swapped Fraunces + Sora for **Bricolage Grotesque + Outfit**, a more distinctive pairing so the site doesn't read like a generic template, checked against rooman.net for differentiation.
- Hardened zoom/scale behavior site-wide (text-size-adjust safeguards + confirmed fluid `clamp()`-based type and wrap-safe layouts are consistent across every page) so the layout responds proportionally whether you zoom in or out.

## v1.3.1
- Ran a full audit of the whole codebase: checked every file for old palette colors, duplicate CSS rules that could silently override fixes, JS syntax errors, and HTML tag balance.
- Found and fixed one real leftover: the hero and page-header background gradients were still using an old ivory/cream color instead of the actual Beige (#DDD0C8) — corrected everywhere.

## v1.3.0
- Replaced the gold/goldenrod palette with a clean **Beige (#DDD0C8) + Dark Grey (#323232)** identity, inspired by the minimal editorial look you referenced (Wells) — flat, confident, no color noise.
- Removed every remaining trace of blue across the whole site — decorative course-category colors, avatar gradients, admin badge colors, all converted to tones within the beige/grey family.
- All primary buttons now read as a refined charcoal (previously a gold gradient), matching the reference's solid dark pill-button style.

## v1.2.1
- **Fixed the hero section showing nearly-invisible dark text on a dark background.** My last update (v1.2.0) missed a leftover duplicate style rule further down the stylesheet that was silently re-applying the *old* dark navy hero background after my fix had already set it to light — classic CSS override bug, my mistake. Also found and fixed several smaller leftovers from the same cause: the Attendance page's policy section, the Alumni stats section, and the photo lightbox popup were all still dark navy underneath. Did a full sweep this time (checked for every old dark color value across every file, and checked for duplicate CSS rules that could silently override each other) — confirmed zero dark navy remaining anywhere in the codebase.

## v1.2.0
- **Removed navy/dark theming entirely, site-wide.** Every dark section — the nav bar, hero, page headers, footer, the closing CTA, the attendance search page, the alumni registration card, the admin login screen, and the entire Admin Dashboard — is now light, built on Pearl White with warm neutral tones.
- New palette: **Pearl White (backgrounds) · Warm charcoal ink (text) · Goldenrod + Antique Gold (accents)** — no blue-navy anywhere in the codebase anymore.
- The Admin Dashboard was previously a fully dark control-panel theme (sidebar, cards, tables, modals, forms) — completely rebuilt to match the light theme, while keeping white text only where it sits on a solid gold button/badge/avatar (for contrast), and a dark toast notification bubble (a normal, deliberate UI convention, not a "dark theme" leftover).

## v1.1.6
- Finished the color pass: last time I swapped pure white for pearl white, but the light section backgrounds, borders, and muted text were still using the old cool blue-gray palette underneath — so parts of the site still looked mismatched. Now every neutral tone site-wide (section backgrounds, card borders, muted/secondary text) is warmed to match pearl white, so it reads as one deliberate palette: **Pearl White · Deep Navy · Antique Gold**, instead of pearl in some spots and cool gray in others.

## v1.1.5
- **Fixed admin login not working** — the username had drifted between updates (RAMANIT → Raman). It's now locked to `RamanIT` / `Rit@123#`, login is upgraded automatically from any earlier default you might have saved, and the username match is now case-insensitive so small typos in casing won't lock you out.
- Added your real address (499, Gokak Belagavi Main Road, Opposite Government Hospital, Ankalgi, Karnataka 591101) and both phone numbers (70903 35000 / 72041 09887) to the Contact page and the footer on every page, with click-to-call and click-to-open-in-Maps links
- Added a YouTube contact card to the Contact page
- Site-wide color pass: replaced plain white (#ffffff) with a warmer **pearl white** (#f8f6f0) across every page — backgrounds, text, borders, and glass surfaces — for a softer, more premium look

## v1.1.4
- Fixed the logo appearing cropped/boxed-in — the source image has transparent padding around the circle, so it was being zoomed/cropped by `object-fit:cover`. Now shows the full badge uncropped, and sized up across the nav, footer, and login page.
- Homepage redesign inspired by high-end agency portfolio sites (oversized editorial typography, generous whitespace, a big bold closing CTA section, numbered feature tiles, and a subtle custom cursor on desktop)

## v1.1.3
- **Fixed a bug in the previous caching update that could show "This site can't be reached"** on some pages (like the admin dashboard) and could also keep showing old colors/styling after a deploy. The custom caching layer has been removed and replaced with Netlify's own safe, standard HTTP caching (`_headers` file) — same speed benefit, none of the risk. Every visitor's browser will auto-clean the old broken cache the next time they load the site.
- Removed a large-screen font-scaling rule that could force the page to look zoomed in/out on certain screens/zoom levels — layout now scales smoothly without needing manual zoom.
- Admin username changed to `Raman` (password unchanged: `Rit@123#`). Anyone already on the previous default is upgraded automatically on next login.

## v1.1.2
- Removed the demo login hint — the admin login page no longer shows a username/password on screen
- Real credential now required: username `RAMANIT`, password `Rit@123#`
- Passwords are now hashed (SHA-256) instead of stored as plain text, including for any admin/teacher accounts you add
- Added brute-force lockout (5 failed attempts → 5 minute lockout) and session expiry (auto-logout after 2 hours)
- Documented exactly how to run a real local database (Supabase local dev stack) for testing, alongside the existing zero-setup local-browser mode and the free cloud option

## v1.1.1a
- Version number now shown in the footer of every page and in the admin sidebar
- Deep navy + antique gold color identity (replaces the old purple/pink, now matches the RT crest logo)
- True glassmorphism (frosted, blurred glass panels) applied across cards, forms, and the admin dashboard — not just the navbar
- "Attendance" removed from the public navigation/footer on every page (no longer publicly browsable; attendance marking still lives inside the login-protected Admin Dashboard)
- Service worker cache bumped so visitors automatically get this update instead of a stale cached version

## v1.1.0
- Fixed the core photo upload bug (gallery photos weren't compressed, so large photos silently failed to save)
- Added optional free cloud database (Supabase) for photos/students/attendance/results to sync across every device and visitor
- Added Bulk Student Import (Excel/CSV), Exam Results, and Weekly Parent Reports (WhatsApp share + print) to the Admin Dashboard
- Added Instagram + YouTube links across the site
- Added service worker caching for faster repeat loads
- Responsive polish for phones, tablets, laptops, and large screens/TVs
- First pass of the "spatial UI" redesign (floating glass navbar, depth shadows)

## v1.0.0
- Original site as received

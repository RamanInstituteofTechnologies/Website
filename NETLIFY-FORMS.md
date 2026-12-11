# Netlify Forms — contact enquiry form

The form is `contact` (in `pages/contact.html`). To see it in Netlify:

1. Netlify → your site → **Site configuration → Forms → Enable form detection** (turn ON).
2. **Deploys → Trigger deploy → Clear cache and deploy site** (or drag & drop this folder again).
   Netlify only finds forms while a deploy is running.
3. Open **Forms** tab → **Active forms** → `contact`.
4. For email alerts: Forms → **Form notifications → Add notification → Email**.

Notes
- Submissions only reach Netlify when the site is opened on its Netlify URL / custom domain
  (not from a local file or another host).
- If the shared database (Supabase) is ever turned on in js/cloud-config.js, enquiries go there first
  and Netlify is only the fallback.

## Checklist (verified in this build)
- One form, `name="contact"`, in `pages/contact.html`, with `data-netlify="true"`.
- Hidden field `form-name` = `contact` (needed for the JavaScript submit).
- Honeypot `netlify-honeypot="website"` matches the hidden `website` field.
- Fields: name, phone, email, course, message.

## Deploying
- Unzip first. Upload the folder that contains `index.html` (not the zip, not the outer folder).
- Do not add `?` or a different publish folder; keep `pages/` and `images/` as they are.
- After deploy, open Netlify > Forms. If it is empty: Site configuration > Forms > Enable form detection, then redeploy.

## See enquiries from ANY browser / phone (Admin dashboard)
The contact form stores every submission in Netlify (Forms tab). To also see them inside the Admin dashboard on any device:
1. Netlify > User settings > Applications > **New access token** (copy it).
2. Netlify > your site > Site configuration > **Environment variables**, add three:
   - `NETLIFY_PAT` = the token from step 1
   - `NETLIFY_SITE_ID` = Site configuration > General > Site ID
   - `ADMIN_ACTION_SECRET` = a password you invent
3. Redeploy once.
4. Admin dashboard > Enquiries > **Load all-device enquiries**, enter the same `ADMIN_ACTION_SECRET` once (the browser remembers it).
Enquiries from other browsers then appear with a "Netlify" tag.

## Remove the "Powered by Netlify" badge
Netlify > your site > **Project configuration > General > Powered by Netlify badge** > turn **off** > Save.
It takes effect on the next request, no redeploy needed. (On some free plans the switch may be locked; a visitor can also tap "Hide this badge" for themselves only.)

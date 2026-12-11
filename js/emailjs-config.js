// ============================================================
// EMAIL REMINDERS CONFIG (optional — EmailJS)
// ------------------------------------------------------------
// Lets Admin send real emails to students directly from the browser
// (no backend/server needed) — used for Fee Reminders and Exam
// Reminders from Admin → News & Notices. Free for up to 200
// emails/month, no credit card.
//
// SETUP (~10 minutes):
//   1. Go to https://www.emailjs.com → Sign Up (free)
//   2. Email Services (left sidebar) → Add New Service → connect your
//      Gmail (or Outlook/other) account → note the Service ID it gives you
//   3. Email Templates → Create New Template. Set the "To email" field
//      to {{to_email}}, and in the body use variables like:
//        Subject: {{subject}}
//        Hi {{to_name}},
//        {{message}}
//      Save it → note the Template ID
//   4. Account (top right) → General → copy your "Public Key"
//   5. Paste all three values below, save this file, redeploy.
//
// Until these are filled in, the "Also email this" option in
// Admin → News & Notices will be hidden — everything else on the site
// works exactly the same either way.
// ============================================================

window.RIT_EMAILJS = {
  publicKey: '',   // e.g. 'AbCdEfGhIjKlMnOp'
  serviceId: '',    // e.g. 'service_abc1234'
  templateId: ''    // e.g. 'template_xyz5678'
};

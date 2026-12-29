// ============================================================
// RAMAN INSTITUTE — EMAIL REMINDERS (js/email.js)
// ------------------------------------------------------------
// Sends real emails to students via EmailJS (see js/emailjs-config.js
// for setup). Used by Admin → News & Notices for Fee Reminders and
// Exam Reminders. Does nothing (safely) if EmailJS isn't configured.
// ============================================================

(function (global) {
  function isConfigured() {
    const c = global.RIT_EMAILJS;
    return !!(c && c.publicKey && c.serviceId && c.templateId);
  }

  let loaded = false;
  function loadSdk() {
    return new Promise((resolve, reject) => {
      if (loaded && global.emailjs) return resolve();
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
      s.onload = () => {
        try {
          global.emailjs.init({ publicKey: global.RIT_EMAILJS.publicKey });
          loaded = true;
          resolve();
        } catch (e) { reject(e); }
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  // Sends one email. Returns true/false. Never throws — a failed send
  // (bad address, offline, free-tier limit hit, etc.) just counts as
  // a skip so the batch sender can keep going.
  async function sendOne(toEmail, toName, subject, message) {
    if (!isConfigured()) return false;
    try {
      await loadSdk();
      await global.emailjs.send(global.RIT_EMAILJS.serviceId, global.RIT_EMAILJS.templateId, {
        to_email: toEmail, to_name: toName, subject, message
      });
      return true;
    } catch (e) {
      console.warn('email send failed for', toEmail, e);
      return false;
    }
  }

  // Sends the same subject/message to a list of {email, name} recipients,
  // with a small delay between each (EmailJS free tier rate-limits to a
  // couple of requests per second). Returns {sent, skipped}.
  async function sendBatch(recipients, subject, message, onProgress) {
    let sent = 0, skipped = 0;
    for (let i = 0; i < recipients.length; i++) {
      const r = recipients[i];
      if (!r.email) {
        skipped++;
        if (onProgress) onProgress(i + 1, recipients.length, sent, skipped);
        continue;
      }
      const ok = await sendOne(r.email, r.name || 'Student', subject, message);
      if (ok) sent++; else skipped++;
      if (onProgress) onProgress(i + 1, recipients.length, sent, skipped);
      if (i < recipients.length - 1) await new Promise(res => setTimeout(res, 400));
    }
    return { sent, skipped };
  }

  global.RITEmail = { isConfigured, sendOne, sendBatch };
})(window);
/* EMAIL FIX 2026-12-29: if EmailJS is not configured, send admin/enquiry mail via FormSubmit to the Raman mailbox. First use sends an activation email to that mailbox which must be confirmed once. */
(function(){try{if(!window.RITEmail||RITEmail.__fallback||typeof RITEmail.sendOne!=="function")return;RITEmail.__fallback=true;var orig=RITEmail.sendOne.bind(RITEmail);RITEmail.sendOne=async function(toEmail,toName,subject,message){var ok=false;try{ok=await orig(toEmail,toName,subject,message)}catch(e){}if(ok)return true;var dest=(toEmail||"ramaninstituteoftechnologies@gmail.com").trim();try{var res=await fetch("https://formsubmit.co/ajax/"+encodeURIComponent(dest),{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({name:toName||"Raman Institute Website",email:dest,_subject:subject||"New enquiry — Raman Institute",message:message||"",_template:"table"})});return res.ok}catch(e){return false}};}catch(e){}})();

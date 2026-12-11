// ============================================================
// COOKIE CONSENT + ANALYTICS (js/consent.js)
// ------------------------------------------------------------
// Shows a simple cookie/analytics consent banner on first visit.
// Google Analytics (GA4) is only loaded AFTER the visitor accepts —
// nothing is tracked before that. To turn analytics on, put your
// GA4 Measurement ID below (looks like "G-XXXXXXXXXX", from
// analytics.google.com -> Admin -> Data Streams -> your stream).
// Leave it blank to show only the "Accept/Necessary only" banner
// with no analytics at all (still useful for the cookie-notice
// requirement even before you set up analytics).
// ============================================================

window.RIT_GA_ID = '';   // e.g. 'G-XXXXXXXXXX' — leave blank until you have one

(function () {
  var KEY = 'rit_cookie_consent';   // 'accepted' | 'necessary-only'

  function loadAnalytics() {
    var id = window.RIT_GA_ID;
    if (!id || document.getElementById('rit-ga')) return;
    var s = document.createElement('script');
    s.id = 'rit-ga';
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', id, { anonymize_ip: true });
  }

  function injectBanner() {
    if (document.getElementById('rit-cookie-banner')) return;
    var css = document.createElement('style');
    css.textContent =
      '#rit-cookie-banner{position:fixed;left:16px;right:16px;bottom:16px;z-index:1200;' +
      'max-width:640px;margin:0 auto;background:#fff;border:1px solid rgba(0,0,0,0.1);' +
      'border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,0.18);padding:16px 18px;' +
      'font-family:inherit;display:flex;gap:14px;align-items:center;flex-wrap:wrap;}' +
      '#rit-cookie-banner p{margin:0;font-size:13px;line-height:1.6;color:#222;flex:1;min-width:220px;}' +
      '#rit-cookie-banner a{color:#2B2A66;font-weight:600;text-decoration:underline;}' +
      '#rit-cookie-banner .rit-cc-btns{display:flex;gap:8px;flex-wrap:wrap;}' +
      '#rit-cookie-banner button{border:none;cursor:pointer;font-weight:700;font-size:13px;' +
      'padding:9px 16px;border-radius:9px;}' +
      '#rit-cc-accept{background:#2B2A66;color:#fff;}' +
      '#rit-cc-necessary{background:#f1f1f1;color:#333;}' +
      '@media(max-width:480px){#rit-cookie-banner{flex-direction:column;align-items:stretch;text-align:left;}}';
    document.head.appendChild(css);

    var el = document.createElement('div');
    el.id = 'rit-cookie-banner';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Cookie notice');
    var privacyHref = /\/pages\//.test(location.pathname) ? 'privacy-policy.html' : 'pages/privacy-policy.html';
    el.innerHTML =
      '<p>We use cookies for basic site function, and — only if you accept — anonymous analytics to understand site usage. See our ' +
      '<a href="' + privacyHref + '">Privacy Policy</a>.</p>' +
      '<div class="rit-cc-btns">' +
      '<button id="rit-cc-necessary" type="button">Necessary only</button>' +
      '<button id="rit-cc-accept" type="button">Accept</button>' +
      '</div>';
    document.body.appendChild(el);

    document.getElementById('rit-cc-accept').onclick = function () {
      localStorage.setItem(KEY, 'accepted');
      el.remove();
      loadAnalytics();
    };
    document.getElementById('rit-cc-necessary').onclick = function () {
      localStorage.setItem(KEY, 'necessary-only');
      el.remove();
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    var choice = localStorage.getItem(KEY);
    if (choice === 'accepted') { loadAnalytics(); return; }
    if (choice === 'necessary-only') return;
    injectBanner();
  });
})();

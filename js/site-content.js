// ============================================================
// RAMAN INSTITUTE — SITE CONTENT OVERRIDES (js/site-content.js)
// ------------------------------------------------------------
// Lets the Admin Dashboard's Settings/Courses editors actually
// change what visitors see. Any element tagged with data-sc="key"
// gets its text replaced with DB('settings')[key] if the admin has
// saved a value for that key — otherwise the original hand-written
// text stays exactly as-is (so nothing breaks for anyone who never
// touches the admin panel).
//
// Supported tag types:
//   data-sc="key"        -> replaces element.textContent
//   data-sc-count="key"  -> replaces element.textContent AND
//                           element's data-count attribute (used by
//                           the animated stat-counter script in main.js)
//   data-sc-tel="key"    -> replaces both the link's textContent and
//                           its href="tel:..." (value should be a
//                           plain number, e.g. "9876543210")
// ============================================================

(function (global) {
  function digitsOnly(v) { return String(v || '').replace(/[^\d+]/g, ''); }

  function applyOverrides_() {
    let settings = {};
    try { settings = (global.DB && DB.get('settings')) || {}; } catch (e) { /* ignore */ }
    if (!settings || typeof settings !== 'object') return;

    document.querySelectorAll('[data-sc]').forEach(el => {
      const key = el.getAttribute('data-sc');
      const val = settings[key];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        el.textContent = val;
      }
    });

    document.querySelectorAll('[data-sc-count]').forEach(el => {
      const key = el.getAttribute('data-sc-count');
      const val = settings[key];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        el.textContent = val;
        const num = parseInt(String(val).replace(/[^\d]/g, ''), 10);
        if (!isNaN(num)) el.setAttribute('data-count', num);
        const suffixMatch = String(val).match(/[^\d]+$/);
        if (suffixMatch) el.setAttribute('data-suffix', suffixMatch[0]);
      }
    });

    document.querySelectorAll('[data-sc-tel]').forEach(el => {
      const key = el.getAttribute('data-sc-tel');
      const val = settings[key];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        el.textContent = val; // shown exactly as typed in Admin — include "+91" etc. if wanted
        const digits = digitsOnly(val);
        if (digits) el.setAttribute('href', 'tel:' + digits);
      }
    });
  }


  // ── AUTO-UPDATING HOMEPAGE STATS ──────────────────────────────
  // Students: 350 on 11 Dec 2026, then +2 every week.
  // Courses : 15 on 8 Dec 2026, then +2 every 2 years.
  // Years   : calendar years since the institute started (FOUNDED_YEAR).
  // Satisfaction stays whatever is typed in Admin (default 98%).
  var AUTO = { foundedYear: 2024, base: new Date(2026, 11, 11), students: 350, courses: 15 };
  function autoStats() {
    var now = new Date(), base = AUTO.base;
    var weeks = Math.max(0, Math.floor((now - base) / (7 * 24 * 3600 * 1000)));
    var months = Math.max(0, (now.getFullYear() - base.getFullYear()) * 12 + now.getMonth() - base.getMonth() - (now.getDate() < base.getDate() ? 1 : 0));
    return {
      statStudents: AUTO.students + 2 * weeks,
      statCourses:  AUTO.courses + 2 * Math.floor(months / 24),
      statYears:    Math.max(1, now.getFullYear() - AUTO.foundedYear)
    };
  }
  function applyAutoStats() {
    var v = autoStats();
    document.querySelectorAll('[data-sc-count]').forEach(function (el) {
      var k = el.getAttribute('data-sc-count');
      if (v[k] === undefined) return;
      el.setAttribute('data-count', v[k]);
      el.setAttribute('data-suffix', '+');
      el.textContent = v[k] + '+';
    });
  }

  global.SiteContent = { applyOverrides: function () { applyOverrides_(); applyAutoStats(); } };

  // Run as soon as the DOM is ready — before the hero-stats counter
  // animation in main.js reads data-count, so overridden numbers count
  // up correctly instead of animating to the old hardcoded value.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', global.SiteContent.applyOverrides);
  } else {
    global.SiteContent.applyOverrides();
  }
})(window);

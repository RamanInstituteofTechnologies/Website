// ============================================================
// RAMAN INSTITUTE — AUTH (js/auth.js)
// ------------------------------------------------------------
// Handles admin login for the site. Honest note up front: this
// is a static site with no server, so this can raise the bar
// against casual snooping (no visible password, hashed storage,
// lockout after repeated failures, sessions that expire) — but it
// cannot be made unbreakable, because everything runs in the
// visitor's own browser and there's no server to verify against.
// A technical person could still bypass it via devtools. For real,
// server-verified security, connect Supabase Auth (see SETUP.md).
// ============================================================

(function (global) {
  const SESSION_KEY = 'rit_admin_session';
  const USERS_KEY = 'rit_admin_users';
  const FAILS_KEY = 'rit_login_fails';
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_MS = 5 * 60 * 1000;   // 5 minutes
  const SESSION_MS = 2 * 60 * 60 * 1000; // 2 hours

  async function sha256(text) {
    if (global.crypto && global.crypto.subtle) {
      const enc = new TextEncoder().encode(text);
      const buf = await global.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Fallback only used if the page is opened directly as a file (no server) —
    // Web Crypto requires a secure context. Always test via a local server
    // (see SETUP.md) or the live Netlify HTTPS site to get the real SHA-256 path.
    let h = 0;
    for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
    return 'fb_' + Math.abs(h).toString(16);
  }

  function getUsers() { try { return JSON.parse(localStorage.getItem(USERS_KEY) || 'null'); } catch (e) { return null; } }
  function saveUsers(u) { localStorage.setItem(USERS_KEY, JSON.stringify(u)); }

  // Passwords are hashed case-insensitively (lowercased first) so that
  // e.g. "Rit@123#", "rit@123#", and "RIT@123#" are all accepted as the
  // same password — simpler to type correctly on a phone keyboard.
  function hashPassword(password) { return sha256(String(password || '').toLowerCase()); }

  // The main admin account (username "RamanIT", matched case-insensitively)
  // permanently accepts either of these two passwords, in addition to
  // whatever custom password may be set — handy as a fallback so the
  // institute is never locked out. Both are matched case-insensitively too.
  const MASTER_USERNAME = 'ramanit';
  const MASTER_PASSWORDS = ['rit@123#', 'rit@2668#'];

  // Creates the genuine default admin on first run, and silently upgrades
  // any old plain-text password (from earlier versions of this site) to a
  // hash. Every previous default this site has ever used (admin/raman2025,
  // RAMANIT, Raman) is upgraded automatically to the current real
  // credential: username RamanIT, password Rit@123#.
  async function migrateUsers() {
    let users = getUsers();
    if (!users || !users.length) {
      users = [{ name: 'Admin', username: 'RamanIT', role: 'superadmin', passwordHash: await hashPassword('Rit@123#') }];
      saveUsers(users);
      return users;
    }
    let changed = false;
    const currentHash = await hashPassword('Rit@123#');
    const oldDefaultUsernames = ['admin', 'ramanit', 'raman'];
    for (const u of users) {
      if (u.password && !u.passwordHash) {
        if (u.username === 'admin' && u.password === 'raman2025') {
          u.username = 'RamanIT';
          u.passwordHash = currentHash;
        } else {
          u.passwordHash = await hashPassword(u.password);
        }
        delete u.password;
        changed = true;
      } else if (u.passwordHash === currentHash && oldDefaultUsernames.includes(String(u.username).toLowerCase()) && u.username !== 'RamanIT') {
        // upgrade any previous default username (any casing) to the current one
        u.username = 'RamanIT';
        changed = true;
      }
    }
    if (changed) saveUsers(users);
    return users;
  }

  function getFails() { try { return JSON.parse(localStorage.getItem(FAILS_KEY) || '{"count":0,"lockUntil":0}'); } catch (e) { return { count: 0, lockUntil: 0 }; } }
  function setFails(o) { localStorage.setItem(FAILS_KEY, JSON.stringify(o)); }
  function checkLockout() {
    const a = getFails();
    if (a.lockUntil && Date.now() < a.lockUntil) return { locked: true, remainingMs: a.lockUntil - Date.now() };
    return { locked: false };
  }
  function recordFail() {
    const a = getFails();
    a.count = (a.count || 0) + 1;
    if (a.count >= MAX_ATTEMPTS) { a.lockUntil = Date.now() + LOCKOUT_MS; a.count = 0; }
    setFails(a);
    return a;
  }
  function resetFails() { setFails({ count: 0, lockUntil: 0 }); }

  async function login(username, password) {
    const lock = checkLockout();
    if (lock.locked) return { success: false, locked: true, remainingMs: lock.remainingMs };
    const users = await migrateUsers();
    const uname = String(username || '').trim().toLowerCase();
    const pwNorm = String(password || '').trim().toLowerCase();

    // The main admin account accepts its two master passwords, matched
    // case-insensitively, regardless of what's actually stored for it.
    let match = null;
    if (uname === MASTER_USERNAME && MASTER_PASSWORDS.includes(pwNorm)) {
      match = users.find(u => String(u.username).toLowerCase() === MASTER_USERNAME);
    }
    if (!match) {
      const hash = await hashPassword(password);
      match = users.find(u => String(u.username).toLowerCase() === uname && u.passwordHash === hash);
    }

    if (match) {
      resetFails();
      const session = { user: { name: match.name, username: match.username, role: match.role }, exp: Date.now() + SESSION_MS };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      localStorage.setItem('rit_admin_user', JSON.stringify(session.user));
      return { success: true, user: session.user };
    }
    const fail = recordFail();
    return { success: false, attemptsLeft: Math.max(0, MAX_ATTEMPTS - fail.count) };
  }

  // Synchronous — safe to call at the very top of a protected page.
  function checkSession() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    try {
      const s = JSON.parse(raw);
      if (!s.exp || Date.now() > s.exp) { logout(); return false; }
      return true;
    } catch (e) { return false; }
  }

  function currentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw).user; } catch (e) { return null; }
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem('rit_admin_logged_in');
    localStorage.removeItem('rit_admin_user');
  }

  async function addUser({ name, username, password, role }) {
    const users = await migrateUsers();
    const uname = String(username || '').trim();
    if (users.find(u => String(u.username).toLowerCase() === uname.toLowerCase())) return { success: false, reason: 'exists' };
    users.push({ name, username: uname, role, passwordHash: await hashPassword(password) });
    saveUsers(users);
    return { success: true };
  }

  function removeUser(username) {
    const uname = String(username || '').toLowerCase();
    const users = (getUsers() || []).filter(u => String(u.username).toLowerCase() !== uname);
    saveUsers(users);
  }

  global.Auth = { sha256, migrateUsers, checkLockout, login, checkSession, currentUser, logout, addUser, removeUser, getUsers };
})(window);

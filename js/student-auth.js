// ============================================================
// RAMAN INSTITUTE — STUDENT AUTH (js/student-auth.js)
// ------------------------------------------------------------
// Handles student login AND self-registration for the Exam System.
// Students are the same records the admin manages under Students
// (DB 'students'), identified by an auto-generated Roll No
// (RIT001, RIT002, ...). Admin-added students are approved
// immediately; self-registered students start as approved:false
// and can't log in until an admin approves them from the Students
// panel. This is a static-site login (like Admin auth) — good
// enough to stop casual access, not a substitute for a real
// server-side auth system.
// ============================================================

(function (global) {
  const SESSION_KEY = 'rit_student_session';
  const SESSION_MS = 3 * 60 * 60 * 1000; // 3 hours

  async function sha256(text) {
    if (global.crypto && global.crypto.subtle) {
      const enc = new TextEncoder().encode(text);
      const buf = await global.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 0;
    for (let i = 0; i < text.length; i++) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
    return 'fb_' + Math.abs(h).toString(16);
  }

  // Ensures every student record has a password hash (defaults to their Roll No).
  async function ensurePasswords() {
    const students = DB.arr('students');
    let changed = false;
    for (const s of students) {
      if (!s.passwordHash) {
        s.passwordHash = await sha256(String(s.roll));
        changed = true;
      }
    }
    if (changed) DB.set('students', students);
    return students;
  }

  async function login(roll, password) {
    const students = await ensurePasswords();
    const r = String(roll || '').trim().toLowerCase();
    const match = students.find(s => String(s.roll).toLowerCase() === r);
    if (!match) return { success: false, reason: 'notfound' };
    const hash = await sha256(password || '');
    if (match.passwordHash !== hash) return { success: false, reason: 'wrongpass' };
    if (match.approved === false) return { success: false, reason: 'pending' };
    const session = {
      student: { roll: match.roll, name: match.name, course: match.course },
      exp: Date.now() + SESSION_MS
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { success: true, student: session.student };
  }

  function checkSession() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    try {
      const s = JSON.parse(raw);
      if (!s.exp || Date.now() > s.exp) { logout(); return false; }
      return true;
    } catch (e) { return false; }
  }

  function currentStudent() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw).student; } catch (e) { return null; }
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  // Used by the admin dashboard to reset a student's password back to their Roll No.
  async function resetPasswordToRoll(roll) {
    const students = DB.arr('students');
    const s = students.find(st => String(st.roll) === String(roll));
    if (!s) return false;
    s.passwordHash = await sha256(String(s.roll));
    return DB.set('students', students);
  }

  // Used by the admin dashboard to set a custom password for a student.
  async function setPassword(roll, newPassword) {
    const students = DB.arr('students');
    const s = students.find(st => String(st.roll) === String(roll));
    if (!s) return false;
    s.passwordHash = await sha256(newPassword);
    return DB.set('students', students);
  }

  // ---------- auto-generated Roll Numbers (RIT001, RIT002, ...) ----------
  // Used by both Admin's "Add Student" form and the self-registration page,
  // so numbering stays sequential and collision-free regardless of which
  // path a student came in through. Respects an optional "starting series"
  // set in Admin → Students (e.g. if you already have 400 students
  // enrolled elsewhere and don't want numbering to restart at RIT001).
  function generateNextRollNo() {
    const students = DB.arr('students');
    let maxNum = 0;
    students.forEach(s => {
      const m = String(s.roll || '').match(/^RIT(\d+)$/i);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    const settings = (global.DB && DB.get('settings')) || {};
    const startAt = parseInt(settings.rollNumberStart, 10) || 1;
    const next = Math.max(maxNum, startAt - 1) + 1;
    return 'RIT' + String(next).padStart(3, '0');
  }

  // ---------- self-registration (pending Admin approval) ----------
  // Password is optional — a student who registers via Google Sign-In
  // doesn't need one (they'll always log in with Google); a random
  // internal password is still generated so the record has a valid hash,
  // but it's never shown or intended to be used. Admin can set a real
  // Roll No + password for them later from the Students panel if needed
  // as a fallback login method.
  async function register({ name, course, phone, parentPhone, email, password }) {
    if (!name || !name.trim()) return { success: false, reason: 'noname' };
    if (!course) return { success: false, reason: 'nocourse' };
    if (password && password.length < 4) return { success: false, reason: 'weakpass' };

    const students = DB.arr('students');
    const roll = generateNextRollNo();
    const effectivePassword = password || (Math.random().toString(36).slice(2) + Date.now());
    const passwordHash = await sha256(effectivePassword);
    const record = {
      roll, name: name.trim(), course,
      phone: phone || '', parentPhone: parentPhone || '', email: email || '',
      joinDate: new Date().toISOString().split('T')[0],
      addedAt: new Date().toISOString(),
      passwordHash,
      approved: false,       // must be approved by an admin before they can log in
      registeredBySelf: true,
      registeredViaGoogle: !!email
    };
    students.push(record);
    DB.set('students', students);
    return { success: true, roll };
  }


  // Uses Supabase Auth (already loaded via DB.cloud.client()) — no separate
  // library needed. A student's Google account is matched to their student
  // record by comparing the signed-in Gmail address to the "Email" field
  // Admin sets on their profile (Admin → Students → Add/Edit Student).
  // Requires cloud sync to be configured AND Google enabled as a provider
  // in the Supabase dashboard (Authentication → Providers → Google).

  async function startGoogleLogin() {
    if (!(global.DB && DB.cloud && DB.cloud.isOn())) {
      alert('Google Sign-In needs cloud sync set up first. Ask your Admin, or log in with your Roll Number below.');
      return;
    }
    const sb = await DB.cloud.client();
    if (!sb) {
      alert('Could not reach Google Sign-In right now. Please try again, or log in with your Roll Number below.');
      return;
    }
    await sb.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.href.split('?')[0].split('#')[0] }
    });
  }

  async function getGoogleSession() {
    if (!(global.DB && DB.cloud && DB.cloud.isOn())) return null;
    const sb = await DB.cloud.client();
    if (!sb) return null;
    try {
      const { data } = await sb.auth.getSession();
      return (data && data.session) ? data.session : null;
    } catch (e) { return null; }
  }

  // Call this on the login page after redirect back from Google. Returns:
  //   { success:true, student }              — matched and logged in
  //   { success:false, reason:'nosession' }   — no Google session active
  //   { success:false, reason:'unlinked', email } — signed into Google,
  //     but no student record has this email set
  async function tryCompleteGoogleLogin() {
    const session = await getGoogleSession();
    if (!session || !session.user || !session.user.email) return { success: false, reason: 'nosession' };
    const email = session.user.email.trim().toLowerCase();
    const students = DB.arr('students');
    const match = students.find(s => (s.email || '').trim().toLowerCase() === email);
    if (!match) return { success: false, reason: 'unlinked', email };
    if (match.approved === false) return { success: false, reason: 'pending' };
    const sessionObj = {
      student: { roll: match.roll, name: match.name, course: match.course },
      exp: Date.now() + SESSION_MS
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    return { success: true, student: sessionObj.student };
  }

  // Signs out of the Google/Supabase Auth session specifically (used when
  // a signed-in Google account doesn't match any student, so they can try
  // a different account or fall back to Roll No login).
  async function signOutGoogle() {
    if (!(global.DB && DB.cloud && DB.cloud.isOn())) return;
    const sb = await DB.cloud.client();
    if (sb) { try { await sb.auth.signOut(); } catch (e) { /* ignore */ } }
  }

  global.StudentAuth = {
    sha256, ensurePasswords, login, checkSession, currentStudent, logout,
    resetPasswordToRoll, setPassword, generateNextRollNo, register,
    startGoogleLogin, tryCompleteGoogleLogin, signOutGoogle, getGoogleSession
  };
})(window);

// ============================================================
// RAMAN INSTITUTE — EXAM ENGINE (js/exam.js)
// ------------------------------------------------------------
// Shared logic used by pages/exam.html (taking an exam) and
// pages/student-dashboard.html (choosing a course/set, viewing
// past results). Results are cached locally under DB('examresults')
// for instant display, and — when cloud sync is configured — also
// written as individual rows to Supabase's `exam_results` table
// (see /supabase/schema.sql), so many students submitting within
// the same second never overwrite each other's scores.
// ============================================================

(function (global) {
  const SECONDS_PER_QUESTION = 45; // 50 Qs -> 37.5 min; rounded per-question timing

  function startAttempt(courseId, setId) {
    const questions = ExamData.getQuestions(courseId, setId);
    if (!questions.length) return null;
    const attempt = {
      courseId, setId,
      questions,
      answers: new Array(questions.length).fill(null),
      startedAt: Date.now(),
      durationSec: questions.length * SECONDS_PER_QUESTION,
      totalPausedMs: 0 // accumulated time spent locked (tab-switch) — excluded from the timer
    };
    sessionStorage.setItem('rit_exam_attempt', JSON.stringify(attempt));
    return attempt;
  }

  function getAttempt() {
    const raw = sessionStorage.getItem('rit_exam_attempt');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function saveAttempt(attempt) {
    sessionStorage.setItem('rit_exam_attempt', JSON.stringify(attempt));
  }

  function clearAttempt() {
    sessionStorage.removeItem('rit_exam_attempt');
  }

  function scoreAttempt(attempt) {
    let correct = 0;
    attempt.questions.forEach((qz, i) => {
      if (attempt.answers[i] === qz.answer) correct++;
    });
    const total = attempt.questions.length;
    const percent = total ? Math.round((correct / total) * 100) : 0;
    return { correct, total, percent, wrong: total - correct };
  }

  function myResults(roll) {
    return DB.arr('examresults')
      .filter(r => String(r.roll) === String(roll))
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  }

  // The most recent completed attempt for this student on this course,
  // regardless of which set was randomly given — since students no longer
  // pick a set, "already done this course" is what matters, not the set.
  function findLatestResult(roll, courseId) {
    const matches = DB.arr('examresults')
      .filter(r => String(r.roll) === String(roll) && r.courseId === courseId)
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    return matches[0] || null;
  }

  // Pulls real submitted results from the per-row cloud table (safe under
  // concurrent submissions — see submitAttempt below) and merges them into
  // the local cache. Call this before checks that need to be accurate
  // across devices (e.g. "has this student already taken this exam?").
  // Silently does nothing if cloud sync isn't configured — local cache is
  // then the only source of truth, same as before.
  async function refreshResultsFromCloud(filter) {
    if (!(global.DB && DB.cloud && DB.cloud.isOn())) return DB.arr('examresults');
    const rows = await DB.cloud.selectRows('exam_results', filter || null);
    if (!rows || !rows.length) return DB.arr('examresults');
    const mapped = rows.map(r => ({
      id: r.id, roll: r.roll, name: r.name,
      courseId: r.course_id, courseName: r.course_name, setId: r.set_id,
      correct: r.correct, total: r.total, percent: r.percent,
      submittedAt: r.submitted_at, timeTakenSec: r.time_taken_sec
    }));
    const local = DB.arr('examresults');
    const byId = {};
    local.forEach(r => { byId[r.id] = r; });
    mapped.forEach(r => { byId[r.id] = r; }); // cloud rows are authoritative
    const merged = Object.values(byId);
    DB.setLocalOnly('examresults', merged);
    return merged;
  }

  // ---------- one-attempt-per-course + admin unlock ----------
  // Unlocks are stored as a simple map of "roll::courseId" -> true. A
  // student can attempt a course if they have never completed it, OR if
  // an admin has explicitly unlocked a retake for them. The unlock is
  // single-use — it's cleared automatically the moment they submit again.
  function unlockKey(roll, courseId) { return String(roll) + '::' + courseId; }

  function isUnlocked(roll, courseId) {
    const unlocks = DB.get('examUnlocks') || {};
    return !!unlocks[unlockKey(roll, courseId)];
  }

  function setUnlocked(roll, courseId, value) {
    const unlocks = DB.get('examUnlocks') || {};
    const key = unlockKey(roll, courseId);
    if (value) unlocks[key] = true; else delete unlocks[key];
    return DB.set('examUnlocks', unlocks);
  }

  function canAttempt(roll, courseId) {
    const latest = findLatestResult(roll, courseId);
    if (!latest) return true; // never taken it — free to start
    return isUnlocked(roll, courseId); // already taken — only if admin unlocked it
  }

  // ---------- anti-cheat: lock on tab-switch, admin unlock, resume ----------
  // If a student switches away from the exam tab/app mid-attempt, the exam
  // locks — a full-screen overlay blocks all interaction and no further
  // answers can be given. Only an admin can unlock it (from the Online
  // Exams & Results panel). When unlocked, the student resumes on the SAME
  // question with the SAME answers already given — the time spent locked
  // is not counted against their remaining time.
  function lockKey(roll, courseId) { return String(roll) + '::' + courseId; }

  function lockExam(roll, courseId, reason) {
    const locks = DB.get('examLocks') || {};
    locks[lockKey(roll, courseId)] = { lockedAt: Date.now(), reason: reason || 'switched away from the exam tab' };
    return DB.set('examLocks', locks);
  }

  // Returns the lock record ({lockedAt, reason}) if locked, else null.
  function getLock(roll, courseId) {
    const locks = DB.get('examLocks') || {};
    return locks[lockKey(roll, courseId)] || null;
  }

  // Admin action: clears the lock. Returns the paused duration in ms so the
  // caller can add it to the attempt's accumulated pause time before
  // resuming the timer.
  function unlockExam(roll, courseId) {
    const locks = DB.get('examLocks') || {};
    const key = lockKey(roll, courseId);
    const rec = locks[key];
    delete locks[key];
    DB.set('examLocks', locks);
    return rec ? (Date.now() - rec.lockedAt) : 0;
  }

  // Submits and records a result. When cloud sync is on, the result is
  // written as its OWN row (INSERT) in the `exam_results` table — not by
  // overwriting one shared blob — so many students submitting within the
  // same second never overwrite each other's scores. The local blob cache
  // is still updated too (for instant same-device display and as an
  // offline fallback), but it's no longer what other devices rely on.
  async function submitAttempt(student, attempt) {
    const score = scoreAttempt(attempt);
    const result = {
      id: DB.uid(),
      roll: student.roll,
      name: student.name,
      courseId: attempt.courseId,
      courseName: ExamData.getCourseName(attempt.courseId),
      setId: attempt.setId,
      correct: score.correct,
      total: score.total,
      percent: score.percent,
      submittedAt: new Date().toISOString(),
      timeTakenSec: Math.round((Date.now() - attempt.startedAt) / 1000)
    };

    const results = DB.arr('examresults');
    results.push(result);
    DB.setLocalOnly('examresults', results); // local cache — safe, not the shared blob path

    if (global.DB && DB.cloud && DB.cloud.isOn()) {
      await DB.cloud.insertRow('exam_results', {
        id: result.id, roll: result.roll, name: result.name,
        course_id: result.courseId, course_name: result.courseName, set_id: result.setId,
        correct: result.correct, total: result.total, percent: result.percent,
        submitted_at: result.submittedAt, time_taken_sec: result.timeTakenSec
      });
    }

    clearAttempt();
    setUnlocked(student.roll, attempt.courseId, false); // consume any retake unlock
    return result;
  }

  global.Exam = {
    SECONDS_PER_QUESTION,
    startAttempt, getAttempt, saveAttempt, clearAttempt,
    scoreAttempt, submitAttempt, myResults, refreshResultsFromCloud,
    findLatestResult, canAttempt, isUnlocked, setUnlocked,
    lockExam, getLock, unlockExam
  };
})(window);

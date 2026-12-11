// ============================================================
// RAMAN INSTITUTE — AI QUESTION PAPER GENERATOR (js/question-papers.js)
// ------------------------------------------------------------
// Admin Dashboard -> "Question Papers" panel. Lets an admin/teacher:
//   1. Pick a Class (1-10) and Subject
//   2. Save/update the syllabus for that Class+Subject (remembered)
//   3. Pick a Total Marks value (50-100)
//   4. Generate a full question paper with AI (sections, marks
//      distribution, and an optional answer key), formatted for print
//   5. Download/print it as a PDF, and browse previously generated papers
//
// This site has no backend server (works on plain static hosting like
// Hostinger), so the AI call is made directly from the browser using
// an API key the admin enters in Settings -> AI Question Papers. It
// supports any OpenAI-compatible chat-completions endpoint, and also
// understands Anthropic's native Messages API format automatically
// (detected from the endpoint URL).
// ============================================================

(function (global) {
  const CLASSES = ['Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10'];
  const SUBJECTS = ['Maths','English','Science','Social Studies','Hindi','EVS','Computer'];
  const MARKS_OPTIONS = [50,55,60,65,70,75,80,85,90,95,100];

  let currentPaper = null; // last generated paper object, for download/regenerate

  function syllabusKey(cls, subj) { return cls + '||' + subj; }

  function populateSelects() {
    const clsEl = document.getElementById('qpClass');
    const subjEl = document.getElementById('qpSubject');
    const marksEl = document.getElementById('qpMarks');
    if (clsEl && !clsEl.options.length) CLASSES.forEach(c => clsEl.add(new Option(c, c)));
    if (subjEl && !subjEl.options.length) SUBJECTS.forEach(s => subjEl.add(new Option(s, s)));
    if (marksEl && !marksEl.options.length) MARKS_OPTIONS.forEach(m => marksEl.add(new Option(m + ' Marks', m)));
  }

  function initPanel() {
    populateSelects();
    if (!document.getElementById('qpDuration').value) document.getElementById('qpDuration').value = '2 Hours';
    onClassSubjectChange();
    renderHistory();
    if (global.refreshAiBadge) global.refreshAiBadge();
  }

  function onClassSubjectChange() {
    const cls = document.getElementById('qpClass').value;
    const subj = document.getElementById('qpSubject').value;
    const all = DB.get('qpSyllabus') || {};
    const saved = all[syllabusKey(cls, subj)] || '';
    document.getElementById('qpSyllabus').value = saved;
    document.getElementById('qpSyllabusSavedNote').textContent = saved ? '✅ Syllabus saved for ' + cls + ' — ' + subj : '';
    document.getElementById('qpPreviewCard').style.display = 'none';
  }

  function saveSyllabus() {
    const cls = document.getElementById('qpClass').value;
    const subj = document.getElementById('qpSubject').value;
    const text = document.getElementById('qpSyllabus').value.trim();
    const all = DB.get('qpSyllabus') || {};
    all[syllabusKey(cls, subj)] = text;
    DB.set('qpSyllabus', all);
    document.getElementById('qpSyllabusSavedNote').textContent = '✅ Syllabus saved for ' + cls + ' — ' + subj;
    toast('💾 Syllabus saved');
  }

  // The AI key never reaches the browser: this calls ai-papers.php on your
  // server, which holds the key (api/secrets.php) and builds the prompt.
  async function callAI(params) {
    const res = await fetch('/ai-papers.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((data && data.error) || 'Could not generate the paper. Please try again.');
    return data.text || '';
  }

  function parsePaperJson(raw) {
    let text = (raw || '').trim();
    // Strip ```json ... ``` or ``` ... ``` fences if the model added them anyway.
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    const first = text.indexOf('{');
    const last = text.lastIndexOf('}');
    if (first >= 0 && last > first) text = text.slice(first, last + 1);
    return JSON.parse(text);
  }

  async function generate() {
    const cls = document.getElementById('qpClass').value;
    const subj = document.getElementById('qpSubject').value;
    const marks = document.getElementById('qpMarks').value;
    const duration = document.getElementById('qpDuration').value.trim() || '2 Hours';
    const syllabus = document.getElementById('qpSyllabus').value.trim();
    const extraNote = document.getElementById('qpExtraNote').value.trim();
    const includeKey = document.getElementById('qpIncludeKey').checked;
    const statusEl = document.getElementById('qpGenStatus');
    const btn = document.getElementById('qpGenerateBtn');

    btn.disabled = true;
    statusEl.textContent = '🤖 Generating your question paper… this can take 10-30 seconds.';
    try {
      const raw = await callAI({ className: cls, subject: subj, marks: Number(marks), syllabus, extraNote, includeKey });
      const paper = parsePaperJson(raw);
      paper.className = paper.className || cls;
      paper.subject = paper.subject || subj;
      paper.totalMarks = paper.totalMarks || marks;
      paper.duration = duration;
      paper.includeKey = includeKey;
      paper.generatedAt = new Date().toISOString();
      currentPaper = paper;
      renderPreview(paper);
      saveToHistory(paper);
      statusEl.textContent = '✅ Generated — review below, then Download / Print.';
      toast('🤖 Question paper generated');
    } catch (err) {
      console.error('QP generate error', err);
      statusEl.textContent = '⚠️ ' + (err && err.message ? err.message : 'Could not generate the paper. Please try again.');
      toast('⚠️ Generation failed — see the note below the button', 'rgba(239,68,68,0.5)');
    } finally {
      btn.disabled = false;
    }
  }

  function regenerate() { generate(); }

  function renderPreview(paper) {
    document.getElementById('qpPreviewCard').style.display = 'block';
    document.getElementById('qpPreviewBody').innerHTML = paperToHtml(paper, DB.get('settings') || {});
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function paperToHtml(paper, settings) {
    const instituteName = (settings && settings.name) || 'Raman Institute of Technologies';
    let sectionsHtml = '';
    let qNo = 1;
    (paper.sections || []).forEach(sec => {
      sectionsHtml += `<h3 style="margin:22px 0 4px;font-size:15px;">${escapeHtml(sec.name)} <span style="font-weight:400;font-size:12px;color:#555;">(${escapeHtml(sec.marksEach)} marks each)</span></h3>`;
      if (sec.instructions) sectionsHtml += `<p style="font-size:12.5px;color:#555;margin:0 0 10px;font-style:italic;">${escapeHtml(sec.instructions)}</p>`;
      (sec.questions || []).forEach(q => {
        sectionsHtml += `<div style="margin-bottom:10px;font-size:13.5px;line-height:1.6;"><strong>${qNo}.</strong> ${escapeHtml(q.text)}`;
        if (q.options && q.options.length) {
          sectionsHtml += `<div style="margin:4px 0 0 22px;">` + q.options.map((o, i) => `<div>(${String.fromCharCode(97+i)}) ${escapeHtml(o)}</div>`).join('') + `</div>`;
        }
        sectionsHtml += `</div>`;
        qNo++;
      });
    });

    let keyHtml = '';
    if (paper.includeKey) {
      let kNo = 1;
      let keyItems = '';
      (paper.sections || []).forEach(sec => {
        (sec.questions || []).forEach(q => {
          keyItems += `<div style="margin-bottom:6px;font-size:13px;"><strong>${kNo}.</strong> ${escapeHtml(q.answer || '—')}</div>`;
          kNo++;
        });
      });
      keyHtml = `<div style="page-break-before:always;margin-top:24px;"><h2 style="font-size:16px;">Answer Key — ${escapeHtml(paper.className)} ${escapeHtml(paper.subject)}</h2>${keyItems}</div>`;
    }

    return `
      <div style="font-family:Georgia,serif;color:#111;">
        <div style="text-align:center;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:14px;">
          <h1 style="font-size:19px;margin:0 0 4px;">${escapeHtml(instituteName)}</h1>
          <h2 style="font-size:15px;margin:0;">${escapeHtml(paper.className)} — ${escapeHtml(paper.subject)} — Question Paper</h2>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:14px;">
          <span>Time: ${escapeHtml(paper.duration)}</span>
          <span>Maximum Marks: ${escapeHtml(paper.totalMarks)}</span>
        </div>
        <p style="font-size:12.5px;font-style:italic;margin-bottom:10px;">All questions are compulsory unless stated otherwise.</p>
        ${sectionsHtml}
        ${keyHtml}
      </div>`;
  }

  function downloadPdf() {
    if (!currentPaper) { toast('⚠️ Generate a paper first'); return; }
    const html = paperToHtml(currentPaper, DB.get('settings') || {});
    const w = window.open('', '_blank');
    if (!w) { toast('⚠️ Please allow popups to download the PDF'); return; }
    w.document.write(`<!DOCTYPE html><html><head><title>${escapeHtml(currentPaper.className)} - ${escapeHtml(currentPaper.subject)}</title>
      <style>@media print{body{margin:0;}} body{margin:24px;}</style></head><body>${html}</body></html>`);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 400); // give the browser a moment to render before opening the print dialog
  }

  function saveToHistory(paper) {
    const list = DB.arr('questionPapers');
    list.unshift(paper); // newest first
    if (list.length > 100) list.length = 100; // keep the list from growing forever
    DB.set('questionPapers', list);
    renderHistory();
  }

  function renderHistory() {
    const tb = document.getElementById('qpHistoryBody');
    if (!tb) return;
    const list = DB.arr('questionPapers');
    if (!list.length) { tb.innerHTML = '<tr><td colspan="5" style="color:rgba(var(--navy-rgb),0.3);text-align:center;padding:16px;">No question papers generated yet</td></tr>'; return; }
    tb.innerHTML = list.map((p, i) => `<tr>
      <td>${escapeHtml(p.className)}</td>
      <td>${escapeHtml(p.subject)}</td>
      <td>${escapeHtml(p.totalMarks)}</td>
      <td style="font-size:12px;">${new Date(p.generatedAt).toLocaleString()}</td>
      <td><button class="btn-o" style="font-size:11px;padding:5px 9px;" onclick="QP.viewHistoryItem(${i})">👀 View</button></td>
    </tr>`).join('');
  }

  function viewHistoryItem(i) {
    const list = DB.arr('questionPapers');
    const p = list[i];
    if (!p) return;
    currentPaper = p;
    renderPreview(p);
    document.getElementById('qpPreviewCard').scrollIntoView({ behavior: 'smooth' });
  }

  global.QP = { initPanel, onClassSubjectChange, saveSyllabus, generate, regenerate, downloadPdf, viewHistoryItem, CLASSES, SUBJECTS, MARKS_OPTIONS };
})(window);

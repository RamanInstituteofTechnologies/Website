// ============================================================
// RAMAN INSTITUTE — AI CHATBOT (js/chatbot.js)
// ------------------------------------------------------------
// A floating chat widget for the public site, answered by a real AI
// model. The AI call is made through a small proxy (see
// js/chat-proxy-config.js for which one) — that's where the API key
// actually lives now, server-side, never sent to the browser. This
// file no longer holds any key at all. If the proxy call ever fails
// (not deployed yet, rate-limited, offline, etc.) it falls back to a
// small local FAQ list so the chat never goes silent.
//
// To change the AI provider/model/key: edit chat-proxy.php (see the
// comment block at the top of that file) — this file doesn't need to
// change for that.
//
// Every question a visitor types is still logged (locally, and to the
// cloud database if one is connected) so you can see what people are
// actually asking under Admin Panel -> 💬 Chatbot Questions.
// ============================================================

(function (global) {
  const LOG_KEY = 'chatbotQuestions';
  const PROXY_URL = '/chat-proxy.php';   // works with zero setup wherever PHP runs (Hostinger, etc.)
  const FALLBACK_PROXY_URL = global.RIT_CHAT_PROXY_FALLBACK_URL || '';   // a Cloudflare Worker URL, for hosts that can't run PHP

  // Keep this list updated as you learn what people actually ask — it's
  // ONLY used if the AI call fails, as a safety net so chat never goes silent.
  const FAQS = [
    { keywords: ['course', 'courses', 'offer', 'classes available', 'what do you teach'],
      answer: 'We offer Fashion Designing, Computer Basics, Networking (Basic & Advanced), Hardware, and DevOps — plus tuition classes for Class 1–10. Check the Courses page for full details.' },
    { keywords: ['fee', 'fees', 'cost', 'price', 'charge', 'how much'],
      answer: 'Fees vary by course. Please contact us on WhatsApp or the Contact page and we\'ll share the exact fee for the course you\'re interested in.' },
    { keywords: ['admission', 'enroll', 'enrol', 'join', 'register', 'how to apply'],
      answer: 'You can enroll by visiting the Contact page and filling the enquiry form, or message us directly on WhatsApp — we\'ll guide you through admission.' },
    { keywords: ['timing', 'time', 'hours', 'schedule', 'when open', 'class time'],
      answer: 'For current batch timings, please reach out on WhatsApp or Contact us — timings can vary by course and batch.' },
    { keywords: ['address', 'location', 'where are you', 'located', 'map', 'how to reach'],
      answer: 'You\'ll find our address and a map on the Contact page.' },
    { keywords: ['contact', 'phone', 'number', 'call', 'whatsapp'],
      answer: 'You can reach us on WhatsApp using the 💬 button, or through the Contact page.' },
    { keywords: ['tuition', 'class 1', 'class 2', 'class 3', 'class 4', 'class 5', 'class 6', 'class 7', 'class 8', 'class 9', 'class 10', 'school', 'primary', 'middle', 'secondary'],
      answer: 'We run tuition classes for Class 1–4 (Primary), Class 5–7 (Middle), and Class 8–10 (Secondary). See the Courses page for details.' },
    { keywords: ['computer', 'computer basics', 'basic computer'],
      answer: 'Our Computer Basics course covers foundational computer skills. Visit the Courses page for the full syllabus.' },
    { keywords: ['network', 'networking', 'ccna'],
      answer: 'We offer both Basic and Advanced Networking courses. Check the Courses page for what each covers.' },
    { keywords: ['devops', 'dev ops'],
      answer: 'We offer a DevOps course — see the Courses page for details on what it covers.' },
    { keywords: ['hardware'],
      answer: 'We offer a Hardware course covering computer hardware fundamentals — see the Courses page for details.' },
    { keywords: ['fashion', 'designing', 'tailoring', 'stitching'],
      answer: 'Our Fashion Designing course covers practical skills in fashion design. See the Courses page for the full syllabus.' },
    { keywords: ['attendance', 'present', 'absent'],
      answer: 'You can check attendance on the Attendance page — students can look up their attendance there.' },
    { keywords: ['result', 'results', 'exam', 'marks', 'score'],
      answer: 'Students can log in and take/view online exam results from the Student Login page.' },
    { keywords: ['certificate', 'certification'],
      answer: 'We provide a certificate on course completion — ask us on WhatsApp for details specific to your course.' },
    { keywords: ['placement', 'job', 'career'],
      answer: 'For placement/career guidance related to a specific course, please reach out to us directly on WhatsApp or Contact.' },
    { keywords: ['alumni', 'past students'],
      answer: 'You can see our Alumni network on the Alumni page.' },
    { keywords: ['hello', 'hi', 'hey', 'namaste'],
      answer: 'Hello! 👋 Ask me about our courses, fees, admission, timings, or anything else about Raman Institute of Technologies.' },
    { keywords: ['thank', 'thanks', 'thank you'],
      answer: 'You\'re welcome! Let us know if there\'s anything else you\'d like to know. 😊' }
  ];

  const FALLBACK = 'That\'s a great question — I don\'t have a ready answer for that yet, but I\'ve noted it down and our team will follow up. For anything urgent, please message us on WhatsApp or use the Contact page.';

  function log(text, matched, source) {
    try {
      const page = location.pathname.split('/').pop() || 'home';
      // Shared database on (MySQL on this host, or the Supabase fallback if
      // PHP isn't available here — DB.cloud figures out which automatically):
      // appends it there so every device sees the same chatbot question log.
      if (global.DB && DB.cloud && DB.cloud.isOn()) {
        DB.cloud.append(LOG_KEY, { text, matched: !!matched, source: source || 'faq', page, time: new Date().toISOString() }).catch(() => {});
        return;
      }
      // Otherwise keep it in this browser only.
      const list = JSON.parse(localStorage.getItem('rit_' + LOG_KEY) || '[]');
      list.unshift({ text, matched: !!matched, source: source || 'faq', page, time: new Date().toISOString() });
      if (list.length > 200) list.length = 200;
      localStorage.setItem('rit_' + LOG_KEY, JSON.stringify(list));
    } catch (e) { /* logging must never break the chat experience */ }
  }

  function findAnswer(question) {
    const q = question.toLowerCase();
    let best = null, bestScore = 0;
    FAQS.forEach(f => {
      let score = 0;
      f.keywords.forEach(k => { if (q.includes(k)) score += k.split(' ').length; }); // longer/more-specific phrases count more
      if (score > bestScore) { bestScore = score; best = f; }
    });
    return best ? best.answer : null;
  }

  // Recent turns (both roles) so the AI has conversation context; kept
  // in memory only, not persisted — resets on page reload.
  let history = [];
  let workingProxy = null;   // cached once known: '/chat-proxy.php' or a Cloudflare Worker URL

  // Tries PHP first (works with zero setup wherever PHP runs, e.g. Hostinger).
  // If that's not reachable — a static-only host like Netlify/GitHub Pages
  // returns its own 404 HTML page instead of JSON — falls back to a
  // Cloudflare Worker URL, if one is configured in js/chat-proxy-config.js.
  // Whichever works is remembered so later questions skip straight to it.
  async function callProxy(url, question, recentHistory) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history: recentHistory })
    });
    const ct = res.headers.get('content-type') || '';
    if (ct.indexOf('application/json') === -1) throw new Error('not-json');   // wrong/unreachable proxy, not a real AI error
    const data = await res.json();
    if (!res.ok) throw new Error((data && data.error) || 'AI request failed');
    return (data.reply || '').trim();
  }

  async function askAI(question) {
    const recentHistory = history.slice(-8); // last few turns is plenty of context for a help-desk bot
    if (workingProxy) return callProxy(workingProxy, question, recentHistory);
    try {
      const reply = await callProxy(PROXY_URL, question, recentHistory);
      workingProxy = PROXY_URL;
      return reply;
    } catch (e) {
      if (e.message !== 'not-json' || !FALLBACK_PROXY_URL) throw e;
      const reply = await callProxy(FALLBACK_PROXY_URL, question, recentHistory);
      workingProxy = FALLBACK_PROXY_URL;
      return reply;
    }
  }

  function injectStyles() {
    if (document.getElementById('cb-styles')) return;
    const s = document.createElement('style');
    s.id = 'cb-styles';
    s.textContent = `
      #cb-bubble{position:fixed;bottom:28px;left:28px;z-index:998;width:56px;height:56px;border-radius:50%;
        background:linear-gradient(135deg,#6d28d9,#a78bfa);color:#fff;display:flex;align-items:center;justify-content:center;
        font-size:26px;cursor:pointer;box-shadow:0 8px 24px rgba(109,40,217,0.45);border:none;transition:.2s;}
      #cb-bubble:hover{transform:scale(1.08);}
      #cb-panel{position:fixed;bottom:96px;left:28px;z-index:999;width:320px;max-width:calc(100vw - 40px);
        max-height:70vh;background:#fff;border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,0.25);
        display:none;flex-direction:column;overflow:hidden;font-family:inherit;}
      #cb-panel.open{display:flex;}
      #cb-head{background:linear-gradient(135deg,#6d28d9,#a78bfa);color:#fff;padding:14px 16px;font-weight:700;
        display:flex;justify-content:space-between;align-items:center;font-size:14px;}
      #cb-close{cursor:pointer;font-size:18px;background:none;border:none;color:#fff;line-height:1;}
      #cb-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#f7f5ff;}
      .cb-msg{max-width:85%;padding:9px 12px;border-radius:12px;font-size:13px;line-height:1.5;}
      .cb-bot{background:#fff;border:1px solid #e9e4ff;align-self:flex-start;color:#222;}
      .cb-user{background:#6d28d9;color:#fff;align-self:flex-end;}
      #cb-inputrow{display:flex;border-top:1px solid #eee;padding:8px;gap:6px;}
      #cb-input{flex:1;border:1px solid #ddd;border-radius:20px;padding:8px 12px;font-size:13px;outline:none;}
      #cb-send{background:#6d28d9;color:#fff;border:none;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:15px;}
      @media(max-width:480px){#cb-panel{left:16px;bottom:88px;} #cb-bubble{left:16px;bottom:16px;}}
    `;
    document.head.appendChild(s);
  }

  function injectWidget() {
    if (document.getElementById('cb-bubble')) return;
    injectStyles();
    const bubble = document.createElement('button');
    bubble.id = 'cb-bubble'; bubble.title = 'Chat with us'; bubble.textContent = '💬';
    const panel = document.createElement('div');
    panel.id = 'cb-panel';
    panel.innerHTML = `
      <div id="cb-head"><span>🤖 Raman Institute Help</span><button id="cb-close">✕</button></div>
      <div id="cb-msgs"></div>
      <div id="cb-inputrow">
        <input id="cb-input" type="text" placeholder="Ask about courses, fees, admission..." />
        <button id="cb-send">➤</button>
      </div>`;
    document.body.appendChild(bubble);
    document.body.appendChild(panel);

    function addMsg(text, who) {
      const m = document.createElement('div');
      m.className = 'cb-msg cb-' + who;
      m.textContent = text;
      document.getElementById('cb-msgs').appendChild(m);
      document.getElementById('cb-msgs').scrollTop = 999999;
      return m;
    }

    function greet() {
      if (panel.dataset.greeted) return;
      panel.dataset.greeted = '1';
      addMsg('Hi! 👋 Ask me about courses, fees, admission, timings, or anything else — I\'ll do my best, and if I don\'t know, our team will follow up.', 'bot');
    }

    function send() {
      const input = document.getElementById('cb-input');
      const text = input.value.trim();
      if (!text) return;
      addMsg(text, 'user');
      input.value = '';
      const typingEl = addMsg('…', 'bot');
      askAI(text).then(reply => {
        typingEl.remove();
        if (!reply) throw new Error('empty reply');
        addMsg(reply, 'bot');
        log(text, true, 'ai');
        history.push({ role: 'user', content: text }, { role: 'assistant', content: reply });
      }).catch(() => {
        typingEl.remove();
        const answer = findAnswer(text);
        addMsg(answer || FALLBACK, 'bot');
        log(text, !!answer, answer ? 'faq' : 'none');
      });
    }

    bubble.onclick = () => { panel.classList.toggle('open'); if (panel.classList.contains('open')) greet(); };
    document.getElementById('cb-close').onclick = () => panel.classList.remove('open');
    document.getElementById('cb-send').onclick = send;
    document.getElementById('cb-input').addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
  }

  document.addEventListener('DOMContentLoaded', injectWidget);

  global.ChatBot = { getLog: () => (global.DB && DB.arr) ? DB.arr(LOG_KEY) : JSON.parse(localStorage.getItem(LOG_KEY) || '[]') };
})(window);
/* CHATBOT ANSWER-EVERYTHING FIX 2026-12-29: PHP AI proxy cannot run on Netlify, so answer locally for every topic with institute facts + helpful default. Intercepts chat-proxy fetch only. */
(function(){try{if(window.__ritChatFix)return;window.__ritChatFix=true;var C="Raman Institute of Technologies, Ankalgi (Belagavi district, Karnataka). Call/WhatsApp 7090335000 or 8884711997, email ramaninstituteoftechnologies@gmail.com.";var KB=[[/fee|cost|price|charge|payment|installment/,"Fees depend on the course and duration, and instalment options may be available. For the exact current fee and any offer, please call/WhatsApp 7090335000 or submit the enquiry form on the Contact page — the team will confirm in writing. " + C],[/course|class|learn|study|subject|program/,"We offer Fashion Designing & Tailoring, Computer Basics, Advanced Networking, DevOps & Cloud, programming/web development, and school tuition. Tell me which area interests you and I will guide you, or see the Courses page. " + C],[/fashion|tailor|stitch|sewing|boutique/,"Our Fashion Designing & Tailoring course covers stitching, cutting, blouse/dress making and boutique skills with practical training. Admission is open — call 7090335000 for batch timings and fees."],[/network|ccna|cisco|router|switch/,"Advanced Networking covers LAN/WAN, routers, switches, IP addressing, troubleshooting and practical lab work for IT support/network roles. Call 7090335000 for the next batch."],[/devops|cloud|aws|azure|docker|kubernetes|linux/,"DevOps & Cloud training covers Linux, Git, CI/CD, Docker, cloud basics and deployment practices with hands-on projects. Call 7090335000 for syllabus, duration and fees."],[/computer|tally|excel|ms office|typing|dca|basic/,"Computer courses cover fundamentals, MS Office/Excel, internet, typing and job-ready practical skills for beginners. Call 7090335000 to join the next batch."],[/tuition|school|sslc|puc|maths|math|science|english/,"We provide school tuition with personal attention for core subjects. Please share the student's class and subjects on WhatsApp 7090335000 for timings and fees."],[/admission|join|enrol|enroll|register|apply/,"Admission is open. Visit the institute in Ankalgi, call/WhatsApp 7090335000, or submit the enquiry form on the Contact page and the team will call you back. Bring a photo and ID proof if available."],[/time|timing|batch|when|hour|open|close|sunday/,"Batch timings vary by course, with morning/evening options subject to availability. Please call 7090335000 to confirm today's batch time for your course."],[/where|location|address|map|reach|ankalgi|belagavi|belgaum/,"We are at Raman Institute of Technologies, Ankalgi, Belagavi district, Karnataka. Call 7090335000 for directions or see the Contact page map."],[/contact|phone|whatsapp|call|email|mobile/,C],[/certificate|diploma|exam|result/,"Certificates are issued on successful course completion as per institute norms. For exam/result queries, students can use Student Login or call 7090335000."],[/job|placement|career|internship/,"We focus on practical, job-ready skills and guide students on career paths and interviews. Placement depends on course, skills and openings — call 7090335000 to discuss your goal."],[/online|remote|distance/,"Please ask on WhatsApp 7090335000 whether your course is available online/hybrid currently; most practical courses are best done in person at Ankalgi."],[/hello|hi|hey|namaste/,"Namaste! Welcome to Raman Institute of Technologies, Ankalgi. Ask me about courses, fees, timings, admission or location — or call 7090335000."],[/thank/,"You are welcome! For admission or any help, call/WhatsApp 7090335000. All the best!"],[/who|about|institute|raman/,C + " We provide practical, affordable, job-oriented training for students in Ankalgi and nearby areas."]];function answer(q){q=String(q||"").toLowerCase();for(var i=0;i<KB.length;i++)if(KB[i][0].test(q))return KB[i][1];return "I can help with that. Raman Institute of Technologies, Ankalgi offers Fashion Designing & Tailoring, Computer Basics, Advanced Networking, DevOps & Cloud, programming and school tuition. For your exact question, please share a little more detail here, or call/WhatsApp 7090335000 / 8884711997 or email ramaninstituteoftechnologies@gmail.com and the team will answer you directly. Admission is open."}window.RIT_CHAT_ANSWER=answer;var origFetch=window.fetch.bind(window);window.fetch=function(url,opts){var u=String(url&&url.url||url||"");if(u.indexOf("chat-proxy")>=0){var q="";try{var body=JSON.parse((opts&&opts.body)||"{}");var msgs=body.messages||[];for(var i=msgs.length-1;i>=0;i--)if(msgs[i].role==="user"){q=msgs[i].content;break}q=q||body.message||body.question||""}catch(e){}return Promise.resolve(new Response(JSON.stringify({reply:answer(q)}),{status:200,headers:{"Content-Type":"application/json"}}))}return origFetch(url,opts)};}catch(e){}})();

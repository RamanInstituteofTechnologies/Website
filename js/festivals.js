// ============================================================
// RAMAN INSTITUTE — FESTIVAL THEME ENGINE (js/festivals.js)
// ------------------------------------------------------------
// Automatically themes the "Raman Institute of Technologies"
// name (the .wb-title on the homepage) for major national and
// religious festivals — a colored gradient + a small greeting
// badge + a light, contained animation (lights/confetti/snow/
// colour-splash/sparkle), all scoped to the welcome banner only.
// It does NOT change the rest of the site's theme.
//
// Fixed-date festivals (Independence Day, Republic Day, Lohri,
// Christmas, New Year, Gandhi Jayanti) repeat automatically every
// year. Lunar-calendar festivals (Holi, Diwali, Ramzan/Eid,
// Janmashtami, Ganesh Chaturthi, Navratri, Raksha Bandhan) shift
// dates every year, so they're listed per-year below — confirmed
// for 2026. When 2027 arrives, add that year's dates the same way
// (a future "Admin → Calendar" panel could make this editable
// without touching code — ask if you'd like that built next).
// ============================================================

(function (global) {

  function d(month, day) { return { month, day }; } // 1-indexed month

  // ---------- FESTIVAL DEFINITIONS ----------
  const FESTIVALS = [
    // ===== Fixed Gregorian-date festivals (repeat every year) =====
    {
      id: 'newyear', name: 'New Year', recurring: true,
      start: d(12, 31), end: d(1, 2),
      badge: '✨ Happy New Year!',
      colors: ['#0f172a', '#D4AF37', '#ffffff'],
      particle: 'sparkle', particleChars: ['✨', '🎉', '⭐'],
      extra: 'fireworks',
    },
    {
      id: 'lohri', name: 'Lohri', recurring: true,
      start: d(1, 12), end: d(1, 14),
      badge: '🔥 Happy Lohri!',
      colors: ['#B7410E', '#D4AF37', '#7A1F0A'],
      particle: 'sparkle', particleChars: ['🔥', '🌾', '✨'],
      extra: 'bonfire',
    },
    {
      id: 'republicday', name: 'Republic Day', recurring: true,
      start: d(1, 25), end: d(1, 27),
      badge: '🇮🇳 Happy Republic Day!',
      colors: ['#FF9933', '#FFFFFF', '#138808'],
      particle: 'sparkle', particleChars: ['✨'],
      extra: 'flag',
    },
    {
      id: 'independenceday', name: 'Independence Day', recurring: true,
      start: d(8, 14), end: d(8, 16),
      badge: '🇮🇳 Happy Independence Day!',
      colors: ['#FF9933', '#FFFFFF', '#138808'],
      particle: 'sparkle', particleChars: ['✨'],
      extra: 'flag',
      // Real waving-flag video, shown only on the exact day (Aug 15), not
      // the surrounding badge/gradient window used by everything else.
      videoBg: 'media/festivals/independence-flag.mp4',
      videoBgExactDate: d(8, 15),
    },
    {
      id: 'gandhijayanti', name: 'Gandhi Jayanti', recurring: true,
      start: d(10, 1), end: d(10, 3),
      badge: '🕊️ Gandhi Jayanti',
      colors: ['#FFFFFF', '#FF9933', '#138808'],
      particle: 'sparkle', particleChars: ['🕊️', '✨'],
      extra: 'charkha',
    },
    {
      id: 'christmas', name: 'Christmas', recurring: true,
      start: d(12, 20), end: d(12, 26),
      badge: '🎅 Merry Christmas!',
      colors: ['#B3001B', '#0F7A3D', '#FFFFFF'],
      particle: 'snow', particleChars: ['❄️', '✨'],
      extra: 'santa', // shows a little animated Santa near the title
    },
    {
      id: 'teachersday', name: "Teachers' Day", recurring: true,
      start: d(9, 4), end: d(9, 6),
      badge: '🍎 Happy Teachers\' Day!',
      colors: ['#7A1F0A', '#D4AF37', '#4A3B22'],
      particle: 'sparkle', particleChars: ['🍎', '✨'],
      extra: 'chalkboard',
    },
    {
      id: 'engineersday', name: "Engineers' Day", recurring: true,
      start: d(9, 14), end: d(9, 16),
      badge: '🎓 Happy Engineers\' Day!',
      colors: ['#0F172A', '#D4AF37', '#334155'],
      particle: 'sparkle', particleChars: ['⚙️', '✨'],
      extra: 'gearscap',
    },
    {
      id: 'studentsday', name: "World Students' Day", recurring: true,
      start: d(10, 14), end: d(10, 16),
      badge: '🚀 Happy Students\' Day!',
      colors: ['#0F172A', '#4DD8FF', '#D4AF37'],
      particle: 'sparkle', particleChars: ['🚀', '✨'],
      extra: 'rocket',
    },
    {
      id: 'labourday', name: 'Labour Day', recurring: true,
      start: d(5, 1), end: d(5, 1),
      badge: '🛠️ Happy Labour Day!',
      colors: ['#7A1F0A', '#D4AF37', '#334155'],
      particle: 'sparkle', particleChars: ['🛠️', '✨'],
      extra: 'hammeranvil',
    },
    {
      id: 'scienceday', name: 'National Science Day', recurring: true,
      start: d(2, 27), end: d(2, 28),
      badge: '🔬 Happy Science Day!',
      colors: ['#0F172A', '#00B4D8', '#4DD8FF'],
      particle: 'sparkle', particleChars: ['🔬', '✨'],
      extra: 'labflask',
    },

    // ===== Lunar / lunisolar festivals — 2026 confirmed dates =====
    {
      id: 'eidfitr2026', name: 'Eid al-Fitr', year: 2026,
      startDate: '2026-03-19', endDate: '2026-03-21',
      badge: '🌙 Eid Mubarak!',
      colors: ['#0F7A3D', '#D4AF37', '#0A4D26'],
      particle: 'sparkle', particleChars: ['🌙', '✨', '⭐'],
      extra: 'dua',
    },
    {
      id: 'holi2026', name: 'Holi', year: 2026,
      startDate: '2026-03-03', endDate: '2026-03-05',
      badge: '🎨 Happy Holi!',
      colors: ['#E1306C', '#F7931E', '#00B4D8', '#7ED957', '#FFDE59'],
      particle: 'none', particleChars: ['●', '●', '●', '●'],
      extra: 'splash',
    },
    {
      id: 'ramnavami2026', name: 'Ram Navami', year: 2026,
      startDate: '2026-03-26', endDate: '2026-03-27',
      badge: '🙏 Happy Ram Navami!',
      colors: ['#FF9933', '#D4AF37', '#B7410E'],
      particle: 'sparkle', particleChars: ['🙏', '✨'],
    },
    {
      id: 'eidadha2026', name: 'Eid al-Adha', year: 2026,
      startDate: '2026-05-27', endDate: '2026-05-29',
      badge: '🐐 Eid al-Adha Mubarak',
      colors: ['#0F7A3D', '#D4AF37', '#0A4D26'],
      particle: 'sparkle', particleChars: ['🌙', '✨'],
      extra: 'dua',
    },
    {
      id: 'rakshabandhan2026', name: 'Raksha Bandhan', year: 2026,
      startDate: '2026-08-27', endDate: '2026-08-29',
      badge: '🎗️ Happy Raksha Bandhan!',
      colors: ['#B3001B', '#D4AF37', '#7A0012'],
      particle: 'sparkle', particleChars: ['🎗️', '✨'],
      extra: 'rakhi',
    },
    {
      id: 'janmashtami2026', name: 'Janmashtami', year: 2026,
      startDate: '2026-09-03', endDate: '2026-09-05',
      badge: '🦚 Happy Janmashtami!',
      colors: ['#1E3A8A', '#D4AF37', '#0F172A'],
      particle: 'sparkle', particleChars: ['🦚', '🪈', '✨'],
      extra: 'flute',
    },
    {
      id: 'ganeshchaturthi2026', name: 'Ganesh Chaturthi', year: 2026,
      startDate: '2026-09-13', endDate: '2026-09-15',
      badge: '🐘 Ganesh Chaturthi!',
      colors: ['#E1306C', '#D4AF37', '#FF9933'],
      particle: 'sparkle', particleChars: ['🐘', '✨'],
      extra: 'ganesha',
    },
    {
      id: 'navratri2026', name: 'Navratri', year: 2026,
      startDate: '2026-10-11', endDate: '2026-10-19',
      badge: '🙏 Happy Navratri!',
      colors: ['#E1306C', '#F7931E', '#00B4D8', '#7ED957'],
      particle: 'sparkle', particleChars: ['🙏', '✨'],
      extra: 'dandiya',
    },
    {
      id: 'dussehra2026', name: 'Dussehra', year: 2026,
      startDate: '2026-10-20', endDate: '2026-10-21',
      badge: '🏹 Happy Dussehra!',
      colors: ['#FF9933', '#D4AF37', '#B7410E'],
      particle: 'sparkle', particleChars: ['🏹', '✨'],
      extra: 'bow',
    },
    {
      id: 'diwali2026', name: 'Diwali', year: 2026,
      startDate: '2026-11-06', endDate: '2026-11-10',
      badge: '🪔 Happy Diwali!',
      colors: ['#D4AF37', '#FF9933', '#B3001B'],
      particle: 'sparkle', particleChars: ['✨'],
      extra: 'diyarow',
    },
  ];

  // ---------- date matching ----------
  function inFixedWindow(today, start, end) {
    const y = today.getFullYear();
    const mk = (m, dd, yr) => new Date(yr, m - 1, dd, 0, 0, 0);
    // window may cross a year boundary (e.g. Dec 31 -> Jan 2)
    if (start.month > end.month || (start.month === end.month && start.day > end.day)) {
      const startThisYear = mk(start.month, start.day, y);
      const endNextYear = mk(end.month, end.day, y + 1);
      const startLastYear = mk(start.month, start.day, y - 1);
      const endThisYear = mk(end.month, end.day, y);
      return (today >= startThisYear && today <= endNextYear) ||
             (today >= startLastYear && today <= endThisYear);
    }
    return today >= mk(start.month, start.day, y) && today <= mk(end.month, end.day, y);
  }

  function inDatedWindow(today, startDate, endDate) {
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T23:59:59');
    return today >= start && today <= end;
  }

  function windowDays(f) {
    if (f.startDate) {
      return (new Date(f.endDate) - new Date(f.startDate)) / 86400000;
    }
    // fixed recurring window, same-year length approximation
    const s = f.start, e = f.end;
    const spanMonths = (e.month - s.month + 12) % 12;
    return spanMonths * 30 + (e.day - s.day);
  }

  // ---------- testing / preview override ----------
  // Add ?festival=diwali2026 to any page URL to preview that theme right
  // now, regardless of the real date — e.g. index.html?festival=christmas
  // Or add ?testdate=2026-12-25 to simulate what the whole engine would
  // show on that date (useful for checking overlaps/priority too).
  function getUrlOverride() {
    try {
      const params = new URLSearchParams(window.location.search);
      const forcedId = params.get('festival');
      const testDate = params.get('testdate');
      if (forcedId) {
        const f = FESTIVALS.find(x => x.id === forcedId);
        if (f) return f;
        console.warn('[Festivals] Unknown festival id "' + forcedId + '". Available ids:', FESTIVALS.map(x => x.id));
      }
      if (testDate) return { simulatedDate: new Date(testDate + 'T12:00:00') };
    } catch (e) { /* ignore */ }
    return null;
  }

  function getEffectiveToday() {
    const override = getUrlOverride();
    if (override && override.simulatedDate) return override.simulatedDate;
    return new Date();
  }

  function getActiveFestival(now) {
    const override = !now ? getUrlOverride() : null;
    if (override && override.id) return override; // forced specific festival
    const today = (override && override.simulatedDate) ? override.simulatedDate : (now || new Date());
    let matches = [];
    for (const f of FESTIVALS) {
      if (f.recurring && inFixedWindow(today, f.start, f.end)) matches.push(f);
      else if (f.startDate && inDatedWindow(today, f.startDate, f.endDate)) matches.push(f);
    }
    if (!matches.length) return null;
    // when windows overlap (e.g. Holi falls inside the month-long Ramzan
    // window), prefer whichever festival has the shorter/more specific window
    matches.sort((a, b) => windowDays(a) - windowDays(b));
    return matches[0];
  }

  // ---------- particle rendering (contained inside the banner) ----------
  function spawnParticles(container, festival) {
    if (!festival.particle || festival.particle === 'none') return;
    if (global.Effects3D && global.Effects3D.reduceMotion) return; // respect reduced motion
    const count = 8;
    const layer = document.createElement('div');
    layer.className = 'festival-particle-layer';
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'festival-particle fp-' + festival.particle;
      const char = festival.particleChars[i % festival.particleChars.length];
      el.textContent = char;
      el.style.left = (Math.random() * 100).toFixed(1) + '%';
      el.style.animationDelay = (Math.random() * 5).toFixed(2) + 's';
      el.style.animationDuration = (5 + Math.random() * 4).toFixed(2) + 's';
      layer.appendChild(el);
    }
    container.appendChild(layer);
  }

  // Holi — paint-splash bursts (radial color blobs), not falling confetti
  function spawnSplashBursts(container, festival) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const layer = document.createElement('div');
    layer.className = 'festival-splash-layer';
    const positions = [
      { top: '15%', left: '8%' }, { top: '60%', left: '4%' },
      { top: '10%', left: '88%' }, { top: '65%', left: '92%' },
      { top: '35%', left: '20%' }, { top: '40%', left: '78%' },
    ];
    positions.forEach((pos, i) => {
      const el = document.createElement('span');
      el.className = 'festival-splash';
      const size = 60 + Math.random() * 50;
      el.style.width = size + 'px';
      el.style.height = size + 'px';
      el.style.top = pos.top;
      el.style.left = pos.left;
      el.style.background = `radial-gradient(circle, ${festival.colors[i % festival.colors.length]} 0%, transparent 70%)`;
      el.style.animationDelay = (i * 0.35).toFixed(2) + 's';
      layer.appendChild(el);
    });
    container.appendChild(layer);
  }

  // Diwali — a row of diyas with a real flame-flicker animation
  function spawnDiyaRow(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const row = document.createElement('div');
    row.className = 'festival-diya-row';
    for (let i = 0; i < 7; i++) {
      const el = document.createElement('span');
      el.textContent = '🪔';
      row.appendChild(el);
    }
    container.appendChild(row);
  }

  // Eid — hands raised in dua, gentle glow, no full human figure
  function spawnDua(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-dua';
    el.textContent = '🤲';
    container.appendChild(el);
  }

  // New Year — a handful of firework bursts, each a ring of streaks that
  // shoots outward from a point and fades, staggered across the banner
  function spawnFireworks(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const layer = document.createElement('div');
    layer.className = 'festival-fireworks-layer';
    const bursts = [
      { top: '20%', left: '15%', hue: '#FFD84D' },
      { top: '55%', left: '85%', hue: '#FF6B6B' },
      { top: '15%', left: '78%', hue: '#4DD8FF' },
      { top: '65%', left: '10%', hue: '#B0FF4D' },
    ];
    bursts.forEach((b, i) => {
      const burst = document.createElement('div');
      burst.className = 'festival-firework';
      burst.style.top = b.top;
      burst.style.left = b.left;
      burst.style.animationDelay = (i * 0.9).toFixed(2) + 's';
      for (let s = 0; s < 8; s++) {
        const streak = document.createElement('span');
        streak.style.transform = `rotate(${s * 45}deg)`;
        streak.style.background = b.hue;
        burst.appendChild(streak);
      }
      layer.appendChild(burst);
    });
    container.appendChild(layer);
  }

  // Lohri — a small flickering bonfire with embers drifting upward
  function spawnBonfire(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-bonfire';
    el.innerHTML = '<span class="flame f1"></span><span class="flame f2"></span><span class="flame f3"></span>' +
      '<span class="ember e1"></span><span class="ember e2"></span><span class="ember e3"></span>';
    container.appendChild(el);
  }

  // Gandhi Jayanti — a simple spinning charkha (spinning wheel), slow and steady
  function spawnCharkha(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-charkha';
    el.innerHTML = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <circle cx="50" cy="50" r="42" fill="none" stroke="#138808" stroke-width="4"/>
      <g stroke="#138808" stroke-width="3">
        <line x1="50" y1="10" x2="50" y2="90"/><line x1="10" y1="50" x2="90" y2="50"/>
        <line x1="21" y1="21" x2="79" y2="79"/><line x1="79" y1="21" x2="21" y2="79"/>
      </g>
      <circle cx="50" cy="50" r="6" fill="#FF9933"/>
    </svg>`;
    container.appendChild(el);
  }

  // Raksha Bandhan — a rakhi thread hanging and swaying gently
  function spawnRakhi(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-rakhi';
    el.innerHTML = '<span class="thread"></span><span class="charm">🎗️</span>';
    container.appendChild(el);
  }

  // Janmashtami — a flute with a peacock feather, gentle glow and sway
  function spawnFlute(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-flute';
    el.innerHTML = '<span class="feather">🪶</span><span class="pipe">🪈</span>';
    container.appendChild(el);
  }

  // Ganesh Chaturthi — a gently rocking elephant motif with a soft golden glow
  function spawnGanesha(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-ganesha';
    el.textContent = '🐘';
    container.appendChild(el);
  }

  // Navratri — two dandiya sticks clashing rhythmically, like a garba beat
  function spawnDandiya(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-dandiya';
    el.innerHTML = '<span class="stick s1"></span><span class="stick s2"></span>';
    container.appendChild(el);
  }

  // Dussehra — a bow drawing back and releasing, glowing at full draw
  function spawnBow(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-bow';
    el.textContent = '🏹';
    container.appendChild(el);
  }

  // Engineers' Day — a graduation cap with gears orbiting around it, each
  // gear also spinning on its own axis as it travels (orbit + self-spin)
  function spawnGearsCap(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-gearscap';
    el.innerHTML = `
      <span class="cap">🎓</span>
      <div class="orbit orbit-a"><span class="gear">⚙️</span></div>
      <div class="orbit orbit-b"><span class="gear">⚙️</span></div>
      <div class="orbit orbit-c"><span class="gear">⚙️</span></div>
    `;
    container.appendChild(el);
  }

  // Teachers' Day — a piece of chalk "writing" a checkmark on a small board,
  // the mark reveals itself stroke-by-stroke via a clip-path sweep
  function spawnChalkboard(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-chalkboard';
    el.innerHTML = `
      <div class="board">
        <svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg">
          <path class="check" d="M10 20 L24 32 L50 8" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <span class="chalk">🖊️</span>
      <span class="apple">🍎</span>
    `;
    container.appendChild(el);
  }

  // National Science Day — a bubbling flask with rising bubbles, and a
  // small orbiting-electron atom icon alongside it
  function spawnLabFlask(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-labflask';
    el.innerHTML = `
      <span class="flask">🧪</span>
      <span class="bubble b1"></span><span class="bubble b2"></span><span class="bubble b3"></span>
      <div class="atom">
        <div class="ring r1"></div><div class="ring r2"></div>
        <span class="nucleus"></span>
      </div>
    `;
    container.appendChild(el);
  }

  // Labour Day — a hammer swinging down onto an anvil, with a spark flash
  // timed to the moment of impact, plus a small turning gear alongside
  function spawnHammerAnvil(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-hammeranvil';
    el.innerHTML = `
      <span class="hammer">🔨</span>
      <span class="anvil">🗿</span>
      <span class="spark s1"></span><span class="spark s2"></span><span class="spark s3"></span>
      <span class="gear">⚙️</span>
    `;
    container.appendChild(el);
  }

  // World Students' Day — a rocket launching upward on a loop, trailing a
  // flame that flickers, with small smoke puffs left behind at liftoff
  function spawnRocket(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-rocket-scene';
    el.innerHTML = `
      <div class="rocket-launch">
        <span class="rocket">🚀</span>
        <span class="flame"></span>
      </div>
      <span class="puff p1"></span><span class="puff p2"></span><span class="puff p3"></span>
    `;
    container.appendChild(el);
  }

  // Independence/Republic Day — a small waving tricolour flag (cloth ripple)
  function spawnFlag(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const el = document.createElement('div');
    el.className = 'festival-flag';
    el.innerHTML = '<div class="cloth"><span class="fb fb1"></span><span class="fb fb2"></span><span class="fb fb3"></span></div>';
    container.appendChild(el);
  }

  // Christmas — Santa flies across the whole name in a smooth arc, then loops
  function spawnSanta(container) {
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const layer = document.createElement('div');
    layer.className = 'festival-santa-layer';
    const santa = document.createElement('div');
    santa.className = 'festival-santa';
    santa.innerHTML = '<span class="trail"></span>🎅';
    layer.appendChild(santa);
    container.appendChild(layer);
  }

  // Real waving-flag video background — only on the exact date configured
  // (e.g. Aug 15 itself), separate from the wider badge/gradient window.
  // Purely additive: doesn't remove or alter the existing corner-flag icon,
  // gradient text, sparkles, or anything else already on the banner.
  function spawnVideoBg(container, festival) {
    if (!festival.videoBg || !festival.videoBgExactDate) return;
    if (global.Effects3D && global.Effects3D.reduceMotion) return;
    const override = getUrlOverride();
    const isForcedPreview = override && override.id === festival.id;
    const today = getEffectiveToday();
    const isExactDay = today.getMonth() + 1 === festival.videoBgExactDate.month &&
                        today.getDate() === festival.videoBgExactDate.day;
    if (!isExactDay && !isForcedPreview) return;

    const wrap = document.createElement('div');
    wrap.className = 'festival-video-bg';
    const video = document.createElement('video');
    video.src = festival.videoBg;
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('aria-hidden', 'true');
    wrap.appendChild(video);
    const scrim = document.createElement('div');
    scrim.className = 'festival-video-scrim';
    wrap.appendChild(scrim);
    container.insertBefore(wrap, container.firstChild);

    // avoid showing the ambient rotating 3D shape at the same time — same
    // visual real-estate, and the real flag footage should take over for
    // the day rather than compete with it
    const hero3d = document.getElementById('hero3dWrap');
    if (hero3d) hero3d.style.display = 'none';
  }

  // ---------- apply to the banner ----------
  function applyToBanner(bannerSelector, titleSelector) {
    const festival = getActiveFestival();
    if (!festival) return;

    const banner = document.querySelector(bannerSelector);
    const title = document.querySelector(titleSelector);
    if (!banner || !title) return;

    banner.classList.add('has-festival', 'festival-' + festival.id.replace(/\d+$/, ''));

    spawnVideoBg(banner, festival);

    // gradient-fill the title text with the festival's colors
    const gradient = `linear-gradient(90deg, ${festival.colors.join(', ')})`;
    title.style.backgroundImage = gradient;
    title.style.backgroundSize = festival.colors.length > 3 ? '300% 100%' : '100% 100%';
    title.classList.add('festival-title');
    if (festival.colors.length > 3 && !(global.Effects3D && global.Effects3D.reduceMotion)) {
      title.classList.add('festival-title-animated');
    }

    // greeting badge above the eyebrow
    const badge = document.createElement('div');
    badge.className = 'festival-badge';
    badge.textContent = festival.badge;
    banner.querySelector('.wb-inner').insertBefore(badge, banner.querySelector('.wb-eyebrow'));

    // festival-specific animated extras
    switch (festival.extra) {
      case 'santa': spawnSanta(banner); break;
      case 'flag': spawnFlag(banner); break;
      case 'diyarow': spawnDiyaRow(banner); break;
      case 'splash': spawnSplashBursts(banner, festival); break;
      case 'dua': spawnDua(banner); break;
      case 'fireworks': spawnFireworks(banner); break;
      case 'bonfire': spawnBonfire(banner); break;
      case 'charkha': spawnCharkha(banner); break;
      case 'rakhi': spawnRakhi(banner); break;
      case 'flute': spawnFlute(banner); break;
      case 'ganesha': spawnGanesha(banner); break;
      case 'dandiya': spawnDandiya(banner); break;
      case 'bow': spawnBow(banner); break;
      case 'gearscap': spawnGearsCap(banner); break;
      case 'chalkboard': spawnChalkboard(banner); break;
      case 'labflask': spawnLabFlask(banner); break;
      case 'hammeranvil': spawnHammerAnvil(banner); break;
      case 'rocket': spawnRocket(banner); break;
    }

    spawnParticles(banner, festival);
  }

  global.Festivals = { FESTIVALS, getActiveFestival, applyToBanner };
})(window);

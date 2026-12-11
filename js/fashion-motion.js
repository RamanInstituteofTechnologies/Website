/* Fashion design in motion: particles form a dress form, scissors and needle & thread,
   and burst apart / reform as you scroll. */
(function(){
  var sec = document.getElementById('fashionMotion');
  if (!sec) return;
  var cv = sec.querySelector('canvas'), ctx = cv.getContext('2d');
  var reduce = false; // this showcase is decorative and bounded to one section; phones in battery-saver often report reduced motion, which made it look static
  var SW = 400, SH = 560;
  var N = window.innerWidth < 700 ? 1500 : 2600;

  function sample(draw){
    var c = document.createElement('canvas'); c.width = SW; c.height = SH;
    var x = c.getContext('2d'); x.fillStyle = '#000'; x.strokeStyle = '#000'; x.lineCap = 'round'; x.lineJoin = 'round';
    draw(x);
    var d = x.getImageData(0, 0, SW, SH).data, pts = [];
    for (var y = 0; y < SH; y += 3) for (var xx = 0; xx < SW; xx += 3) if (d[(y * SW + xx) * 4 + 3] > 128) pts.push([xx, y]);
    return pts;
  }
  var shapes = [
    sample(function(x){ // dress form
      x.beginPath(); x.arc(200, 30, 9, 0, 7); x.fill(); x.fillRect(190, 36, 20, 28);
      x.beginPath(); x.moveTo(200, 62);
      x.bezierCurveTo(170, 62, 140, 76, 118, 96); x.bezierCurveTo(112, 130, 128, 170, 136, 200);
      x.bezierCurveTo(140, 230, 134, 250, 128, 270); x.lineTo(104, 420); x.quadraticCurveTo(200, 446, 296, 420);
      x.lineTo(272, 270); x.bezierCurveTo(266, 250, 260, 230, 264, 200); x.bezierCurveTo(272, 170, 288, 130, 282, 96);
      x.bezierCurveTo(260, 76, 230, 62, 200, 62); x.fill();
      x.fillRect(195, 430, 10, 90); x.beginPath(); x.ellipse(200, 524, 70, 12, 0, 0, 7); x.fill();
    }),
    sample(function(x){ // scissors
      x.lineWidth = 18; x.beginPath(); x.moveTo(320, 40); x.lineTo(150, 360); x.stroke();
      x.beginPath(); x.moveTo(80, 40); x.lineTo(250, 360); x.stroke();
      x.lineWidth = 15; x.beginPath(); x.arc(130, 430, 48, 0, 7); x.stroke(); x.beginPath(); x.arc(270, 430, 48, 0, 7); x.stroke();
      x.beginPath(); x.arc(200, 200, 12, 0, 7); x.fill();
    }),
    sample(function(x){ // needle and thread
      x.lineWidth = 11; x.beginPath(); x.moveTo(330, 30); x.lineTo(120, 470); x.stroke();
      x.lineWidth = 7; x.beginPath(); x.moveTo(112, 476);
      x.bezierCurveTo(30, 520, 120, 560, 210, 520); x.bezierCurveTo(330, 470, 350, 380, 270, 340);
      x.bezierCurveTo(180, 300, 90, 330, 130, 230); x.bezierCurveTo(160, 160, 90, 110, 150, 70); x.stroke();
    })
  ];
  var PX = [], PY = [], SX = [], SY = [], tgt = [[], [], []], bucket = [], seed = 11;
  function rnd(){ seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  shapes.forEach(function(pts, k){ for (var i = 0; i < N; i++){ var p = pts[(rnd() * pts.length) | 0]; tgt[k].push([p[0] + (rnd() - .5) * 3, p[1] + (rnd() - .5) * 3]); } });
  for (var i = 0; i < N; i++){ bucket.push(i % 6); SX.push(rnd() * 2 * Math.PI); SY.push(.35 + rnd() * .85); PX.push(0); PY.push(0); }
  var COLORS = ['#8DB9F0', '#B6CEF4', '#E9E8F8', '#F5B69E', '#F9CDBB', '#CFC8F5'];

  var tapT = -1e9, tapX = 0, tapY = 0, autoT = 0, w = 0, h = 0, dpr = 1, s = 1, cx = 0, cy = 0, pointer = null, tp = 0, dp = 0, vis = false, raf = 0, active = -1;
  function resize(){
    dpr = Math.min(2, window.devicePixelRatio || 1);
    var r = cv.getBoundingClientRect(); w = r.width; h = r.height;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var wide = w > 900; s = Math.min((wide ? w * .46 : w * .8) / SW, (wide ? h * .7 : h * .46) / SH);
    cx = wide ? w * .66 : w * .5; cy = wide ? h * .54 : h * .38;
  }
  function ease(t){ return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function scrollP(){
    var r = sec.getBoundingClientRect(), span = sec.offsetHeight - window.innerHeight;
    return span > 0 ? Math.max(0, Math.min(1, -r.top / span)) : 0;
  }
  function seg(p){
    if (p < .12) return [0, 0]; if (p < .38) return [0, (p - .12) / .26];
    if (p < .62) return [1, 0]; if (p < .88) return [1, (p - .62) / .26]; return [2, 0];
  }
  function draw(t){
    ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
    var ks = seg(dp), k = ks[0], u = ks[1], a = tgt[k], b = tgt[Math.min(2, k + 1)];
    var big = Math.max(w, h) * .62;
    var tq = (t - tapT) / 1500, aq = (t - autoT) / 1700;
    if (t - autoT > 6500) autoT = t;
    for (var i = 0; i < N; i++){
      var ax = cx + (a[i][0] - SW / 2) * s, ay = cy + (a[i][1] - SH / 2) * s;
      var x, y;
      if (u === 0){ x = ax; y = ay; }
      else {
        var bx = cx + (b[i][0] - SW / 2) * s, by = cy + (b[i][1] - SH / 2) * s;
        var sx = cx + Math.cos(SX[i]) * big * SY[i], sy = cy + Math.sin(SX[i]) * big * SY[i] * .75;
        if (u < .5){ var m = ease(u * 2); x = ax + (sx - ax) * m; y = ay + (sy - ay) * m; }
        else { var m2 = ease((u - .5) * 2); x = sx + (bx - sx) * m2; y = sy + (by - sy) * m2; }
      }
      x += Math.sin(t * .0012 + i) * 1.6; y += Math.cos(t * .001 + i * 1.3) * 1.6;
      if (u === 0){
        if (tq > 0 && tq < 1){ var ang = Math.atan2(y - tapY, x - tapX) + (SX[i] - 3) * .25, amp = Math.sin(tq * Math.PI) * 150 * SY[i]; x += Math.cos(ang) * amp; y += Math.sin(ang) * amp; }
        if (aq > 0 && aq < 1){ var ang2 = Math.atan2(y - cy, x - cx) + (SX[i] - 3) * .2, amp2 = Math.sin(aq * Math.PI) * 70 * SY[i]; x += Math.cos(ang2) * amp2; y += Math.sin(ang2) * amp2; }
      }
      if (pointer){ var dx = x - pointer.x, dy = y - pointer.y, d2 = dx * dx + dy * dy; if (d2 < 6400){ var d = Math.sqrt(d2) || 1, f = (80 - d) * .45; x += dx / d * f; y += dy / d * f; } }
      PX[i] = x; PY[i] = y;
    }
    var size = w < 700 ? 2.2 : 2.4;
    for (var c = 0; c < 6; c++){ ctx.fillStyle = COLORS[c]; ctx.globalAlpha = .9; for (var j = c; j < N; j += 6) ctx.fillRect(PX[j], PY[j], size, size); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    var shown = dp < .25 ? 0 : dp < .75 ? 1 : 2;
    if (shown !== active){ active = shown; sec.querySelectorAll('.fm-step').forEach(function(el, n){ el.classList.toggle('on', n === shown); }); }
  }
  function loop(t){
    if (!vis) { raf = 0; return; }
    tp = scrollP(); dp += (tp - dp) * .14; if (Math.abs(tp - dp) < .0005) dp = tp;
    draw(t); raf = requestAnimationFrame(loop);
  }
  function kick(){ if (vis && !raf) raf = requestAnimationFrame(loop); }
  resize(); window.addEventListener('resize', function(){ resize(); if (!vis || reduce) draw(0); });
  cv.addEventListener('pointermove', function(e){ var r = cv.getBoundingClientRect(); pointer = {x: e.clientX - r.left, y: e.clientY - r.top}; });
  cv.addEventListener('pointerleave', function(){ pointer = null; });
  cv.addEventListener('pointerdown', function(e){ var r = cv.getBoundingClientRect(); tapX = e.clientX - r.left; tapY = e.clientY - r.top; tapT = performance.now(); });
  new IntersectionObserver(function(en){ vis = en[0].isIntersecting; if (vis) { resize(); kick(); } }, {threshold: 0}).observe(sec);
  window.addEventListener('scroll', kick, {passive: true});
})();

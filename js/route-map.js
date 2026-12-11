/* Animated schematic route: Ankalgi Bus Stand -> Raman Institute of Technologies.
   Schematic (not to scale). Real directions: Google Maps button. */
(function(){
  var hosts = document.querySelectorAll('[data-route-map]');
  if (!hosts.length) return;
  var NS = 'http://www.w3.org/2000/svg', W = 800, H = 520;
  var reduce = false; // map always animates (also with reduced-motion)
  function el(n, a, p){ var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function rng(s){ return function(){ s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  var ROAD = [[0,455],[230,372],[420,300],[560,248],[650,206],[800,150]];
  var START = [70,430], END = [718,181];
  var RIVER = [[0,110],[120,80],[230,120],[330,150],[430,110],[540,60],[640,50],[800,70]];
  var PARKS = [[330,440,50,30],[540,410,46,26],[150,270,44,28],[470,160,36,22]];

  function segDist(px,py,a,b){
    var dx=b[0]-a[0], dy=b[1]-a[1], t=((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy); t=Math.max(0,Math.min(1,t));
    var x=a[0]+t*dx, y=a[1]+t*dy; return Math.hypot(px-x,py-y);
  }
  function polyDist(px,py,pts){ var d=1e9; for (var i=0;i<pts.length-1;i++) d=Math.min(d,segDist(px,py,pts[i],pts[i+1])); return d; }
  function pathOf(pts){ return 'M' + pts.map(function(p){return p[0]+','+p[1];}).join(' L'); }
  function smooth(pts){
    var d='M'+pts[0][0]+','+pts[0][1];
    for (var i=1;i<pts.length-1;i++){ var m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2]; d+=' Q'+pts[i][0]+','+pts[i][1]+' '+m[0]+','+m[1]; }
    d+=' L'+pts[pts.length-1][0]+','+pts[pts.length-1][1]; return d;
  }
  function label(g, x, y, txt, fill, color){
    var t = el('text',{x:x,y:y,'font-family':"Outfit,Inter,Arial,sans-serif",'font-size':13,'font-weight':600,fill:color||'#2B2A66','text-anchor':'middle'},g); t.textContent = txt;
    var w = txt.length*7.2+22, r = el('rect',{x:x-w/2,y:y-17,width:w,height:25,rx:12.5,fill:fill||'#fff',stroke:'rgba(43,42,102,.15)'}); g.insertBefore(r,t);
  }

  function build(host){
    host.innerHTML = '';
    var wrap = document.createElement('div'); wrap.className = 'rm-wrap'; host.appendChild(wrap);
    var svg = el('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Animated route from Ankalgi Bus Stand to Raman Institute of Technologies (schematic)',preserveAspectRatio:'xMidYMid slice'}); wrap.appendChild(svg);
    el('rect',{x:0,y:0,width:W,height:H,fill:'#EEEDF8'},svg);
    el('path',{d:smooth(RIVER),fill:'none',stroke:'#BFD6F2',  'stroke-width':34,'stroke-linecap':'round'},svg);
    el('path',{d:smooth(RIVER),fill:'none',stroke:'#D6E6F8','stroke-width':22,'stroke-linecap':'round'},svg);
    PARKS.forEach(function(p){ el('ellipse',{cx:p[0],cy:p[1],rx:p[2],ry:p[3],fill:'#CFE8D2'},svg); for (var i=0;i<5;i++){ el('circle',{cx:p[0]-p[2]*.5+i*p[2]*.25,cy:p[1]+(i%2?5:-5),r:7,fill:'#9FD0A8'},svg); } });
    [[120,520,200,330],[300,520,380,420],[470,330,540,520],[620,270,700,520],[560,100,520,248],[300,200,420,300]].forEach(function(s){
      el('line',{x1:s[0],y1:s[1],x2:s[2],y2:s[3],stroke:'#fff','stroke-width':9,'stroke-linecap':'round'},svg); });
    el('path',{d:pathOf(ROAD),fill:'none',stroke:'#fff','stroke-width':30,'stroke-linecap':'round','stroke-linejoin':'round'},svg);
    el('path',{d:pathOf(ROAD),fill:'none',stroke:'#DCDCEC','stroke-width':22,'stroke-linecap':'round','stroke-linejoin':'round'},svg);
    el('path',{d:pathOf(ROAD),fill:'none',stroke:'#fff','stroke-width':2,'stroke-dasharray':'12 12','stroke-linecap':'round'},svg);

    var r = rng(7), blocks = [];
    for (var gx=20; gx<W; gx+=62) for (var gy=40; gy<H; gy+=46){
      var cx = gx + r()*14, cy = gy + r()*10, w = 34 + r()*22, d = 20 + r()*16, h = 7 + r()*18;
      if (polyDist(cx+w/2,cy+d/2,ROAD) < 40) continue;
      if (polyDist(cx+w/2,cy+d/2,RIVER) < 34) continue;
      var inPark = PARKS.some(function(p){ return Math.abs(cx+w/2-p[0])<p[2]+14 && Math.abs(cy+d/2-p[1])<p[3]+12; });
      if (inPark) continue;
      if (Math.abs(cx-START[0])<60 && Math.abs(cy-START[1])<50) continue;
      blocks.push({x:cx,y:cy,w:w,d:d,h:h});
    }
    blocks.push({x:704,y:198,w:50,d:30,h:24,rit:1}, {x:690,y:112,w:58,d:30,h:20,hosp:1}, {x:34,y:446,w:48,d:26,h:16,bus:1});
    blocks.sort(function(a,b){ return a.y - b.y; });
    blocks.forEach(function(b){
      var g = el('g',{},svg);
      el('rect',{x:b.x,y:b.y-b.h+b.d,width:b.w,height:b.h,fill:b.rit?'#E58A62':b.hosp?'#C9CBEA':b.bus?'#8DB9F0':'#D3D6EA'},g);
      el('rect',{x:b.x,y:b.y-b.h,width:b.w,height:b.d,fill:b.rit?'#F5B69E':b.hosp?'#fff':b.bus?'#B5D3F6':'#fff',stroke:'rgba(43,42,102,.08)'},g);
    });

    var tp = el('path',{id:'rmRoad'+Math.random().toString(36).slice(2,6),d:'M20,408 L230,330 L420,258',fill:'none'},svg);
    var tx = el('text',{'font-family':"Outfit,Inter,Arial,sans-serif",'font-size':12,'font-weight':600,fill:'#6A68A0','letter-spacing':'.06em'},svg);
    var tpath = el('textPath',{href:'#'+tp.id,startOffset:'8%'},tx); tpath.textContent = 'GOKAK \u2013 BELAGAVI MAIN ROAD';

    var route = [START,[230,372],[420,300],[560,248],[650,206],END];
    var d = pathOf(route);
    el('path',{d:d,fill:'none',stroke:'#fff','stroke-width':14,'stroke-linecap':'round','stroke-linejoin':'round'},svg);
    el('path',{d:d,fill:'none',stroke:'#8DB9F0','stroke-width':10,opacity:.35,'stroke-linecap':'round','stroke-linejoin':'round'},svg);
    var line = el('path',{d:d,fill:'none',stroke:'#3B6FE0','stroke-width':7,'stroke-linecap':'round','stroke-linejoin':'round'},svg);
    var L = line.getTotalLength(); line.setAttribute('stroke-dasharray', L); line.setAttribute('stroke-dashoffset', reduce ? 0 : L);

    var g1 = el('g',{},svg); label(g1, 90, 472, 'Ankalgi Bus Stand');
    var g2 = el('g',{},svg); label(g2, 650, 262, 'Raman Institute of Technologies', '#2B2A66', '#fff');
    var g3 = el('g',{},svg); label(g3, 700, 94, 'Govt. Hospital', '#fff');
    var pin = el('g',{},svg);
    el('circle',{cx:END[0],cy:END[1]-6,r:11,fill:'#E58A62',stroke:'#fff','stroke-width':3},pin);
    el('circle',{cx:END[0],cy:END[1]-6,r:4,fill:'#fff'},pin);
    var TRAIL = [];
    for (var ti=0; ti<18; ti++) TRAIL.push(el('circle',{cx:START[0],cy:START[1],r:7,fill:'#3B6FE0',opacity:0},svg));
    var pulse = el('circle',{cx:START[0],cy:START[1],r:10,fill:'#3B6FE0',opacity:.25},svg);
    var dot = el('circle',{cx:START[0],cy:START[1],r:8,fill:'#3B6FE0',stroke:'#fff','stroke-width':3},svg);

    var bar = document.createElement('div'); bar.className = 'rm-bar'; host.appendChild(bar);
    bar.innerHTML = '<ol class="rm-steps"><li><b>1</b> Ankalgi Bus Stand</li><li><b>2</b> Gokak\u2013Belagavi Main Road</li><li><b>3</b> RIT, opposite the Government Hospital</li></ol>' +
      '<div class="rm-btns"><button type="button" class="dq-btn rm-replay">\u21BB Replay</button>' +
      '<a class="dq-btn dq-ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=Ankalgi+Bus+Stand%2C+Ankalgi&destination=Raman+Institute+of+Technologies%2C+Ankalgi%2C+Karnataka">Live directions in Google Maps</a></div>' +
      '<p class="dq-note">Schematic map, not to scale.</p>';

    var t0 = 0, running = false, visible = false, DUR = 5200, HOLD = 2600;
    function ease(t){ return t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; }
    function frame(now){
      if (!running) return;
      if (!t0) t0 = now;
      var e = now - t0, cyc = DUR + HOLD; if (e > cyc){ t0 = now; e = 0; }
      var p = Math.min(1, e / DUR), q = ease(p);
      line.setAttribute('stroke-dashoffset', L * (1 - q));
      var pt = line.getPointAtLength(L * q);
      dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); pulse.setAttribute('cx', pt.x); pulse.setAttribute('cy', pt.y);
      TRAIL.forEach(function(c,i){ var qq=Math.max(0,q-(i+1)*0.02), tp2=line.getPointAtLength(L*qq); c.setAttribute('cx',tp2.x); c.setAttribute('cy',tp2.y); c.setAttribute('r',Math.max(1.5,7.5-i*0.34)); c.setAttribute('opacity',(q>0.01&&p<1)?(0.55*(1-i/TRAIL.length)):0); });
      pulse.setAttribute('r', 10 + 10 * ((now/700) % 1)); pulse.setAttribute('opacity', .3 * (1 - (now/700) % 1));
      var win = 1 - Math.min(1, Math.max(0, (p - .8) / .2)) * 1;
      var zw = 480 + (W - 480) * (1 - win), zh = zw * H / W;
      var vx = Math.max(0, Math.min(W - zw, pt.x - zw / 2)), vy = Math.max(0, Math.min(H - zh, pt.y - zh / 2));
      if (e > DUR){ vx = 0; vy = 0; zw = W; zh = H; }
      svg.setAttribute('viewBox', vx.toFixed(1) + ' ' + vy.toFixed(1) + ' ' + zw.toFixed(1) + ' ' + zh.toFixed(1));
      requestAnimationFrame(frame);
    }
    function start(){ if (reduce || running) return; running = true; t0 = 0; requestAnimationFrame(frame); }
    function stop(){ running = false; }
    bar.querySelector('.rm-replay').addEventListener('click', function(){ stop(); setTimeout(start, 30); });
    if (reduce) { dot.setAttribute('cx', END[0]); dot.setAttribute('cy', END[1]); pulse.setAttribute('opacity', 0); return; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function(en){ en.forEach(function(x){ visible = x.isIntersecting; visible ? start() : stop(); }); }, {threshold:.25}).observe(host);
    else start();
  }
  hosts.forEach(build);
})();

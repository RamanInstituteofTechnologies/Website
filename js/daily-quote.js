/* Quote of the Day: picks a quote from the date, changes automatically every day. */
(function(){
  var host = document.getElementById('dailyQuote');
  if (!host || !window.RIT_QUOTES || !window.RIT_QUOTES.length) return;
  var Q = window.RIT_QUOTES;
  var CATS = [['all','All'],['kalam','A.P.J. Abdul Kalam'],['vivek','Swami Vivekananda'],['prophet','Prophet Muhammad \uFDFA'],['karnataka','North Karnataka'],['india','India']];
  var LABEL = {kalam:'Kalam', vivek:'Vivekananda', prophet:'Prophet \uFDFA', karnataka:'Karnataka', india:'India'};
  var cat = 'all', off = 0, shownDay = -1;

  function esc(s){ return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m];}); }
  function dayNum(){ var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function list(){ return cat === 'all' ? Q : Q.filter(function(q){ return q.c === cat; }); }
  function gcd(a,b){ return b ? gcd(b, a % b) : a; }
  function pick(){
    var L = list(), n = L.length; if (!n) return Q[0];
    var s = 37; while (gcd(s, n) !== 1) s++;
    var i = (((dayNum() + off) * s) % n + n) % n;
    return L[i];
  }
  function render(){
    var q = pick(); shownDay = dayNum();
    host.innerHTML =
      '<figure class="dq-card">' +
        '<div class="dq-mark" aria-hidden="true">\u201C</div>' +
        '<blockquote class="dq-text">' + esc(q.t) + '</blockquote>' +
        '<figcaption class="dq-by"><strong>\u2014 ' + esc(q.a) + '</strong>' +
          (q.s ? '<span class="dq-src">' + esc(q.s) + '</span>' : '') +
          '</figcaption>' +
      '</figure>' +
      '<div class="dq-actions">' +
        '<button type="button" class="dq-btn" data-act="copy">Copy</button>' +
        '<a class="dq-btn dq-ghost" data-act="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('\u201C' + q.t + '\u201D \u2014 ' + q.a + '\n\nRaman Institute of Technologies, Ankalgi') + '">Share on WhatsApp</a>' +
      '</div>' +
      '<p class="dq-note">A new quote appears automatically every day. Quotes are popularly attributed or given in translation; hadith are given in meaning.</p>';
    var card = host.querySelector('.dq-card');
    if (card) { card.classList.remove('dq-in'); void card.offsetWidth; card.classList.add('dq-in'); }
  }
  host.addEventListener('click', function(e){
    var b = e.target.closest('[data-cat],[data-act]'); if (!b) return;
    if (b.dataset.cat) {
      cat = b.dataset.cat; off = 0;
      try { localStorage.setItem('rit_quote_cat', cat); } catch(err) {}
      render(); return;
    }
    var act = b.dataset.act;
    if (act === 'next') { off++; render(); }
    else if (act === 'today') { off = 0; render(); }
    else if (act === 'copy') {
      var q = pick(), txt = '\u201C' + q.t + '\u201D \u2014 ' + q.a;
      var done = function(){ b.textContent = 'Copied \u2713'; setTimeout(function(){ b.textContent = 'Copy'; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function(){});
      else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch(err) {} document.body.removeChild(ta); }
    }
  });
  function scheduleMidnight(){
    var n = new Date(), next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 5);
    setTimeout(function(){ if (off === 0) render(); scheduleMidnight(); }, next - n);
  }
  document.addEventListener('visibilitychange', function(){ if (!document.hidden && off === 0 && shownDay !== dayNum()) render(); });
  render(); scheduleMidnight();
})();

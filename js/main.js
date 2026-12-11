// ============================================================
// RAMAN INSTITUTE OF TECHNOLOGIES — MAIN JS
// ============================================================

// ── SERVICE WORKER CLEANUP ──
// An earlier version of this caching layer could serve a broken cached
// page or stale old styling after a deploy. This actively removes any
// old service worker + its caches from the visitor's browser. We are
// not registering a new one — page loads go straight to the network,
// which is simpler and avoids that whole class of bug.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((r) => r.unregister());
  }).catch(() => {});
  if (window.caches && caches.keys) {
    caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
  }
}

// ── (custom cursor follower removed — a plain native cursor reads as
// more premium/deliberate than a trailing-dot effect, which tends to
// read as a template default) ──

document.addEventListener('DOMContentLoaded', () => {

  // ── MOBILE MENU ──
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
      const spans = hamburger.querySelectorAll('span');
      if (mobileMenu.classList.contains('open')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px,5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px,-5px)';
      } else {
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
      }
    });
  }

  // ── ACTIVE NAV LINK ──
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(link => {
    if (link.getAttribute('href') === currentPage) link.classList.add('active');
  });

  // ── SCROLL FADE-IN ──
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  // ── COURSE FILTER (index.html) ──
  const catBtns = document.querySelectorAll('.cat-btn');
  const courseCards = document.querySelectorAll('.course-card');
  catBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      catBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.cat;
      courseCards.forEach(card => {
        if (filter === 'all' || card.dataset.cat === filter) {
          card.style.display = '';
          card.style.animation = 'fadeCard 0.4s ease both';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // ── ATTENDANCE PROGRESS ANIMATION ──
  const fills = document.querySelectorAll('.progress-fill');
  const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const fill = e.target;
        const target = fill.dataset.width;
        fill.style.width = '0%';
        setTimeout(() => { fill.style.transition = 'width 1.2s ease'; fill.style.width = target; }, 100);
        progressObserver.unobserve(fill);
      }
    });
  }, { threshold: 0.3 });
  fills.forEach(f => progressObserver.observe(f));

  // ── COUNTER ANIMATION ──
  document.querySelectorAll('.stat-num[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const counterObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          let count = 0;
          const step = Math.ceil(target / 60);
          const timer = setInterval(() => {
            count = Math.min(count + step, target);
            el.textContent = count + suffix;
            if (count >= target) clearInterval(timer);
          }, 25);
          counterObs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counterObs.observe(el);
  });

  // ── CONTACT FORM ──
  const form = document.querySelector('#contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('.btn-submit');
      btn.textContent = '✅ Message Sent!';
      btn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';
      setTimeout(() => {
        btn.textContent = 'Send Message';
        btn.style.background = '';
        form.reset();
      }, 3000);
    });
  }

  // ── GALLERY LIGHTBOX ──
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const label = item.querySelector('.gallery-overlay strong')?.textContent || 'Gallery';
      showToast(`📸 ${label}`);
    });
  });

  function showToast(msg) {
    const toast = document.createElement('div');
    toast.textContent = msg;
    toast.style.cssText = `position:fixed;bottom:30px;left:50%;transform:translateX(-50%);
      background:#1e1e2e;color:white;padding:12px 24px;border-radius:100px;
      font-size:14px;font-family:'Sora',sans-serif;font-weight:500;
      box-shadow:0 8px 30px rgba(0,0,0,0.3);z-index:9999;
      animation:fadeInUp 0.4s ease;`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  }

  // add fadeInUp keyframe
  if (!document.querySelector('#toastStyles')) {
    const style = document.createElement('style');
    style.id = 'toastStyles';
    style.textContent = `@keyframes fadeInUp{from{opacity:0;transform:translate(-50%,20px);}to{opacity:1;transform:translate(-50%,0);}}
    @keyframes fadeCard{from{opacity:0;transform:scale(0.96);}to{opacity:1;transform:scale(1);}}`;
    document.head.appendChild(style);
  }
});

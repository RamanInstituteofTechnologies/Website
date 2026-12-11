// ============================================================
// RAMAN INSTITUTE — 3D EFFECTS (js/effects3d.js)
// ------------------------------------------------------------
// Small, professional 3D touches used across the site:
//   1. Mouse-tilt on cards (course cards, alumni cards, gallery
//      tiles) — a subtle perspective rotation that follows the
//      cursor, reset smoothly on mouse-leave.
//   2. An ambient rotating 3D wireframe shape behind the homepage
//      hero (only loaded on the homepage, only if Three.js and
//      WebGL are available, and skipped entirely if the visitor
//      prefers reduced motion).
// Purely visual — does not touch any existing functionality.
// ============================================================

(function (global) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initTilt(selector, opts) {
    if (reduceMotion) return;
    const max = (opts && opts.max) || 7;      // max rotation in degrees
    const scale = (opts && opts.scale) || 1.02;
    document.querySelectorAll(selector).forEach(el => {
      let raf = null;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * max * 2;
        const ry = (px - 0.5) * max * 2;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${scale}) translateZ(4px)`;
        });
      });
      el.addEventListener('mouseleave', () => {
        if (raf) cancelAnimationFrame(raf);
        el.style.transform = '';
      });
    });
  }

  function initHero3D(canvasWrapId) {
    if (reduceMotion) return;
    const wrap = document.getElementById(canvasWrapId);
    if (!wrap || typeof THREE === 'undefined') return;

    let width = wrap.clientWidth, height = wrap.clientHeight;
    if (!width || !height) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch (e) { return; } // no WebGL support — fail silently, blobs still show

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 6;

    // Outer faceted shape — brand maroon, low opacity wireframe
    const geo1 = new THREE.IcosahedronGeometry(2.3, 1);
    const mat1 = new THREE.MeshBasicMaterial({ color: 0x4A0E1A, wireframe: true, transparent: true, opacity: 0.28 });
    const mesh1 = new THREE.Mesh(geo1, mat1);
    scene.add(mesh1);

    // Inner accent shape — gold, even lower opacity, opposite rotation
    const geo2 = new THREE.IcosahedronGeometry(1.5, 0);
    const mat2 = new THREE.MeshBasicMaterial({ color: 0xD4AF37, wireframe: true, transparent: true, opacity: 0.22 });
    const mesh2 = new THREE.Mesh(geo2, mat2);
    scene.add(mesh2);

    let raf;
    function animate() {
      raf = requestAnimationFrame(animate);
      mesh1.rotation.x += 0.0012;
      mesh1.rotation.y += 0.0018;
      mesh2.rotation.x -= 0.0016;
      mesh2.rotation.y -= 0.0010;
      renderer.render(scene, camera);
    }
    animate();
    wrap.classList.add('ready');

    window.addEventListener('resize', () => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else animate();
    });
  }

  // A dedicated, gentler tilt for a single large heading (e.g. the
  // institute name) — tracks the cursor across the whole banner
  // section rather than requiring a direct hover on the text itself,
  // and only takes over once the entrance animation has finished so
  // the two don't fight over the transform property.
  function initTitleTilt(titleSelector, zoneSelector, opts) {
    const title = document.querySelector(titleSelector);
    const zone = document.querySelector(zoneSelector) || title;
    if (!title || !zone) return;
    const max = (opts && opts.max) || 5;

    function settle() { title.classList.add('title3d-settled'); }
    if (reduceMotion) { settle(); return; }
    title.addEventListener('animationend', settle, { once: true });
    // safety net in case animationend doesn't fire (e.g. animation skipped by browser)
    setTimeout(settle, 1400);

    zone.addEventListener('mousemove', (e) => {
      if (!title.classList.contains('title3d-settled')) return;
      const r = zone.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * max;
      const ry = (px - 0.5) * max;
      title.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });
    zone.addEventListener('mouseleave', () => {
      if (title.classList.contains('title3d-settled')) title.style.transform = '';
    });
  }

  global.Effects3D = { initTilt, initHero3D, initTitleTilt, reduceMotion };
})(window);

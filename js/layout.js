// ── SHARED LAYOUT ──
const NAV_HTML = `
<nav class="navbar">
  <div class="nav-inner">
    <a href="../index.html" class="nav-logo">
      <div class="logo-circle">R</div>
      <div class="logo-text">
        <div class="name">Raman Institute</div>
        <div class="sub">of Technologies</div>
      </div>
    </a>
    <ul class="nav-links">
      <li><a href="../index.html">Home</a></li>
      <li><a href="courses.html">Courses</a></li>
      <li><a href="gallery.html">Gallery</a></li>
      <li><a href="attendance.html">Attendance</a></li>
      <li><a href="alumni.html">Alumni</a></li>
      <li><a href="contact.html">Contact</a></li>
      <li><a href="contact.html" class="nav-enroll">Enroll Now</a></li>
    </ul>
    <div class="hamburger">
      <span></span><span></span><span></span>
    </div>
  </div>
  <div class="mobile-menu">
    <a href="../index.html">🏠 Home</a>
    <a href="courses.html">📚 Courses</a>
    <a href="gallery.html">🖼️ Gallery</a>
    <a href="attendance.html">📋 Attendance</a>
    <a href="alumni.html">🎓 Alumni</a>
    <a href="contact.html">📞 Contact</a>
    <a href="contact.html" style="color:#a78bfa;font-weight:700;">✨ Enroll Now</a>
  </div>
</nav>`;

const FOOTER_HTML = `
<footer>
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <div class="logo-circle" style="width:50px;height:50px;font-size:20px;">R</div>
        <div class="logo-text" style="margin-top:10px;">
          <div class="name" style="color:white;font-size:16px;">Raman Institute of Technologies</div>
        </div>
        <p>Empowering students with practical skills in Fashion Design, Computer Courses, Networking, DevOps, and quality tuition for classes 1–10.</p>
        <div class="social-links" style="margin-top:16px;">
          <div class="soc-btn" onclick="window.open('https://www.instagram.com/raman_institute_oftechnologies','_blank')">📸</div>
          <div class="soc-btn">📘</div>
          <div class="soc-btn">▶️</div>
          <div class="soc-btn">💬</div>
        </div>
      </div>
      <div class="footer-col">
        <h4>Courses</h4>
        <a href="courses.html">Fashion Designing</a>
        <a href="courses.html">Computer Basics</a>
        <a href="courses.html">Networking (Basic)</a>
        <a href="courses.html">Networking (Advanced)</a>
        <a href="courses.html">Hardware</a>
        <a href="courses.html">DevOps</a>
      </div>
      <div class="footer-col">
        <h4>Tuition Classes</h4>
        <a href="courses.html">Class 1–4 (Primary)</a>
        <a href="courses.html">Class 5–7 (Middle)</a>
        <a href="courses.html">Class 8–10 (Secondary)</a>
        <a href="attendance.html">Attendance Portal</a>
        <a href="alumni.html">Alumni Network</a>
      </div>
      <div class="footer-col">
        <h4>Quick Links</h4>
        <a href="../index.html">Home</a>
        <a href="gallery.html">Gallery</a>
        <a href="contact.html">Contact Us</a>
        <a href="contact.html">Enroll Now</a>
        <a href="#">Privacy Policy</a>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2025 Raman Institute of Technologies. All rights reserved.</p>
      <a href="https://www.instagram.com/raman_institute_oftechnologies" target="_blank">📸 Follow us on Instagram</a>
    </div>
  </div>
</footer>`;

// inject if placeholders exist
document.addEventListener('DOMContentLoaded', () => {
  const navEl = document.getElementById('nav-placeholder');
  const footerEl = document.getElementById('footer-placeholder');
  if (navEl) navEl.outerHTML = NAV_HTML;
  if (footerEl) footerEl.outerHTML = FOOTER_HTML;
});

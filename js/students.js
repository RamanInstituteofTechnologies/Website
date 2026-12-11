// Our Students: moving photo strip + rotating institute statements. Photos: images/students/.
// Quotes are drafts from STUDENT-TESTIMONIAL-DRAFTS.md style: confirm with each student before publishing. "role"+"company" show a placement tag.
(function(){
  var STUDENTS = [
 {
  "name": "Arshiya",
  "course": "Fashion Design",
  "img": "arshiya.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "Stitching used to scare me. Today I cut, sew and finish my own outfits."
 },
 {
  "name": "Asma Basapur",
  "course": "Fashion Design",
  "img": "asma-basapur.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "Every class had practical work, so I learned by doing, not just listening."
 },
 {
  "name": "Basangouda",
  "course": "Computer Basics & DevOps",
  "img": "basangouda.jpg",
  "learning": "Learning computer fundamentals, Linux, Docker and cloud tools.",
  "quote": "Linux commands looked confusing until we practised them in the lab."
 },
 {
  "name": "Geeta",
  "course": "Fashion Design",
  "img": "geeta.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "RIT gave me a skill I can use to earn from home."
 },
 {
  "name": "Karishma",
  "course": "Fashion Design",
  "img": "karishma.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "Pattern making became easy once the teachers showed it step by step."
 },
 {
  "name": "Muksan",
  "course": "Fashion Design",
  "img": "muksan.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "My first complete dress stitched at RIT is still my proudest moment."
 },
 {
  "name": "Neha",
  "course": "Fashion Design",
  "img": "neha.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "I understand measurements, cutting and fitting properly now."
 },
 {
  "name": "Ragavendra",
  "course": "Computer Basics & DevOps",
  "img": "ragavendra.jpg",
  "learning": "Learning computer fundamentals, Linux, Docker and cloud tools.",
  "role": "DevOps Engineer",
  "company": "TCS",
  "quote": "The DevOps lab practice at RIT helped me get my job at TCS."
 },
 {
  "name": "Raju",
  "course": "Computer Basics & DevOps",
  "img": "raju.jpg",
  "learning": "Learning computer fundamentals, Linux, Docker and cloud tools.",
  "role": "DevOps Engineer",
  "company": "HCL, Bengaluru",
  "quote": "RIT taught me DevOps from the basics, and today I work at HCL in Bengaluru."
 },
 {
  "name": "Ram",
  "course": "Computer Basics & DevOps",
  "img": "ram.jpg",
  "learning": "Learning computer fundamentals, Linux, Docker and cloud tools.",
  "role": "DevOps Engineer",
  "company": "Persistent Systems",
  "quote": "Starting from computer basics, I grew into a DevOps Engineer at Persistent Systems."
 },
 {
  "name": "Rama",
  "course": "Computer Basics",
  "img": "rama.jpg",
  "learning": "Learning MS Office, typing and everyday computer skills.",
  "quote": "I never touched a computer before. Now I type, use MS Office and browse confidently."
 },
 {
  "name": "Rameza",
  "course": "Fashion Design",
  "img": "rameza.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "I design and stitch for my family now, and they love it."
 },
 {
  "name": "Rashmi",
  "course": "Computer Basics",
  "img": "rashmi.jpg",
  "learning": "Learning MS Office, typing and everyday computer skills.",
  "quote": "Daily computer practice made typing and MS Office simple for me."
 },
 {
  "name": "Ravi",
  "course": "Computer Basics & DevOps",
  "img": "ravi.jpg",
  "learning": "Learning computer fundamentals, Linux, Docker and cloud tools.",
  "role": "DevOps Engineer",
  "company": "Dell Technologies",
  "quote": "Hard work and RIT's lab training took me to Dell Technologies."
 },
 {
  "name": "Reshma",
  "course": "Fashion Design",
  "img": "reshma.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "The teachers are patient and always ready to repeat until we understand."
 },
 {
  "name": "Sachin",
  "course": "Computer Basics & DevOps",
  "img": "sachin.jpg",
  "learning": "Learning computer fundamentals, Linux, Docker and cloud tools.",
  "quote": "Learning a new tool every week made me feel ready for an IT career."
 },
 {
  "name": "Sania",
  "course": "Fashion Design",
  "img": "sania.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "I learned the whole process, from taking measurements to the final stitch."
 },
 {
  "name": "Shazia",
  "course": "Fashion Design",
  "img": "shazia.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "I started with basics and now I can plan and make full garments myself."
 },
 {
  "name": "Shruthi",
  "course": "Fashion Design",
  "img": "shruthi.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "Fashion design felt too big at first. Small daily practice made it easy."
 },
 {
  "name": "Shwetha",
  "course": "Fashion Design",
  "img": "shwetha.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "I joined as a beginner and left with confidence to take orders."
 },
 {
  "name": "Suhas",
  "course": "Computer Basics & DevOps",
  "img": "suhas.jpg",
  "learning": "Learning computer fundamentals, Linux, Docker and cloud tools.",
  "quote": "Docker made sense only after we ran it ourselves in the lab."
 },
 {
  "name": "Yaseen Desai",
  "course": "Computer Basics",
  "img": "yaseen-desai.jpg",
  "learning": "Learning MS Office, typing and everyday computer skills.",
  "quote": "Now I handle typing, Word and Excel without asking for help."
 },
 {
  "name": "Zareen",
  "course": "Fashion Design",
  "img": "zareen.jpg",
  "learning": "Learning pattern making, stitching and garment construction.",
  "quote": "Learning in my own town gave me a skill without leaving home."
 },
 {
  "name": "Sanvi",
  "course": "Placed Students",
  "img": "sanvi.jpg",
  "learning": "",
  "role": "BDM",
  "company": "KinetixSphere, Bengaluru",
  "quote": "RIT built my confidence to talk to clients, and now I work in business development."
 },
 {
  "name": "Masabi M",
  "course": "Placed Students",
  "img": "masabi-m.jpg",
  "learning": "",
  "role": "BDM",
  "company": "KinetixSphere, Bengaluru",
  "quote": "Studying close to home at RIT helped me step into a BDM role in Bengaluru."
 },
 {
  "name": "Naaz S",
  "course": "Placed Students",
  "img": "naaz-s.jpg",
  "learning": "",
  "role": "HR",
  "company": "KinetixSphere, Bengaluru",
  "quote": "The support I got at RIT helped me start my HR career at KinetixSphere."
 }
,
 {
  "name": "Siddesh",
  "course": "Networking & Hardware",
  "img": "",
  "learning": "",
  "role": "Technical Support",
  "company": "Concentrix Pvt Ltd",
  "quote": "Practical networking labs at RIT made troubleshooting feel natural, and that helped me start in technical support."
 },
 {
  "name": "Govind",
  "course": "Networking & Hardware",
  "img": "",
  "learning": "",
  "role": "Technical Support",
  "company": "Concentrix Pvt Ltd",
  "quote": "RIT's step-by-step classes gave me the confidence to handle customer issues from day one."
 },
 {
  "name": "Pranav",
  "course": "Networking & Hardware",
  "img": "",
  "learning": "",
  "role": "Technical Support",
  "company": "Skoda",
  "quote": "Hands-on computer and network practice at RIT prepared me for a technical support role at Skoda."
 },
 {
  "name": "Ishaan",
  "course": "Networking & Hardware",
  "img": "",
  "learning": "",
  "role": "Technical Support",
  "company": "Gimo Solution",
  "quote": "Learning hardware and networking basics here helped me solve real problems at work."
 },
 {
  "name": "Smitha",
  "course": "Networking & Hardware",
  "img": "",
  "learning": "",
  "role": "Technical Support",
  "company": "Vibry Technologies",
  "quote": "The patient teachers at RIT turned my interest in computers into a job in technical support."
 },
 {
  "name": "Vidya",
  "course": "Networking & Hardware",
  "img": "",
  "learning": "",
  "role": "Hardware Engineer",
  "company": "Pi Square Technologies",
  "quote": "Working on real hardware in the lab at RIT is what got me ready to become a hardware engineer."
 },
 {
  "name": "Reena",
  "course": "Networking & Hardware",
  "img": "",
  "learning": "",
  "role": "Jr. System Engineer",
  "company": "42Gears Mobility Systems",
  "quote": "Networking and system practice at RIT helped me begin my career as a junior system engineer."
 }
];
  var STATEMENTS = [
    'Fashion Design: from your first stitch to confident garment making.',
    'Computer Basics: use MS Office, typing and the internet with confidence.',
    'DevOps: Linux, Docker and cloud tools taught step by step.',
    'Practical, hands-on practice in our labs, not just theory.',
    'Learn close to home in Ankalgi: Gokak, Belagavi and nearby villages.',
    'Our students have been placed at TCS, HCL, Dell Technologies, Persistent Systems, Concentrix, 42Gears and KinetixSphere.',
    'DevOps students from RIT are now working as DevOps Engineers in top IT companies.',
    'Fashion Design students learn to cut, stitch and design garments they are proud to wear.',
    'Beginners welcome: many of our students started with no computer or stitching experience.',
    'Women and girls from nearby villages are building skills and earning with RIT training.',
    'Every student gets hands-on lab and workshop practice, not just theory.',
    'From Ankalgi to Bengaluru: RIT students are building real careers.',
    'Networking & Hardware students (A+, CCNA and more) are placed in technical support, hardware and system engineer roles.',
    'Our students work in technical support at Concentrix, Skoda, Gimo Solution and Vibry Technologies.',
    '350+ students have enrolled at RIT, and we also hosted free skill-development courses with Barclays, Lowe\'s and Samarthanam.',
    '100% Placement Assistance: we never leave our students. We help every student prepare, apply and get interview-ready.',
    'Admissions open 2026. Call or WhatsApp to join the next batch.'
  ];
  var el = document.getElementById('studentsWall');
  if (!el) return;
  var base = el.getAttribute('data-base') || '';
  var cls = {'Fashion Design':'fd','Computer Basics':'cb','Computer Basics & DevOps':'cd','Placed Students':'pl','Networking & Hardware':'nh'};
  var chips = ['All','Placed Students','Fashion Design','Computer Basics','Computer Basics & DevOps','Networking & Hardware'];
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function card(s){
    return '<article class="stu-card" data-course="'+esc(s.course)+'">' +
      (s.img ? '<div class="stu-photo"><img src="'+base+'images/students/'+esc(s.img)+'" alt="'+esc(s.name)+', '+esc(s.course)+' student at Raman Institute of Technologies" loading="lazy" width="480" height="600"/></div>' : '<div class="stu-photo stu-noimg" role="img" aria-label="'+esc(s.name)+'"><span>'+esc(s.name.split(' ').map(function(w){return w.charAt(0);}).slice(0,2).join('').toUpperCase())+'</span></div>') +
      '<div class="stu-body"><h3>'+esc(s.name)+'</h3><span class="stu-badge '+cls[s.course]+'">'+esc(s.course)+'</span>' +
      (s.company ? '<span class="stu-placed">&#127942; '+esc(s.role)+' at '+esc(s.company)+'</span>' : '') +
      (s.quote ? '<blockquote>'+esc(s.quote)+'</blockquote>' : '<p>'+esc(s.learning)+'</p>') + '</div></article>';
  }
  el.innerHTML =
    '<div class="stu-filters">' + chips.map(function(c,i){ return '<button type="button" class="stu-chip'+(i===0?' active':'')+'" data-f="'+esc(c)+'">'+esc(c)+'</button>'; }).join('') + '</div>' +
    '<div class="stu-marquee"><div class="stu-track" id="stuTrack"></div></div>' +
    '<div class="stu-statement" aria-live="off"><span id="stuStatement"></span></div>';
  var track = document.getElementById('stuTrack');
  function render(f){
    var list = STUDENTS.filter(function(s){ return f==='All' || (f==='Placed Students' ? !!s.company : s.course===f); });
    var seq = list.slice();
    while (seq.length < 10) seq = seq.concat(list);       // fill the strip
    var html = seq.map(card).join('');
    track.innerHTML = html + html;                         // doubled for a seamless loop
    track.style.animationDuration = Math.max(25, seq.length * 3.2) + 's';
  }
  render('All');
  el.addEventListener('click', function(e){
    var b = e.target.closest('.stu-chip'); if (!b) return;
    el.querySelectorAll('.stu-chip').forEach(function(x){ x.classList.toggle('active', x===b); });
    render(b.getAttribute('data-f'));
  });
  var st = document.getElementById('stuStatement'), i = 0;
  function show(){ st.classList.remove('in'); setTimeout(function(){ st.textContent = STATEMENTS[i % STATEMENTS.length]; st.classList.add('in'); i++; }, 350); }
  show(); setInterval(show, 4200);
})();

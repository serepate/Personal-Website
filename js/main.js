// Resume viewer, Circle/List toggle and the career wheel.
(function () {
  // ---- Resume viewer
  var modal = document.getElementById('pdf-modal');
  var lastFocus = null;
  function openPdf() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('.pdf-close').focus();
  }
  function closePdf() {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('[data-open-resume]').forEach(function (b) { b.addEventListener('click', openPdf); });
  if (modal) {
    modal.querySelector('.pdf-close').addEventListener('click', closePdf);
    modal.addEventListener('click', function (e) { if (e.target === modal) closePdf(); });
    modal.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePdf(); });
  }

  // ---- Work page only
  var scroller = document.getElementById('wheel-scroll');
  if (!scroller) return;

  var JOBS = [
    { n: '01', org: 'IESE Business School', role: 'MBA · Barcelona', when: '2025 – 27', line: 'Now I’m connecting it all.', desc: 'Bringing tech, business and impact together through AI and data science coursework. President of the Responsible Business Club, leading programming for the Doing Good, Doing Well conference.' },
    { n: '02', org: 'UNICEF', role: 'Thought Leadership & Strategic Engagement Intern · New York', when: 'Jun – Sep 26', line: 'I brought AI into a global institution.', desc: 'Built a Copilot framework and template library, and trained staff to use them to make thought leadership and communication faster and sharper. Launched the flagship Working Paper Series and moved KPI reporting into a live Power BI system used in biweekly leadership reviews.' },
    { n: '03', org: 'Capgemini Americas', role: 'Project Lead, client delivery', when: 'May 21 – Aug 25', line: 'I turned client ideas into products.', desc: 'Billable lead on a Fortune 500 loyalty and rewards program: an 80+ person team across 6 regions and 23 client relationships. Bridged strategic vision and technical reality so features shipped on time.' },
    { n: '04', org: 'Capgemini Americas', role: 'Project Management, Sustainability Accelerated Services', when: 'Aug 21 – Aug 25', line: 'I turned pitches into contracts.', desc: 'Held alongside client delivery. Chief-of-staff support to the VPs leading Sustainability for the Americas: proposals, partnerships and finances. Helped win an $11M utility contract in a new market and pursue federal green funding.' },
    { n: '05', org: 'Capgemini Americas', role: 'Board Member & Program Founder, OCEAN ERG', when: 'Jan 21 – Aug 25', line: 'I built community around impact.', desc: 'Held alongside client delivery. Leadership board of a 500+ member sustainability network: ran Earth Week and Earth Overshoot Day programming, and founded a program connecting members with client sustainability work.' },
    { n: '06', org: 'Indiana University', role: 'B.S. Computer Science', when: '2016 – 20', line: 'I learned the logic behind the code.', desc: 'Algorithms, methodology, and building applications: the foundation for everything since.' }
  ];
  var ITEMS = [
    ['AI strategy'], ['Enablement'], ['Responsible AI'], [JOBS[0].line, 0],
    ['Responsible Business Club'], ['Doing Good, Doing Well'], ['Data science'], ['1st place, MBB case competition'], [JOBS[1].line, 1],
    ['Copilot framework'], ['Staff training'], ['Working Paper Series'], ['Power BI reporting'], [JOBS[2].line, 2],
    ['80+ person team'], ['6 global regions'], ['23 client relationships'], ['Loyalty & rewards'], [JOBS[3].line, 3],
    ['$11M utility contract'], ['Federal green funding'], ['New markets'], ['Partnerships'], [JOBS[4].line, 4],
    ['500+ members'], ['Earth Week'], ['Earth Overshoot Day'], [JOBS[5].line, 5],
    ['Algorithms'], ['Python'], ['Applications']
  ];

  // List view
  var list = document.getElementById('job-list');
  list.innerHTML = JOBS.map(function (j) {
    return '<article class="job"><span class="num">' + j.n + '</span><div class="body"><div class="head"><h3>' + j.org +
      '</h3><span class="when">' + j.when + '</span></div><p class="lbl role">' + j.role + '</p><p class="line">' + j.line +
      '</p><p class="desc">' + j.desc + '</p></div></article>';
  }).join('');

  // Wheel
  var stage = document.getElementById('wheel-stage');
  var logoInk = 'assets/logo-ink.png';
  var majors = [];
  var els = ITEMS.map(function (it, i) {
    var el;
    if (it.length > 1) {
      majors[it[1]] = i;
      el = document.createElement('button');
      el.className = 'w-item major btn-reset';
      el.innerHTML = '<span class="w-badge" aria-hidden="true"><img src="' + logoInk + '" alt=""></span>' + it[0];
      el.addEventListener('click', function () { goTo(it[1]); });
    } else {
      el = document.createElement('span');
      el.className = 'w-item minor';
      el.setAttribute('aria-hidden', 'true');
      el.textContent = it[0];
    }
    stage.insertBefore(el, stage.querySelector('.scroll-hint'));
    return el;
  });

  var M = JOBS.length, step = 6.2, R = 790, cx = -510, cy = 410, active = -1;
  var panel = {
    count: document.getElementById('w-count'), org: document.getElementById('w-org'),
    meta: document.getElementById('w-meta'), desc: document.getElementById('w-desc')
  };

  function render() {
    var max = scroller.scrollHeight - scroller.clientHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0;
    var t = p * (M - 1), k = Math.min(Math.floor(t), M - 2), f = t - k;
    var a = Math.round(t);
    var pos = majors[k] + f * (majors[k + 1] - majors[k]);
    els.forEach(function (el, i) {
      var th = (i - pos) * step, rad = th * Math.PI / 180;
      var x = cx + R * Math.cos(rad), y = cy + R * Math.sin(rad);
      var o = Math.max(0, 1 - Math.abs(th) / 78);
      var isMajor = el.classList.contains('major');
      el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + th.toFixed(2) + 'deg) translateY(-50%)';
      el.style.opacity = (isMajor ? o : o * 0.7).toFixed(2);
      el.style.visibility = o === 0 ? 'hidden' : 'visible';
    });
    if (a !== active) {
      active = a;
      els.forEach(function (el, i) { el.classList.toggle('active', i === majors[a]); });
      var j = JOBS[a];
      panel.count.textContent = j.n + ' / 0' + M;
      panel.org.textContent = j.org;
      panel.meta.textContent = j.role + ' · ' + j.when;
      panel.desc.textContent = j.desc;
    }
  }
  function goTo(k) {
    var max = scroller.scrollHeight - scroller.clientHeight;
    scroller.scrollTo({ top: max * k / (M - 1), behavior: 'smooth' });
  }
  scroller.addEventListener('scroll', function () { requestAnimationFrame(render); }, { passive: true });
  document.getElementById('w-prev').addEventListener('click', function () { goTo(Math.max(0, active - 1)); });
  document.getElementById('w-next').addEventListener('click', function () { goTo(Math.min(M - 1, active + 1)); });
  render();

  // Circle / List toggle
  var wheelSec = document.getElementById('wheel-section');
  var listSec = document.getElementById('list-section');
  var bWheel = document.getElementById('view-circle'), bList = document.getElementById('view-list');
  function setView(v) {
    var isList = v === 'list';
    wheelSec.hidden = isList; listSec.hidden = !isList;
    bWheel.setAttribute('aria-pressed', String(!isList));
    bList.setAttribute('aria-pressed', String(isList));
    if (!isList) render();
  }
  bWheel.addEventListener('click', function () { setView('circle'); });
  bList.addEventListener('click', function () { setView('list'); });
})();

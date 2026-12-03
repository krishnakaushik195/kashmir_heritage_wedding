(function () {
  "use strict";

  document.documentElement.classList.add("js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var LEAF = "M50 80 L38 75 L6 62 L22 55 L27 50 L10 24 L30 28 L37 33 L42 16 L50 3 L58 16 L63 33 L70 28 L90 24 L73 50 L78 55 L94 62 L62 75 Z";

  /* ---------- Falling chinar leaves (confetti) ---------- */
  var canvas = $("leaves"), ctx = canvas.getContext("2d");
  var leafPath = window.Path2D ? new Path2D(LEAF) : null;
  var leaves = [], running = false;
  var COLORS = ["#c0391b", "#d97a1e", "#e8a33a", "#a3281a", "#c9a24a", "#8f3a16"];
  function size() { canvas.width = innerWidth; canvas.height = innerHeight; }
  size();
  addEventListener("resize", size);
  function shower(count, x, y) {
    if (reduceMotion || !leafPath) return;
    for (var i = 0; i < count; i++) {
      var burst = x !== undefined;
      leaves.push({
        x: burst ? x : Math.random() * canvas.width, y: burst ? y : -30 - Math.random() * 120,
        vx: (Math.random() - 0.5) * (burst ? 9 : 1.5), vy: burst ? -Math.random() * 7 - 2 : Math.random() * 1.2 + 0.8,
        s: Math.random() * 14 + 12, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.06,
        sway: Math.random() * 6, c: COLORS[(Math.random() * COLORS.length) | 0]
      });
    }
    if (!running) { running = true; requestAnimationFrame(draw); }
  }
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = leaves.length - 1; i >= 0; i--) {
      var p = leaves[i];
      p.vy = Math.min(p.vy + 0.06, 2.2); p.vx *= 0.985; p.sway += 0.04;
      p.x += p.vx + Math.sin(p.sway) * 0.9; p.y += p.vy; p.rot += p.vr;
      if (p.y > canvas.height + 40) { leaves.splice(i, 1); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.s / 100, p.s / 100 * (0.7 + Math.abs(Math.sin(p.sway)) * 0.3));
      ctx.translate(-50, -50); ctx.fillStyle = p.c; ctx.fill(leafPath); ctx.restore();
    }
    if (leaves.length) requestAnimationFrame(draw);
    else { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  }

  /* ---------- Intro doors ---------- */
  var intro = $("doorsIntro"), opened = false;
  var behind = document.querySelectorAll(".site-header, main, .site-footer");
  function setInert(on) { behind.forEach(function (el) { el.inert = on; }); }
  function openDoors() {
    if (opened) return;
    opened = true;
    intro.classList.add("is-open");
    document.body.classList.remove("is-locked");
    setInert(false);
    setTimeout(function () {
      intro.classList.add("is-gone");
      intro.dispatchEvent(new Event("intro:gone"));
      shower(70);
    }, reduceMotion ? 0 : 1900);
  }
  $("openDoors").addEventListener("click", openDoors);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") openDoors(); });
  if (location.hash) {
    intro.classList.add("is-open", "is-gone");
    document.body.classList.remove("is-locked");
    opened = true;
  } else {
    setInert(true);
    $("openDoors").focus();
    setTimeout(openDoors, 7500);
  }
  function afterIntro(fn) {
    if (intro.classList.contains("is-gone")) fn();
    else intro.addEventListener("intro:gone", fn, { once: true });
  }

  /* ---------- Reveal ---------- */
  var reveals = document.querySelectorAll(".chapter, .story-games > *, .nikah-grid > *, .woodwork .photo, .heirloom-grid > *, .feast-strip .photo, .gallery .photo, .invite-aside");
  reveals.forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 0.1 + "s"; io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }
  function onView(el, fn, threshold) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: threshold || 0.4 });
    o.observe(el);
  }

  /* ---------- Countdown: runs down to zero once ---------- */
  var cd = { d: $("cdDays"), h: $("cdHours"), m: $("cdMins"), s: $("cdSecs") };
  function pad(n, len) { n = String(n); while (n.length < len) n = "0" + n; return n; }
  function show(total) {
    var s = Math.max(0, Math.round(total));
    cd.d.textContent = pad(Math.floor(s / 86400), 3);
    cd.h.textContent = pad(Math.floor((s % 86400) / 3600), 2);
    cd.m.textContent = pad(Math.floor((s % 3600) / 60), 2);
    cd.s.textContent = pad(s % 60, 2);
  }
  function finish() { show(0); $("cdDone").classList.add("is-shown"); }
  function runCountdown() {
    if (reduceMotion) { finish(); return; }
    var start = 12 * 86400 + 6 * 3600 + 41 * 60 + 9, dur = 2400, t0 = performance.now();
    (function frame(now) {
      var p = Math.min(1, (now - t0) / dur);
      show(start * Math.pow(1 - p, 3));
      if (p < 1) requestAnimationFrame(frame);
      else { finish(); var r = $("countdown").getBoundingClientRect(); shower(50, r.left + r.width / 2, r.top); }
    })(t0);
  }
  show(0);
  afterIntro(function () { onView($("countdown"), runCountdown, 0.6); });

  /* ---------- "What about you?" ---------- */
  var QA = [
    ["So — what do you do?", "I run a coffee shop. What about you?"],
    ["Where did you grow up?", "Between the UK and Delhi, mostly. What about you?"],
    ["Do you like Srinagar in winter?", "Honestly? I'm no match for the cold. What about you?"],
    ["Tea or coffee?", "Coffee. Obviously. What about you?"],
    ["Are you a morning person?", "…Not really. What about you?"]
  ];
  var qi = 0;
  $("askBtn").addEventListener("click", function () {
    var pair = QA[qi % QA.length]; qi++;
    $("askQ").textContent = "Zamin: “" + pair[0] + "”";
    $("askReply").textContent = "Imaan: “" + pair[1] + "”";
    this.textContent = qi >= QA.length ? "Ask another (" + qi + ")" : "Ask another question";
  });

  /* ---------- Proposal tease ---------- */
  var tease = 0;
  $("teaseBtn").addEventListener("click", function () {
    tease++;
    var ring = $("ring");
    ring.classList.remove("is-pop"); void ring.offsetWidth; ring.classList.add("is-pop");
    setTimeout(function () { ring.classList.remove("is-pop"); }, 500);
    $("teaseReply").textContent = tease === 1
      ? "Down on one knee: “Will you marry me?” — proposal no. 1."
      : "On one knee again. “Will you marry me?” — proposal no. " + tease + ". The answer is still yes.";
  });

  /* ---------- The five-minute walk ---------- */
  var WALK = [
    { t: "Two homes, one wall between them — neighbours in Srinagar for about thirty-two years." },
    { t: "The plan: a small nikah at her home with a vakil and witnesses, the couple not seated together. By tradition, the groom wouldn't visit before the baraat." },
    { t: "But Imaan wanted to see him when she said “qubool hai”. Both asked their families to reconsider." },
    { t: "So Zamin made the five-minute walk to her home, the men of his family beside him.", groom: -456, men: -420 },
    { t: "The women of his family followed, singing…", groom: -456, men: -420, women: -330, notes: true },
    { t: "…and turned back at the gate, as tradition asks.", groom: -456, men: -420, women: 0 },
    { t: "Her father and brothers walked her downstairs to the chair opposite him, the nikah pardah between them. “Qubool hai.”", groom: -456, men: -420, women: 0, bride: true }
  ];
  var walkI = 0;
  var gGroom = $("gGroom"), gMen = $("gMen"), gWomen = $("gWomen");
  function moveTo(g, x) {
    var cur = g.getAttribute("data-x") || "0";
    if (String(x) !== cur && !reduceMotion) {
      g.classList.add("is-walking");
      clearTimeout(g._t); g._t = setTimeout(function () { g.classList.remove("is-walking"); }, 2400);
    }
    g.setAttribute("data-x", x);
    g.style.transform = "translateX(" + x + "px)";
  }
  function renderWalk() {
    var s = WALK[walkI];
    moveTo(gGroom, s.groom || 0); moveTo(gMen, s.men || 0); moveTo(gWomen, s.women || 0);
    $("gNotes").classList.toggle("is-on", !!s.notes);
    ["gBride", "gPardah", "gQubool"].forEach(function (id) { $(id).classList.toggle("is-on", !!s.bride); });
    $("walkCap").textContent = s.t;
    $("walkStep").textContent = (walkI + 1) + " / " + WALK.length;
    $("walkNext").textContent = walkI === WALK.length - 1 ? "✓ Qubool hai" : "Next ▸";
    $("walkNext").disabled = walkI === WALK.length - 1;
    if (s.bride) setTimeout(function () { var r = $("walkSvg").getBoundingClientRect(); shower(45, r.left + r.width * 0.2, r.top + r.height * 0.4); }, 700);
  }
  $("walkNext").addEventListener("click", function () { if (walkI < WALK.length - 1) { walkI++; renderWalk(); } });
  $("walkReset").addEventListener("click", function () { walkI = 0; renderWalk(); });
  renderWalk();

  /* ---------- Veil: take two ---------- */
  var veil = 0;
  $("veilBtn").addEventListener("click", function () {
    veil = (veil + 1) % 3;
    if (veil === 1) {
      $("veilReply").textContent = "Nerves. In the moment, he completely forgot.";
      this.textContent = "Take two — for the pictures";
    } else if (veil === 2) {
      $("veilReply").textContent = "“I need you to recreate this for my pictures,” she messaged. As his relatives left, he stayed another fifteen minutes — and lifted the veil.";
      this.textContent = "↺ Replay";
      var r = this.getBoundingClientRect(); shower(40, r.left + r.width / 2, r.top);
    } else {
      $("veilReply").textContent = "";
      this.textContent = "Lift the veil";
    }
  });

  /* ---------- Tilla stitching ---------- */
  var tilla = $("tilla");
  $("stitchBtn").addEventListener("click", function () {
    var on = tilla.classList.contains("is-stitched");
    if (on) {
      tilla.classList.remove("is-stitched");
      this.textContent = "Stitch the tilla";
    } else {
      tilla.classList.add("is-stitched");
      this.textContent = "↺ Unpick";
    }
  });
  onView(tilla, function () { tilla.classList.add("is-stitched"); $("stitchBtn").textContent = "↺ Unpick"; }, 0.6);

  /* ---------- Tumbaknari drum ---------- */
  var drum = $("drum"), hits = 0, NEED = 6, audio = null;
  function thump(high) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(high ? 330 : 150, t);
      o.frequency.exponentialRampToValueAtTime(high ? 180 : 55, t + 0.22);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(high ? 0.35 : 0.7, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (high ? 0.18 : 0.35));
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.4);
    } catch (e) {}
  }
  drum.addEventListener("click", function () {
    hits++;
    thump(hits % 2 === 0);
    drum.classList.remove("is-hit"); void drum.offsetWidth; drum.classList.add("is-hit");
    $("beatBar").style.width = Math.min(100, (hits / NEED) * 100) + "%";
    if (hits === NEED) {
      $("wanwunLine").classList.add("is-shown");
      var r = drum.getBoundingClientRect(); shower(40, r.left + r.width / 2, r.top + 20);
    }
  });

  /* ---------- Twelve-day calendar ---------- */
  var EV = {
    "11": { when: "Tuesday 11 August 2026", title: "The celebrations begin", img: ["images/char-chinar.jpg", "Char Chinar, Dal Lake (illustrative)"],
      body: "<p>Nearly two weeks of celebrations open across the two neighbouring homes. Kashmiri weddings are traditionally hosted separately by the bride's and groom's families — and here, both could celebrate without going far.</p><p>It was also, as Imaan puts it, a chance to reciprocate years of invitations.</p>" },
    "14": { when: "Friday 14 August 2026", title: "The dholki", img: ["images/marigolds.jpg", "Marigold garlands (illustrative)"],
      body: "<ul><li>Vasudha Prabhakar decorated Imaan's home with marigolds, gold gota, antique chandeliers and flower-draped swings.</li><li>Guests sat low around the dance floor to watch the family performances up close.</li><li>When relatives backed out of the dances, her brother refused to let them go: <q>I don't care if I'm the only one dancing, I'll make it happen.</q> Her girlfriends, parents and brother performed before Kashmiri singer Waqar Khan took over.</li><li>Imaan wore an orange-and-yellow Debyani lehenga with antique gold dabka, her mother's wedding jewellery and a traditional paranda in her hair.</li><li>Sanjeev Caterers served wazwan with a continental buffet, then halwas, ice creams, kulfi and cakes.</li></ul>" },
    "22": { when: "Saturday 22 August 2026", title: "Phirsaal", img: ["images/wazwan-feast.jpg", "A wazwan feast (illustrative)"],
      body: "<p>The celebrations closed with the phirsaal — a post-wedding meal hosted by the bride's family for the couple.</p>" },
    nikah: { when: "Date not reported", title: "Aab Sherun & the nikah", img: ["images/pinjrakari.jpg", "Kashmiri lattice woodwork (illustrative)"],
      body: "<ul><li>Morning: Aab Sherun, the ceremonial bath, in her grandmother's tilla pheran and her mother's green brocade dupatta.</li><li>Zamin walked over with the men of his family; the nikah took place at her home with the pardah between them.</li><li>The back hall: sunlight through a glass ceiling onto Kashmiri woodwork, white and green flowers.</li><li>Then kehwa, wazwan and Kashmiri moonlight dessert — and wanwun sung to the tumbaknari.</li></ul>" },
    qawwali: { when: "Evening of the nikah", title: "Qawwali at the Taj", img: ["images/nishat-bagh.jpg", "Srinagar at sunset (illustrative)"],
      body: "<ul><li>At the Taj Hotel in Srinagar with the Nizami Brothers, whose qawwali they both loved.</li><li>They walked in as the musicians performed <em>Afreen Afreen</em>, and later joined their guests on the dance floor.</li><li>Imaan wore a Preeti Kler kurta and sharara with a hot-pink dabka dupatta made with a local Kashmiri designer — and, because it “wasn't quite giving bride”, a teal hat.</li></ul><blockquote>“It was also the only outfit where I really allowed myself to explore my own creativity.”</blockquote>" },
    baraat: { when: "About a week after the nikah", title: "Baraat & rukhsati", img: ["images/woodcarving-papier.jpg", "Kashmiri craft (illustrative)"],
      body: "<ul><li>Around 500 women gathered for the lunch hosted by Imaan's family before the evening rukhsati.</li><li>Upstairs, her father knocked every few minutes to ask how much longer she needed.</li><li>Her brothers and mamu waited with the phoolon ki chaadar; aunties lined her path downstairs, phones raised.</li><li>She wore red, as she always intended: a Falguni Shane Peacock lehenga with Swarovski crystals, jewellery by Motiwala Jewellers, hair and make-up by Meera Sakhrani.</li></ul>" }
  };
  var FAMILY = { title: "A family day", body: "<p>Celebrations continued across the two homes. This day isn't detailed in the feature.</p>" };
  var calDays = $("calDays"), calPanel = $("calPanel"), calUndated = $("calUndated");
  var WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var buttons = [];
  function select(btn, key, when) {
    buttons.forEach(function (b) { b.setAttribute("aria-selected", b === btn); });
    var e = EV[key] || FAMILY;
    calPanel.classList.toggle("no-img", !e.img);
    calPanel.innerHTML = '<div><p class="when">' + (e.when || when) + "</p><h3>" + e.title + "</h3>" + e.body + "</div>" +
      (e.img ? '<figure class="photo"><img src="' + e.img[0] + '" alt="" loading="lazy" /><figcaption>' + e.img[1] + "</figcaption></figure>" : "");
  }
  for (var d = 11; d <= 22; d++) {
    var dt = new Date(2026, 7, d), key = String(d), ev = EV[key];
    var b = document.createElement("button");
    b.type = "button"; b.className = "cal__day" + (ev ? " has-event" : ""); b.setAttribute("role", "tab");
    b.innerHTML = "<small>" + WD[dt.getDay()] + "</small><b>" + d + "</b>" + (ev ? "<i>" + ev.title.replace("The celebrations begin", "Begins") + "</i>" : '<svg aria-hidden="true"><use href="#chinar"/></svg>');
    b.setAttribute("aria-label", WD[dt.getDay()] + " " + d + " August" + (ev ? " — " + ev.title : " — family day"));
    (function (btn, k, w) { btn.addEventListener("click", function () { select(btn, k, w); }); })(b, key, WD[dt.getDay()] + " " + d + " August 2026");
    calDays.appendChild(b); buttons.push(b);
  }
  var label = document.createElement("span"); label.textContent = "Dates not reported:"; calUndated.appendChild(label);
  [["nikah", "Nikah"], ["qawwali", "Qawwali night"], ["baraat", "Baraat & rukhsati"]].forEach(function (u) {
    var c = document.createElement("button");
    c.type = "button"; c.className = "cal__chip"; c.textContent = u[1];
    c.addEventListener("click", function () { select(c, u[0]); });
    calUndated.appendChild(c); buttons.push(c);
  });
  select(buttons[3], "14");

  /* ---------- Wazwan trami ---------- */
  var courses = document.querySelectorAll(".course"), served = 0;
  var cImg = $("courseImg"), cCap = $("courseCap");
  var DEFAULT = [cImg.getAttribute("src"), cCap.textContent, cImg.alt];
  function setPhoto(src, cap, alt) {
    if (cImg.getAttribute("src") === src) return;
    cImg.classList.add("is-swapping");
    setTimeout(function () { cImg.src = src; cImg.alt = alt; cCap.textContent = cap; cImg.classList.remove("is-swapping"); }, reduceMotion ? 0 : 300);
  }
  $("serveBtn").addEventListener("click", function () {
    if (served >= courses.length) return;
    var c = courses[served]; c.classList.add("is-served"); served++;
    $("courseCount").textContent = served + " / " + courses.length;
    var name = c.querySelector("strong").textContent;
    if (c.dataset.img) setPhoto(c.dataset.img, name + " (illustrative)", name);
    if (served === courses.length) {
      this.textContent = "✓ The trami is complete";
      this.disabled = true;
      var r = this.getBoundingClientRect(); shower(40, r.left + r.width / 2, r.top);
    }
  });
  $("trayReset").addEventListener("click", function () {
    served = 0;
    courses.forEach(function (c) { c.classList.remove("is-served"); });
    $("courseCount").textContent = "0 / " + courses.length;
    $("serveBtn").disabled = false; $("serveBtn").textContent = "Serve the next course";
    setPhoto(DEFAULT[0], DEFAULT[1], DEFAULT[2]);
  });

  /* ---------- Seasons ---------- */
  var SEASON = {
    summer: '<figure class="photo"><img src="images/shikara.jpg" alt="A shikara on Dal Lake" width="1500" height="1014" /><figcaption>Dal Lake, Srinagar (illustrative)</figcaption></figure><div><h3>Six to seven months in Kashmir</h3><p>Imaan spends most of the year in Srinagar, where she runs her coffee shop, Shot. Zamin spends most of the year here too, running his real estate business and hospitality projects.</p><p>It\'s also where they had their first meeting — at The Lalit, on a Friday morning in September.</p></div>',
    winter: '<div class="dunes" role="img" aria-label="An illustrated desert sun over dunes"></div><div><h3>Winters in Dubai</h3><p>Imaan winters in Dubai, admitting she is no match for Srinagar\'s cold; Zamin spends shorter stretches of winter there too.</p><p>It was in Dubai, the winter after the families agreed, away from the wedding discussions, that it first sank in: <q>For the first time, it was simply the two of us.</q></p></div>'
  };
  var seasonBtns = document.querySelectorAll(".season__toggle button");
  function setSeason(s) {
    seasonBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.season === s); });
    $("seasonPanel").innerHTML = SEASON[s];
  }
  seasonBtns.forEach(function (b) { b.addEventListener("click", function () { setSeason(b.dataset.season); }); });
  setSeason("summer");

  /* ---------- Invitation seal ---------- */
  $("sealBtn").addEventListener("click", function () {
    var env = $("envelope");
    env.classList.add("is-open");
    this.setAttribute("aria-expanded", "true");
    var r = env.getBoundingClientRect();
    setTimeout(function () { shower(60, r.left + r.width / 2, r.top + r.height / 3); }, reduceMotion ? 0 : 500);
    $("inviteCard").setAttribute("tabindex", "-1"); $("inviteCard").focus({ preventScroll: true });
  });

  /* ---------- RSVP ---------- */
  var form = $("rsvpForm"), thanks = $("rsvpThanks");
  function setError(input, errEl, msg) {
    errEl.textContent = msg;
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    return !msg;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("name"), email = $("email");
    var okName = setError(name, $("nameError"), name.value.trim() ? "" : "Please enter your full name.");
    var okEmail = setError(email, $("emailError"), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Please enter a valid email address.");
    if (!okName) { name.focus(); return; }
    if (!okEmail) { email.focus(); return; }
    var evs = [].slice.call(form.querySelectorAll("input[name=events]:checked")).map(function (i) { return i.value; });
    var first = name.value.trim().split(/\s+/)[0];
    $("thanksTitle").textContent = "Shukriya, " + first;
    var msg = evs.length
      ? "Your reply has been noted for: " + evs.join(", ") + ". The kehwa will be waiting."
      : "Thank you for letting the families know — you will be missed.";
    if ($("dua").value.trim()) msg += " Your dua will reach Imaan and Zamin.";
    $("thanksMsg").textContent = msg;
    form.hidden = true; thanks.hidden = false; thanks.focus();
    if (evs.length) shower(80);
  });
  $("rsvpAgain").addEventListener("click", function () { thanks.hidden = true; form.hidden = false; $("name").focus(); });
})();

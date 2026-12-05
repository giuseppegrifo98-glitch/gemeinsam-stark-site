/* Gemeinsam Stark · Entwurf 2
   Handpan in D-Kurd mit Web Audio (keine Audiodateien), Funken im Morgenhimmel,
   Punkte, die beim Scrollen zu einem Herz werden. */
(function () {
  'use strict';
  var ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var schmal = window.innerWidth < 700;

  function klemme(v, a, b) { return v < a ? a : v > b ? b : v; }
  function glatt(a, b, v) { var t = klemme((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  function leinwand(canvas) {
    var c = canvas.getContext('2d');
    var obj = { c: c, w: 0, h: 0 };
    obj.passen = function () {
      var r = canvas.getBoundingClientRect();
      obj.w = r.width; obj.h = r.height;
      canvas.width = Math.round(r.width * DPR);
      canvas.height = Math.round(r.height * DPR);
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
    };
    obj.passen();
    return obj;
  }

  /* ================= Funken im Hero ================= */
  var hero = document.querySelector('.hero');
  var funkenCanvas = document.getElementById('funken');
  var funken = [];
  var fk = funkenCanvas ? leinwand(funkenCanvas) : null;
  var heroSichtbar = true;

  function neuerFunke(x, y, vx, vy, gross) {
    return { x: x, y: y, vx: vx, vy: vy, r: gross ? 1.6 + Math.random() * 2.6 : 0.8 + Math.random() * 1.8, leben: 0, max: gross ? 70 + Math.random() * 60 : 260 + Math.random() * 260, wackel: Math.random() * 6.28, hell: gross };
  }
  function grundFunke() {
    return neuerFunke(Math.random() * fk.w, fk.h * (0.55 + Math.random() * 0.5), (Math.random() - 0.5) * 0.15, -(0.18 + Math.random() * 0.45), false);
  }
  if (fk) {
    var anzahl = ruhig ? 0 : (schmal ? 38 : 70);
    for (var i = 0; i < anzahl; i++) { var f0 = grundFunke(); f0.leben = Math.random() * f0.max; funken.push(f0); }
  }
  function funkenMalen() {
    if (!fk) return;
    var c = fk.c;
    c.clearRect(0, 0, fk.w, fk.h);
    c.globalCompositeOperation = 'lighter';
    for (var i = funken.length - 1; i >= 0; i--) {
      var p = funken[i];
      p.leben++;
      p.wackel += 0.03;
      p.x += p.vx + Math.sin(p.wackel) * 0.18;
      p.y += p.vy;
      if (p.hell) { p.vx *= 0.97; p.vy = p.vy * 0.97 - 0.02; }
      var t = p.leben / p.max;
      if (t >= 1 || p.y < -20) {
        if (p.hell) { funken.splice(i, 1); continue; }
        funken[i] = grundFunke(); continue;
      }
      var a = Math.sin(t * Math.PI) * (p.hell ? 1 : 0.75);
      var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      g.addColorStop(0, 'rgba(255,236,200,' + a + ')');
      g.addColorStop(0.3, 'rgba(255,180,90,' + a * 0.6 + ')');
      g.addColorStop(1, 'rgba(255,120,40,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(p.x, p.y, p.r * 5, 0, 6.283); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  }
  function funkenBurst(el) {
    if (!fk || ruhig) return;
    var hr = funkenCanvas.getBoundingClientRect();
    var er = el.getBoundingClientRect();
    var x = er.left + er.width / 2 - hr.left, y = er.top + er.height / 2 - hr.top;
    var n = schmal ? 16 : 24;
    for (var i = 0; i < n; i++) {
      var w = Math.random() * 6.283, v = 1.5 + Math.random() * 3.5;
      funken.push(neuerFunke(x, y, Math.cos(w) * v, Math.sin(w) * v - 1.2, true));
    }
  }

  /* ================= Handpan ================= */
  var handpan = document.getElementById('handpan');
  var welle = handpan ? handpan.querySelector('.handpan__welle') : null;
  var toene = [
    { n: 'D', f: 146.83, ding: true },
    { n: 'A', f: 220.00, w: 90, g: 23 },
    { n: 'B♭', f: 233.08, w: 135, g: 22 },
    { n: 'C', f: 261.63, w: 45, g: 21.5 },
    { n: 'D', f: 293.66, w: 180, g: 21 },
    { n: 'E', f: 329.63, w: 0, g: 20.5 },
    { n: 'F', f: 349.23, w: 225, g: 20 },
    { n: 'G', f: 392.00, w: 315, g: 19.5 },
    { n: 'A', f: 440.00, w: 270, g: 19 }
  ];
  var ctx = null, ausgang = null;
  function audioStart() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    var master = ctx.createGain(); master.gain.value = 0.55;
    var hall = ctx.createConvolver();
    var len = Math.floor(ctx.sampleRate * 2.8);
    var ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var k = 0; k < 2; k++) {
      var d = ir.getChannelData(k);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    hall.buffer = ir;
    var hallAnteil = ctx.createGain(); hallAnteil.gain.value = 0.3;
    var tief = ctx.createBiquadFilter(); tief.type = 'lowpass'; tief.frequency.value = 5200;
    tief.connect(master); tief.connect(hall); hall.connect(hallAnteil); hallAnteil.connect(master);
    master.connect(ctx.destination);
    ausgang = tief;
  }
  // iPhone gibt Web Audio erst nach touchend oder click frei, nicht nach pointerdown
  function freischalten() {
    audioStart();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    if (ctx) {
      var still = ctx.createBufferSource();
      still.buffer = ctx.createBuffer(1, 1, 22050);
      still.connect(ctx.destination); still.start(0);
    }
  }
  if (handpan) {
    handpan.addEventListener('touchend', freischalten, { passive: true });
    handpan.addEventListener('click', freischalten);
  }
  function spiele(f) {
    audioStart();
    if (!ctx) return;
    var t = ctx.currentTime;
    var dauer = 2.2 + (440 - f) / 140;
    // Grundton, Oktave, Duodezime: so sind Handpan-Felder gestimmt
    [[1, 1, 0], [2, 0.42, 3], [3, 0.16, -4], [4.1, 0.05, 0]].forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * p[0]; o.detune.value = p[2];
      var abkling = dauer / (p[0] * 0.75);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.32 * p[1], t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + abkling);
      o.connect(g); g.connect(ausgang);
      o.start(t); o.stop(t + abkling + 0.05);
    });
  }
  function neuStarten(el, klasse) { el.classList.remove(klasse); void el.offsetWidth; el.classList.add(klasse); }
  function leuchte(el) {
    neuStarten(el, 'klingt');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('klingt'); }, 420);
    if (!ruhig) {
      if (hero) neuStarten(hero, 'klingt');
      if (welle) neuStarten(welle, 'los');
      funkenBurst(el);
    }
  }
  if (handpan) {
    toene.forEach(function (ton) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'feld' + (ton.ding ? ' feld--ding' : '');
      b.setAttribute('aria-label', 'Ton ' + ton.n + (ton.ding ? ' in der Mitte' : ''));
      var x = 50, y = 50;
      if (!ton.ding) {
        var rad = ton.w * Math.PI / 180;
        x = 50 + 34 * Math.cos(rad); y = 50 + 34 * Math.sin(rad);
        b.style.width = ton.g + '%';
      }
      b.style.left = x + '%'; b.style.top = y + '%';
      b.innerHTML = '<span>' + ton.n + '</span>';
      var los = function (e) { if (e.type === 'pointerdown') e.preventDefault(); spiele(ton.f); leuchte(b); };
      b.addEventListener('pointerdown', los);
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); los(e); } });
      handpan.appendChild(b);
    });
  }

  /* ================= Mission: Wörter leuchten nacheinander auf ================= */
  var missionText = document.getElementById('missionText');
  var woerter = [];
  var warmeWoerter = /^(Hoffnung|Musik|Zusammenhalt|Gemeinsam|nachhaltig|bessere|Welt)/;
  if (missionText) {
    var teile = missionText.textContent.trim().split(/\s+/);
    missionText.textContent = '';
    teile.forEach(function (t, i) {
      var s = document.createElement('span');
      s.className = 'wort';
      s.textContent = t;
      if (warmeWoerter.test(t)) s.dataset.warm = '1';
      missionText.appendChild(s);
      if (i < teile.length - 1) missionText.appendChild(document.createTextNode(' '));
      woerter.push(s);
    });
  }
  function missionAktualisieren(h) {
    if (!woerter.length) return;
    var r = missionText.getBoundingClientRect();
    var p = ruhig ? 1 : klemme((h * 0.85 - r.top) / (r.height + h * 0.3), 0, 1);
    var an = Math.round(p * woerter.length);
    for (var i = 0; i < woerter.length; i++) {
      var ist = i < an;
      woerter[i].classList.toggle('an', ist);
      if (woerter[i].dataset.warm) woerter[i].classList.toggle('warm', ist);
    }
  }

  /* ================= Herz aus Menschen =================
     Beim Scrollen laufen viele kleine Menschen aufeinander zu, reichen sich
     die Hände und bilden drei Ringe in Herzform, wie im Logo. */
  var herz = document.getElementById('herz');
  var herzCanvas = document.getElementById('herzBild');
  var hz = herzCanvas ? leinwand(herzCanvas) : null;
  var menschen = [], ringe = [];
  var herzP = 0, herzSichtbar = false, zeit = 0, angelegtFuerSchmal = null;
  var FARBEN = ['#ffc66e', '#f29a2e', '#8cc455', '#9fb6ff', '#ffe3ad'];
  var MITTE_Y = 2.5; // optische Mitte der Herzkurve

  function herzKurve(t) {
    return [16 * Math.pow(Math.sin(t), 3), -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
  }
  // n Punkte im gleichen Abstand entlang der Kurve (nach Bogenlänge, nicht nach Winkel)
  function gleichVerteilt(n) {
    var M = 900, proben = [], laenge = [0], i;
    for (i = 0; i <= M; i++) proben.push(herzKurve(i / M * 2 * Math.PI));
    for (i = 1; i <= M; i++) {
      var dx = proben[i][0] - proben[i - 1][0], dy = proben[i][1] - proben[i - 1][1];
      laenge.push(laenge[i - 1] + Math.sqrt(dx * dx + dy * dy));
    }
    var gesamt = laenge[M], out = [], j = 0;
    for (var k = 0; k < n; k++) {
      var ziel = (k + 0.5) / n * gesamt;
      while (j < M - 1 && laenge[j + 1] < ziel) j++;
      var a = (ziel - laenge[j]) / (laenge[j + 1] - laenge[j]);
      out.push([proben[j][0] + (proben[j + 1][0] - proben[j][0]) * a, proben[j][1] + (proben[j + 1][1] - proben[j][1]) * a]);
    }
    return out;
  }
  function menschenAnlegen() {
    menschen = []; ringe = [];
    angelegtFuerSchmal = schmal;
    // [Anzahl, Größe des Rings, Größe der Figur]
    var konfig = schmal ? [[50, 1, 1], [36, 0.7, 0.86], [22, 0.43, 0.74]] : [[76, 1, 1], [54, 0.72, 0.88], [34, 0.47, 0.76]];
    konfig.forEach(function (rk, ri) {
      var ring = [];
      gleichVerteilt(rk[0]).forEach(function (pt, k) {
        var m = {
          tx: pt[0] * rk[1], ty: MITTE_Y + (pt[1] - MITTE_Y) * rk[1], g: rk[2],
          farbe: FARBEN[(k + ri * 2) % FARBEN.length],
          sx: 0.04 + Math.random() * 0.92, sy: 0.06 + Math.random() * 0.8,
          ph: Math.random() * 6.283, verz: Math.random(), ring: ri, x: 0, y: 0, fs: 0, schritt: 0, hp: 0
        };
        menschen.push(m); ring.push(m);
      });
      ringe.push(ring);
    });
  }
  if (hz) menschenAnlegen();

  function herzPfad(c, mx, my, S, skala) {
    c.beginPath();
    for (var i = 0; i <= 120; i++) {
      var p = herzKurve(i / 120 * 2 * Math.PI);
      var x = mx + p[0] * S * skala, y = my + (p[1] - MITTE_Y) * S * skala;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
  }

  function herzMalen() {
    if (!hz || !herzSichtbar) return;
    if (angelegtFuerSchmal !== schmal) menschenAnlegen();
    zeit += 0.016;
    var c = hz.c, w = hz.w, h = hz.h;
    c.clearRect(0, 0, w, h);
    var mx = w / 2, my = h * 0.42;
    var S = Math.min(w * (schmal ? 0.027 : 0.022), h * 0.021);
    var fsBasis = S * (schmal ? 2.4 : 1.75);
    var fertig = glatt(0.8, 0.95, herzP);
    var schlag = 1 + Math.pow(Math.max(0, Math.sin(zeit * 2.6)), 6) * 0.03 * fertig;

    // Leuchten im Herz, sobald alle sich die Hände geben
    if (fertig > 0) {
      var g = c.createRadialGradient(mx, my, 0, mx, my, S * 20);
      g.addColorStop(0, 'rgba(255,190,110,' + 0.5 * fertig + ')');
      g.addColorStop(0.6, 'rgba(242,120,46,' + 0.18 * fertig + ')');
      g.addColorStop(1, 'rgba(242,120,46,0)');
      c.fillStyle = g;
      herzPfad(c, mx, my, S, 0.95 * schlag);
      c.fill();
      c.fillStyle = 'rgba(255,170,80,' + 0.1 * fertig + ')';
      c.beginPath(); c.arc(mx, my, S * 24, 0, 6.283); c.fill();
    }

    // Positionen
    for (var i = 0; i < menschen.length; i++) {
      var m = menschen[i];
      var start = 0.04 + m.verz * 0.22 + m.ring * 0.04;
      var f = glatt(start, start + 0.36, herzP);
      var fx = m.sx * w + Math.sin(zeit * 0.35 + m.ph) * 22;
      var fy = m.sy * h + Math.cos(zeit * 0.3 + m.ph) * 10;
      var hx = mx + m.tx * S * schlag, hy = my + (m.ty - MITTE_Y) * S * schlag;
      m.x = fx + (hx - fx) * f;
      m.y = fy + (hy - fy) * f;
      m.fs = fsBasis * m.g;
      var gehen = Math.sin(f * Math.PI);
      m.schritt = Math.sin(zeit * 9 + m.ph) * gehen;
      m.y -= Math.abs(m.schritt) * m.fs * 0.06;
      m.hp = glatt(0.62 + m.ring * 0.04 + m.verz * 0.05, 0.8 + m.ring * 0.04, herzP);
    }

    // Figuren, nach Farbe gebündelt (wenige Zeichenaufrufe, damit es am Handy flüssig bleibt)
    c.lineCap = 'round';
    c.shadowBlur = schmal ? 0 : 10;
    for (var fi = 0; fi < FARBEN.length; fi++) {
      var farbe = FARBEN[fi];
      c.strokeStyle = c.fillStyle = c.shadowColor = farbe;
      for (var ri = 0; ri < ringe.length; ri++) {
        var ring = ringe[ri], n = ring.length;
        var fs = fsBasis * ring[0].g;
        var koerper = new Path2D(), glieder = new Path2D(), koepfe = new Path2D();
        var genutzt = false;
        for (var k = 0; k < n; k++) {
          var p = ring[k];
          if (p.farbe !== farbe) continue;
          genutzt = true;
          var x = p.x, y = p.y, sw = p.schritt;
          var schulterY = y - 0.34 * fs, huefteY = y + 0.08 * fs;
          // Kopf
          koepfe.moveTo(x + 0.19 * fs, y - 0.62 * fs);
          koepfe.arc(x, y - 0.62 * fs, 0.19 * fs, 0, 6.283);
          // Rumpf
          koerper.moveTo(x, schulterY); koerper.lineTo(x, huefteY);
          // Beine
          glieder.moveTo(x, huefteY); glieder.lineTo(x - 0.15 * fs + sw * 0.16 * fs, y + 0.5 * fs);
          glieder.moveTo(x, huefteY); glieder.lineTo(x + 0.15 * fs - sw * 0.16 * fs, y + 0.5 * fs);
          // Arme: hängen, beim Gehen schwingen, am Ende zur Hand des Nachbarn
          var li = ring[(k - 1 + n) % n], re = ring[(k + 1) % n];
          var hangLx = x - 0.24 * fs - sw * 0.1 * fs, hangRx = x + 0.24 * fs + sw * 0.1 * fs, hangY = y + 0.02 * fs;
          var zielLx = (x + li.x) / 2, zielLy = (schulterY + li.y - 0.34 * fs) / 2 + 0.06 * fs;
          var zielRx = (x + re.x) / 2, zielRy = (schulterY + re.y - 0.34 * fs) / 2 + 0.06 * fs;
          var hp = p.hp;
          glieder.moveTo(x, schulterY); glieder.lineTo(hangLx + (zielLx - hangLx) * hp, hangY + (zielLy - hangY) * hp);
          glieder.moveTo(x, schulterY); glieder.lineTo(hangRx + (zielRx - hangRx) * hp, hangY + (zielRy - hangY) * hp);
        }
        if (!genutzt) continue;
        c.lineWidth = 0.26 * fs; c.stroke(koerper);
        c.lineWidth = 0.12 * fs; c.stroke(glieder);
        c.fill(koepfe);
      }
    }
    c.shadowBlur = 0;

    // Lichtpunkte, wo sich zwei Hände treffen
    c.globalCompositeOperation = 'lighter';
    for (var r2 = 0; r2 < ringe.length; r2++) {
      var rg = ringe[r2], nn = rg.length;
      for (var q = 0; q < nn; q++) {
        var a1 = rg[q], b1 = rg[(q + 1) % nn];
        var verbunden = Math.min(a1.hp, b1.hp);
        if (verbunden < 0.85) continue;
        var al = (verbunden - 0.85) / 0.15 * (0.55 + 0.45 * Math.sin(zeit * 3 + q));
        var px = (a1.x + b1.x) / 2, py = (a1.y + b1.y) / 2 - 0.28 * a1.fs;
        var gr = c.createRadialGradient(px, py, 0, px, py, a1.fs * 0.55);
        gr.addColorStop(0, 'rgba(255,240,210,' + al + ')');
        gr.addColorStop(1, 'rgba(255,180,90,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(px, py, a1.fs * 0.55, 0, 6.283); c.fill();
      }
    }
    c.globalCompositeOperation = 'source-over';
  }
  function herzAktualisieren(h) {
    if (!herz) return;
    var r = herz.getBoundingClientRect();
    herzP = ruhig ? 1 : klemme(-r.top / Math.max(1, r.height - h), 0, 1);
    herz.classList.toggle('phase-2', herzP > 0.28 && herzP <= 0.78);
    herz.classList.toggle('phase-3', herzP > 0.78);
    if (ruhig) herzSichtbar = true;
  }

  /* ================= Eine Schleife für alles, was sich bewegt ================= */
  function schleife() {
    if (heroSichtbar) funkenMalen();
    herzMalen();
    if (!ruhig) requestAnimationFrame(schleife);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { heroSichtbar = e[0].isIntersecting; }).observe(hero);
    if (herz) new IntersectionObserver(function (e) { herzSichtbar = e[0].isIntersecting; }).observe(herz);
  } else { herzSichtbar = true; }

  /* ================= Scrollstand ================= */
  var streifen = document.querySelector('.fortschritt span');
  var kopf = document.querySelector('.kopf');
  var balken = document.getElementById('balken');
  var unterstuetzen = document.getElementById('unterstuetzen');
  var stufen = document.getElementById('stufen');
  var stufeEls = stufen ? stufen.querySelectorAll('.stufe') : [];
  var lichtEls = document.querySelectorAll('.besuch, .unterstuetzen, .schluss, .bildband');
  var geplant = false;

  function aktualisieren() {
    geplant = false;
    var y = window.scrollY, h = window.innerHeight;
    var max = document.documentElement.scrollHeight - h;
    if (streifen) streifen.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (kopf) kopf.classList.toggle('ist-unten', y > 40);
    if (hero && !ruhig) hero.style.setProperty('--sonnenstand', klemme(y / h, 0, 1).toFixed(3));

    if (!ruhig) {
      lichtEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = (h / 2 - (r.top + r.height / 2)) / (h + r.height);
        el.style.setProperty('--licht-y', klemme(p * 2, -1, 1).toFixed(3));
      });
    }
    missionAktualisieren(h);
    herzAktualisieren(h);

    if (balken && unterstuetzen) {
      var u = unterstuetzen.getBoundingClientRect();
      var hr = herz ? herz.getBoundingClientRect() : null;
      var imHerz = hr && hr.top < h * 0.5 && hr.bottom > h * 0.5;
      balken.classList.toggle('ist-sichtbar', y > h * 0.75 && !imHerz && !(u.top < h * 0.8 && u.bottom > h * 0.2));
    }
    if (stufen) {
      var s = stufen.getBoundingClientRect(), ziel = h * 0.62;
      stufen.style.setProperty('--fuellung', klemme((ziel - s.top) / s.height, 0, 1).toFixed(3));
      stufeEls.forEach(function (st) { st.classList.toggle('ist-da', st.getBoundingClientRect().top < ziel); });
    }
  }
  function anfordern() { if (!geplant) { geplant = true; requestAnimationFrame(aktualisieren); } }
  window.addEventListener('scroll', anfordern, { passive: true });
  var letzteB = window.innerWidth, letzteH = window.innerHeight;
  window.addEventListener('resize', function () {
    var b = window.innerWidth, hh = window.innerHeight;
    if (b !== letzteB || Math.abs(hh - letzteH) > 140) {
      letzteB = b; letzteH = hh;
      schmal = b < 700;
      if (fk) fk.passen();
      if (hz) hz.passen();
    }
    anfordern();
  });
  aktualisieren();
  if (ruhig) { funkenMalen(); herzMalen(); } else { requestAnimationFrame(schleife); }

  /* ================= Einblenden und Zustände ================= */
  var beobachtet = document.querySelectorAll('.einblenden, .ablauf li, .wert, .kreise, .stempel, .bildband');
  function zeige(el) { el.classList.add('ist-da'); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var verz = el.classList.contains('einblenden') ? Array.prototype.indexOf.call(el.parentNode.children, el) * 90 : 0;
        setTimeout(function () { zeige(el); }, verz);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -15% 0px', threshold: 0.15 });
    beobachtet.forEach(function (el) { io.observe(el); });
  } else { beobachtet.forEach(zeige); }
  // Sicherheitsnetz: nichts bleibt unsichtbar, falls der Beobachter nie auslöst
  setTimeout(function () {
    beobachtet.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) zeige(el); });
  }, 4000);

  /* ================= Lichtschein auf Karten: Zeiger am Desktop, Scroll am Handy ================= */
  var karten = document.querySelectorAll('.weg-karte, .ort');
  karten.forEach(function (k) {
    k.addEventListener('pointermove', function (e) {
      var r = k.getBoundingClientRect();
      k.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      k.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
  if (window.matchMedia('(hover: none)').matches && !ruhig) {
    window.addEventListener('scroll', function () {
      var h = window.innerHeight;
      karten.forEach(function (k) {
        var r = k.getBoundingClientRect();
        if (r.bottom < 0 || r.top > h) return;
        k.style.setProperty('--my', (klemme((h - r.top) / (h + r.height), 0, 1) * 100) + '%');
      });
    }, { passive: true });
  }
})();

/* ==========================================================
   Uslub Al-Umran — interactions (no dependencies)
   Signature: architectural line drawings that draft themselves.
   ========================================================== */
(function () {
  'use strict';

  var doc = document, root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var motion = root.classList.contains('motion');
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var vh = innerHeight;
  var clamp = function (v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return v < a ? a : v > b ? b : v; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var isAr = function () { return root.lang === 'ar'; };

  /* ---------- 1. LANGUAGE ---------- */
  var TITLES = {
    ar: doc.title,
    en: 'Uslub Al-Umran | أسلوب العمران — Engineering consultancy in Makkah & Jeddah'
  };
  var DESC = {
    ar: $('meta[name="description"]').getAttribute('content'),
    en: 'Uslub Al-Umran Engineering Consultancy in Makkah and Jeddah: architectural and facade design, interior design, urban planning, building permits and the Balady platform, land surveying and survey decisions, engineering supervision and engineering arbitration. Licensed by the Saudi Council of Engineers.'
  };
  var textNodes = $$('[data-en]');
  textNodes.forEach(function (el) { if (!el.hasAttribute('data-ar')) el.setAttribute('data-ar', el.innerHTML); });
  var attrNodes = [];
  $$('*').forEach(function (el) {
    for (var i = 0; i < el.attributes.length; i++) {
      var n = el.attributes[i].name;
      if (n.indexOf('data-en-') === 0 && n !== 'data-en-msg') {
        var attr = n.slice(8);
        attrNodes.push([el, attr]);
        if (!el.hasAttribute('data-ar-' + attr)) el.setAttribute('data-ar-' + attr, el.getAttribute(attr) || '');
      }
    }
  });
  var langHooks = [];
  function applyLang(lang, persist) {
    var ar = lang === 'ar';
    root.lang = ar ? 'ar' : 'en';
    root.dir = ar ? 'rtl' : 'ltr';
    textNodes.forEach(function (el) { el.innerHTML = el.getAttribute(ar ? 'data-ar' : 'data-en'); });
    attrNodes.forEach(function (p) { p[0].setAttribute(p[1], p[0].getAttribute((ar ? 'data-ar-' : 'data-en-') + p[1])); });
    doc.title = TITLES[lang];
    $('meta[name="description"]').setAttribute('content', DESC[lang]);
    if (persist) { try { localStorage.setItem('uslub-lang', lang); } catch (e) {} }
    langHooks.forEach(function (f) { f(); });
  }
  $('#langBtn').addEventListener('click', switchLang);

  /* switching language re-issues the drawing set: a blueprint sheet sweeps across the way the new
     language reads, plots itself, the page changes underneath it, then the sheet clears the same way */
  var lxBusy = false;
  function svgEl(tag, at) {
    var e = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in at) e.setAttribute(k, at[k]);
    return e;
  }
  function switchLang() {
    var to = isAr() ? 'en' : 'ar';
    if (!motion || !Element.prototype.animate) { applyLang(to, true); return; }
    if (lxBusy) return; lxBusy = true;
    var en = to === 'en', d = en ? 1 : -1;
    var W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2, small = W < 600, m = small ? 10 : 14;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; }, now = new Date();
    var box = doc.createElement('div');
    box.className = 'lx'; box.setAttribute('aria-hidden', 'true'); box.dir = 'ltr';
    box.style.setProperty('--m', m + 'px');
    box.innerHTML =
      '<i class="lx__band"></i><div class="lx__sheet"><div class="lx__in">' +
        '<p class="lx__top">Uslub Al-Umran · Engineering Consultancy</p>' +
        '<div class="lx__mid">' +
          (en ? '<p class="lx__cap">Issued in English</p><p class="lx__word" lang="en">English</p>'
              : '<p class="lx__cap" lang="ar" dir="rtl">إصدار باللغة العربية</p><p class="lx__word" lang="ar" dir="rtl">العربية</p>') +
          '<p class="lx__sub">Sheet L-01 · Scale 1:1</p>' +
        '</div>' +
        '<dl class="lx__tb"><dt>Project</dt><dd>Uslub Al-Umran</dd><dt>Drawing</dt><dd>Language set</dd>' +
          '<dt>Rev.</dt><dd>' + to.toUpperCase() + '</dd><dt>Date</dt><dd>' + pad(now.getDate()) + '.' + pad(now.getMonth() + 1) + '.' + now.getFullYear() + '</dd></dl>' +
      '</div></div>';
    doc.body.appendChild(box);
    var band = $('.lx__band', box), sheet = $('.lx__sheet', box), inner = $('.lx__in', box), word = $('.lx__word', box);

    // the drawing, in screen pixels so circles stay round; each line carries its own timing
    var svg = svgEl('svg', { 'class': 'dw lx__svg', 'data-draw': 'time', viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none' });
    inner.insertBefore(svg, inner.firstChild);
    function ln(path, len, dl, dur, cls) {
      var p = svgEl('path', { d: path, 'class': 'ln' + (cls ? ' ' + cls : '') });
      p.style.setProperty('--len', Math.ceil(len) + 2);
      p.style.setProperty('--dl', dl + 's'); p.style.setProperty('--dur', dur + 's');
      svg.appendChild(p);
    }
    function late(el, cls, dl) { el.setAttribute('class', cls); el.style.setProperty('--dl', dl + 's'); svg.appendChild(el); return el; }
    var r = Math.min(W, H) * (small ? .36 : .33), x0 = en ? m : W - m, x1 = W - x0;
    // sheet border, starting from the corner the new language reads from
    ln('M' + x0 + ',' + m + 'H' + x1 + 'V' + (H - m) + 'H' + x0 + 'Z', 2 * (W + H - 4 * m), .15, .9);
    // centre lines, from the centre outwards
    ln('M' + cx + ',' + cy + 'H' + x0, cx - m, .25, .6, 'thin');
    ln('M' + cx + ',' + cy + 'H' + x1, cx - m, .25, .6, 'thin');
    ln('M' + cx + ',' + cy + 'V' + m, cy - m, .3, .55, 'thin');
    ln('M' + cx + ',' + cy + 'V' + (H - m), cy - m, .3, .55, 'thin');
    // compass circles, swung the way the language reads
    var arc = function (R, sw) { return 'M' + (cx - d * R) + ',' + cy + 'A' + R + ' ' + R + ' 0 1 ' + sw + ' ' + (cx + d * R) + ',' + cy + 'A' + R + ' ' + R + ' 0 1 ' + sw + ' ' + (cx - d * R) + ',' + cy; };
    ln(arc(r, en ? 1 : 0), 2 * Math.PI * r, .3, .8, 'w2');
    ln(arc(r * .62, en ? 1 : 0), 2 * Math.PI * r * .62, .42, .7, 'thin faint');
    late(svgEl('circle', { cx: cx, cy: cy, r: r * 1.2 }), 'gd', .45);
    // protractor ring: a tick every 5°, a long one every 30°, turning slowly into place
    var ticks = '';
    for (var a = 0; a < 360; a += 5) {
      var t = a * Math.PI / 180, k = a % 30 ? 6 : 13, R0 = r * 1.07, c = Math.cos(t), s = Math.sin(t);
      ticks += 'M' + (cx + R0 * c).toFixed(1) + ',' + (cy + R0 * s).toFixed(1) + 'L' + (cx + (R0 + k) * c).toFixed(1) + ',' + (cy + (R0 + k) * s).toFixed(1);
    }
    var ring = late(svgEl('path', { d: ticks }), 'tx lx__ring', .35);
    ring.style.transformOrigin = cx + 'px ' + cy + 'px';
    // rays from the sheet corners to the outer ring
    [[m, m], [W - m, m], [W - m, H - m], [m, H - m]].forEach(function (p) {
      var dx = p[0] - cx, dy = p[1] - cy, L = Math.sqrt(dx * dx + dy * dy), f = r * 1.2 / L;
      ln('M' + p[0] + ',' + p[1] + 'L' + (cx + dx * f).toFixed(1) + ',' + (cy + dy * f).toFixed(1), L - r * 1.2, .5, .45, 'thin faint');
    });
    // radius dimension: leader from the centre, arrowhead on the circle, value outside it
    var th = (en ? -38 : 218) * Math.PI / 180, ux = Math.cos(th), uy = Math.sin(th);
    var tx = cx + r * ux, ty = cy + r * uy, ex = cx + (r + 34) * ux, ey = cy + (r + 34) * uy;
    ln('M' + cx + ',' + cy + 'L' + ex.toFixed(1) + ',' + ey.toFixed(1) + 'h' + 46 * d, r + 80, .62, .4, 'thin');
    late(svgEl('path', { d: 'M' + tx.toFixed(1) + ',' + ty.toFixed(1) + 'L' + (tx - 11 * ux - 3.4 * uy).toFixed(1) + ',' + (ty - 11 * uy + 3.4 * ux).toFixed(1) + 'L' + (tx - 11 * ux + 3.4 * uy).toFixed(1) + ',' + (ty - 11 * uy - 3.4 * ux).toFixed(1) + 'Z' }), 'fl lx__fill', .85);
    late(svgEl('text', { x: (ex + 46 * d).toFixed(1), y: (ey - 7).toFixed(1), 'text-anchor': en ? 'end' : 'start' }), 'tx', .8).textContent = 'R ' + Math.round(r);
    // dimension line under the language name, measured off the type itself
    var ib = inner.getBoundingClientRect(), wb = word.getBoundingClientRect();
    var wl = wb.left - ib.left, wr = wb.right - ib.left, wy = wb.bottom - ib.top, dy2 = wy + 17, da = en ? wl : wr, db = en ? wr : wl;
    ln('M' + wl + ',' + (wy + 4) + 'V' + (dy2 + 7) + 'M' + wr + ',' + (wy + 4) + 'V' + (dy2 + 7), 2 * (dy2 + 3 - wy), .7, .25, 'thin');
    ln('M' + da + ',' + dy2 + 'H' + db, wr - wl, .78, .4, 'thin');
    ln('M' + (wl - 4) + ',' + (dy2 + 4) + 'l8,-8M' + (wr - 4) + ',' + (dy2 + 4) + 'l8,-8', 23, 1, .2, 'w2');

    void svg.getBoundingClientRect();
    svg.classList.add('is-drawn');

    // the sweep: a bronze band leads, the sheet follows; its content holds still while the edge passes
    var IO = 'cubic-bezier(.65, 0, .35, 1)', OUT = 'cubic-bezier(.2, .75, .1, 1)';
    var X = function (k) { return { transform: 'translateX(' + k * 100 + '%)' }; };
    var t0 = performance.now();
    band.animate([X(-d), X(0)], { duration: 560, easing: IO, fill: 'forwards' });
    var enter = sheet.animate([X(-d), X(0)], { duration: 560, delay: 60, easing: IO, fill: 'both' });
    inner.animate([X(d), X(0)], { duration: 560, delay: 60, easing: IO, fill: 'both' });
    var hide = d > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    word.animate([{ clipPath: hide, transform: 'translateX(' + -18 * d + 'px)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }],
                 { duration: 680, delay: 380, easing: OUT, fill: 'both' });
    [['.lx__cap', 460], ['.lx__top', 520], ['.lx__tb', 620], ['.lx__sub', 820]].forEach(function (p) {
      $(p[0], box).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
                           { duration: 600, delay: p[1], easing: OUT, fill: 'both' });
    });
    ring.animate([{ transform: 'rotate(' + -14 * d + 'deg)' }, { transform: 'none' }], { duration: 1300, delay: 300, easing: OUT, fill: 'both' });

    var swapped = false;
    function swap() {
      if (swapped) return; swapped = true;
      applyLang(to, true);   // re-lays the whole page, hidden under the sheet
      setTimeout(leave, Math.max(120, 1220 - (performance.now() - t0)));
    }
    enter.finished.then(swap, swap);
    setTimeout(swap, 1000);   // failsafe if the animation is cancelled or the tab sleeps
    function leave() {
      sheet.animate([X(0), X(d)], { duration: 600, easing: IO, fill: 'forwards' });
      inner.animate([X(0), X(-d)], { duration: 600, easing: IO, fill: 'forwards' });
      band.animate([X(0), X(d)], { duration: 600, delay: 70, easing: IO, fill: 'both' });
      setTimeout(function () { box.remove(); lxBusy = false; }, 720);
    }
  }

  /* ---------- 2. WORD SPLIT (by word only — Arabic letters stay joined) ---------- */
  function wrapWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = doc.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(p)); return; }
            var w = doc.createElement('span'), s = doc.createElement('span');
            w.className = 'w'; s.textContent = p; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') { walk(n); }
      });
    })(el);
  }
  var splits = $$('.split');
  function splitAll() { splits.forEach(wrapWords); }
  splitAll();
  langHooks.push(splitAll);

  /* ---------- 3. LINE-DRAWING ENGINE ---------- */
  var GEOM = 'path,line,rect,circle,polyline,polygon,ellipse';
  function prep(svg) {
    if (svg._lines) return svg;
    var list = [];
    $$(GEOM, svg).forEach(function (el) {
      if (el.closest('.gd,.fl,.tx,defs,clipPath')) return;
      var L = 0;
      try { L = el.getTotalLength(); } catch (e) { L = 0; }
      if (!L || !isFinite(L)) return;
      L = Math.ceil(L) + 2;
      el.classList.add('ln'); el.style.setProperty('--len', L);
      list.push({ el: el, len: L });
    });
    $$('.tx-draw', svg).forEach(function (el) {
      el.classList.add('ln'); el.style.setProperty('--len', 2400);
      list.push({ el: el, len: 2400 });
    });
    svg._lines = list; svg._gd = $$('.gd', svg); svg._fl = $$('.fl', svg); svg._tx = $$('.tx', svg);
    return svg;
  }
  function timeDraw(svg, delay) {
    prep(svg);
    var list = svg._lines, n = list.length || 1, total = parseFloat(svg.getAttribute('data-total')) || 1.6;
    list.forEach(function (o, i) {
      var dur = clamp(Math.sqrt(o.len) / 16, .45, 1.5);
      o.el.style.setProperty('--dl', (delay + (i / n) * total).toFixed(3) + 's');
      o.el.style.setProperty('--dur', dur.toFixed(2) + 's');
    });
    svg._gd.forEach(function (g) { g.style.setProperty('--dl', delay + 's'); });
    svg._fl.forEach(function (g) { g.style.setProperty('--dl', (delay + total * .8).toFixed(2) + 's'); });
    svg._tx.forEach(function (g) { g.style.setProperty('--dl', (delay + total * .7).toFixed(2) + 's'); });
  }
  function play(svg, delay) {
    if (!motion) return;
    timeDraw(svg, delay || 0);
    svg.classList.remove('is-drawn');
    void svg.getBoundingClientRect();
    svg.classList.add('is-drawn');
  }
  // scroll-scrubbed drawings
  var scrubbers = [];
  function scrub(svg) {
    var r = svg.getBoundingClientRect();
    var p = clamp((vh * .95 - r.top) / (r.height * .8 + vh * .3));
    if (svg._p != null && Math.abs(svg._p - p) < .002) return;
    svg._p = p;
    var list = svg._lines, n = list.length || 1, w = .3;
    for (var i = 0; i < list.length; i++) {
      var s = (i / n) * (1 - w), t = clamp((p - s) / w);
      list[i].el.style.strokeDashoffset = (list[i].len * (1 - ease(t))).toFixed(1);
    }
    svg._gd.forEach(function (g) { g.style.opacity = clamp(p * 4).toFixed(3); });
    svg._fl.forEach(function (g) { g.style.opacity = clamp((p - .72) / .22).toFixed(3); });
    svg._tx.forEach(function (g) { g.style.opacity = clamp((p - .62) / .25).toFixed(3); });
  }
  if (motion) {
    $$('svg[data-draw]').forEach(function (svg) {
      prep(svg);   // measure now, so every line starts undrawn
      if (svg.getAttribute('data-draw') === 'scroll') scrubbers.push(svg);
    });
  }

  /* ---------- 4. REVEAL ON SCROLL ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target;
      t.classList.add('in');
      io.unobserve(t);
      if (t.classList.contains('tblock')) scrambleAll();
      if (t.classList.contains('sec__no')) decode($('.caps', t));
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .01 });
  var hero = $('.hero');
  function observeAll() {
    $$('.rv, .split, .dimline').forEach(function (el) { if (!hero.contains(el)) io.observe(el); });
  }

  /* ---------- 5. FILM, VEIL + HERO ENTRANCE ---------- */
  // the film plays once, muted, from the moment the veil lifts, and rests on its last frame (the logo card)
  var filmV = $('#filmV'), filmPlay = $('#filmPlay'), filmSound = $('#filmSound');
  var filmAuto = motion && !(navigator.connection && navigator.connection.saveData);
  var filmHeld = false;   // paused by the visitor: scrolling back must not restart it
  function filmGo() { var p = filmV.play(); if (p) p.catch(function () {}); }   // refused (e.g. iPhone Low Power Mode): the button still says Play
  function filmPaint() {
    var s = filmV.ended ? 'replay' : filmV.paused ? 'play' : 'pause', ar = isAr();
    filmPlay.setAttribute('data-s', s);
    $('span', filmPlay).textContent = { play: ar ? 'تشغيل' : 'Play', pause: ar ? 'إيقاف' : 'Pause', replay: ar ? 'إعادة' : 'Replay' }[s];
    filmSound.setAttribute('aria-pressed', filmV.muted ? 'false' : 'true');
    $('span', filmSound).textContent = ar ? 'الصوت' : 'Sound';
  }
  if (!filmAuto) filmV.preload = 'none';
  filmV.src = filmV.getAttribute(matchMedia('(max-width: 700px)').matches ? 'data-src-phone' : 'data-src');
  ['play', 'pause', 'ended', 'volumechange'].forEach(function (e) { filmV.addEventListener(e, filmPaint); });
  filmPlay.addEventListener('click', function () {
    filmHeld = !filmV.paused;
    if (filmHeld) filmV.pause(); else filmGo();
  });
  filmSound.addEventListener('click', function () {
    filmV.muted = !filmV.muted;
    if (!filmV.muted && filmV.paused) { filmHeld = false; filmGo(); }
  });
  langHooks.push(filmPaint);
  filmPaint();
  function startFilm() {
    if (filmAuto && filmV.getBoundingClientRect().bottom > 0) filmGo();   // at once: observers only report when a frame is drawn
    new IntersectionObserver(function (es) {
      if (!es[es.length - 1].isIntersecting) filmV.pause();
      else if (filmAuto && !filmHeld && !filmV.ended) filmGo();
    }, { threshold: .15 }).observe(filmV);
  }

  var veil = $('#veil'), heroSvg = $('#heroSvg');
  function startHero() {
    $$('.rv, .split', hero).forEach(function (el) { el.classList.add('in'); });
    play(heroSvg, .15);
    setTimeout(sweepWhenSeen, motion ? 3300 : 0);   // then the blueprint sweeps across (section 16)
  }
  function startPage() {
    startFilm();
    observeAll();
    var seen = new IntersectionObserver(function (es) {   // the hero sits under the film: draw it once it is in view
      if (!es[es.length - 1].isIntersecting) return;
      seen.disconnect(); startHero();
    }, { rootMargin: '0px 0px -12% 0px' });
    seen.observe($('.hero__copy'));
  }
  // the mark assembles on every load, refreshes included (Ahmed, 9 Dec)
  if (!veil || !motion) {
    if (veil) veil.remove();
    startPage();
  } else {
    requestAnimationFrame(function () { veil.classList.add('on'); });
    var lifted = false;
    var lift = function () {
      if (lifted) return; lifted = true;
      veil.classList.add('gone');
      setTimeout(startPage, 320);
      setTimeout(function () { veil.remove(); }, 1250);
    };
    var minShow = new Promise(function (r) { setTimeout(r, 2050); });
    var loaded = new Promise(function (r) { if (doc.readyState === 'complete') r(); else addEventListener('load', r); });
    Promise.all([minShow, loaded]).then(lift);
    setTimeout(lift, 4200); // failsafe on slow networks
  }

  /* ---------- 6. NAV, MENU, RAIL ---------- */
  var nav = $('#nav'), burger = $('#burger'), menu = $('#menu'), main = $('#main');
  var lastY = scrollY, menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    root.classList.toggle('lock', open);
    $$('a', menu).forEach(function (a) { a.tabIndex = open ? 0 : -1; });
    if (main) { if (open) main.setAttribute('inert', ''); else main.removeAttribute('inert'); }
    if (open) { nav.classList.remove('is-hidden'); setTimeout(function () { var f = $('a', menu); if (f) f.focus(); }, 350); }
  }
  burger.addEventListener('click', function () { setMenu(!menuOpen); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });
  addEventListener('resize', function () { if (menuOpen && innerWidth > 1180) setMenu(false); });

  var sections = $$('main section[id]');
  var navAnchors = $$('.nav__links a');
  var railFill = $('#railFill'), dock = $('#dock');
  function navOnScroll(y) {
    nav.classList.toggle('is-solid', y > 30);
    if (!menuOpen) nav.classList.toggle('is-hidden', y > lastY + 2 && y > vh * .9);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    lastY = y;
    var cur = '';
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < vh * .42) cur = s.id; });
    navAnchors.forEach(function (a) { a.classList.toggle('is-cur', a.getAttribute('href') === '#' + cur); });
    var max = doc.documentElement.scrollHeight - vh;
    railFill.style.setProperty('--p', max > 0 ? clamp(y / max).toFixed(4) : 0);
    if (dock) dock.classList.toggle('is-on', y > vh * .55);
  }

  /* ---------- 7. DRAFTING CROSSHAIR (whole site) + HERO depth ---------- */
  var cross = $('#cross'), hx = $('.hx'), hy = $('.hy'), hc = $('.hc');
  var heroDraw = $('.hero__draw'), heroGrid = $('.hero__grid');
  if (finePointer && cross) {
    var cx = -1, cy = 0, cPending = false;
    var pad = function (n, k) { return ('00000' + Math.max(0, Math.round(n))).slice(-k); };
    var crossDraw = function () {
      cPending = false;
      hx.style.transform = 'translateY(' + cy + 'px)';
      hy.style.transform = 'translateX(' + cx + 'px)';
      var lx = cx > innerWidth - 170 ? cx - 156 : cx + 14, ly = cy > innerHeight - 50 ? cy - 38 : cy + 14;
      hc.style.transform = 'translate(' + lx + 'px,' + ly + 'px)';
      hc.textContent = 'X ' + pad(cx, 4) + '  ·  Y ' + pad(cy + (cross.parentNode === doc.body ? scrollY : 0), 5);   // Y is measured down the whole page, like one long sheet
    };
    var crossAsk = function () { if (!cPending) { cPending = true; requestAnimationFrame(crossDraw); } };
    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var el = e.target.closest ? e.target : root, host = el.closest('dialog[open]') || doc.body;
      if (cross.parentNode !== host) host.appendChild(cross);   // an open dialog covers the page, so the crosshair moves into it
      cx = e.clientX; cy = e.clientY;
      cross.classList.toggle('is-on', !el.closest('input:not([type="range"]), textarea, select'));   // never over a field being filled in
      cross.classList.toggle('is-bare', !!el.closest('.bk__stage'));
      crossAsk();
    }, { passive: true });
    addEventListener('scroll', function () { if (cx >= 0) crossAsk(); }, { passive: true });
    root.addEventListener('pointerleave', function () { cross.classList.remove('is-on'); });
  }
  function heroDepth() {
    if (!motion) return;
    var y = Math.max(0, -hero.getBoundingClientRect().top);
    if (y > vh * 1.2) return;
    heroDraw.style.transform = 'translate3d(0,' + (y * -.06).toFixed(1) + 'px,0)';
    heroGrid.style.transform = 'translate3d(0,' + (y * .18).toFixed(1) + 'px,0)';
  }

  /* ---------- 8. CREDENTIAL NUMBERS: settle digit by digit, click to copy ---------- */
  var scrambled = false;
  function scrambleAll() {
    if (scrambled || !motion) return; scrambled = true;
    $$('.num__v').forEach(function (el, k) {
      var real = el.textContent, t0 = performance.now() + k * 140, n = real.length;
      (function step(now) {
        var t = now - t0, out = '', done = true;
        for (var i = 0; i < n; i++) {
          var lock = 180 + i * 55;
          if (t >= lock) out += real[i];
          else { done = false; out += t < 0 ? '0' : String(Math.floor(Math.random() * 10)); }
        }
        el.textContent = out;
        if (!done) requestAnimationFrame(step); else el.textContent = real;
      })(performance.now());
    });
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); }
      ta.remove();
    });
  }
  $$('.num').forEach(function (b) {
    var tip = $('.num__tip', b), timer;
    b.addEventListener('click', function () {
      copyText(b.getAttribute('data-copy')).then(function () {
        tip.textContent = isAr() ? 'تم النسخ ✓' : 'Copied ✓';
        b.classList.add('is-copied');
        clearTimeout(timer);
        timer = setTimeout(function () { b.classList.remove('is-copied'); tip.textContent = isAr() ? 'نسخ' : 'Copy'; }, 1800);
      }, function () {});
    });
  });

  /* ---------- 9. SERVICES: drawing index + sheet dialog ---------- */
  var rows = $$('.svc__row'), arts = $$('[data-svc-art]'), order = rows.map(function (r) { return r.getAttribute('data-svc'); });
  var capCode = $('#svcCapCode'), capName = $('#svcCapName'), capNo = $('#svcCapNo');
  var activeSvc = null;
  function showArt(key) {
    if (key === activeSvc) return;
    activeSvc = key;
    var idx = order.indexOf(key), row = rows[idx];
    rows.forEach(function (r) { r.classList.toggle('is-on', r === row); });
    arts.forEach(function (a) {
      var on = a.getAttribute('data-svc-art') === key;
      a.classList.toggle('is-on', on);
      if (on) play(a, .05);
    });
    capCode.textContent = $('.svc__code', row).textContent;
    capName.textContent = $('.svc__name', row).textContent;
    capNo.textContent = ('0' + (idx + 1)).slice(-2);
  }
  rows.forEach(function (r) {
    var k = r.getAttribute('data-svc');
    r.addEventListener('mouseenter', function () { showArt(k); });
    r.addEventListener('focus', function () { showArt(k); });
    r.addEventListener('click', function () { openSheet(k, r); });
  });
  langHooks.push(function () { var k = activeSvc; activeSvc = null; if (k) { showArt(k); } });
  // draw the first sheet when the index comes into view
  var stage = $('.svc__stage');
  if (stage) {
    new IntersectionObserver(function (en, obs) {
      if (en[0].isIntersecting) { showArt(activeSvc || order[0]); obs.disconnect(); }
    }, { threshold: .3 }).observe(stage);
  }

  var sheet = $('#sheet'), sheetArt = $('#sheetArt'), sheetContent = $('#sheetContent');
  var svPos = $('#svPos'), sheetCode = $('#sheetCode');
  var current = null, opener = null;
  var supportsDialog = typeof sheet.showModal === 'function';
  function renderSheet(key) {
    current = key;
    var idx = order.indexOf(key);
    $$('.sv', sheet).forEach(function (a) {
      var on = a.getAttribute('data-sv') === key;
      a.hidden = !on;
      a.classList.toggle('is-in', on);
      if (on) sheet.setAttribute('aria-labelledby', $('.sv__title', a).id);
    });
    var src = $('[data-svc-art="' + key + '"]');
    sheetArt.innerHTML = '';
    if (src) {
      var clone = src.cloneNode(true);
      clone.removeAttribute('data-svc-art');
      clone.classList.remove('is-on', 'is-drawn');
      // keep clip-path ids unique inside the clone
      $$('clipPath', clone).forEach(function (cp) {
        var old = cp.id, neu = old + '-s';
        cp.id = neu;
        $$('[clip-path="url(#' + old + ')"]', clone).forEach(function (g) { g.setAttribute('clip-path', 'url(#' + neu + ')'); });
      });
      $$('.ln', clone).forEach(function (el) { el.classList.remove('ln'); el.removeAttribute('style'); });
      $$('.gd,.fl,.tx', clone).forEach(function (el) { el.removeAttribute('style'); });
      sheetArt.appendChild(clone);
      if (motion) { prep(clone); play(clone, .15); }
    }
    svPos.textContent = ('0' + (idx + 1)).slice(-2) + ' / ' + ('0' + order.length).slice(-2);
    sheetCode.textContent = $('.sv__code', $('.sv[data-sv="' + key + '"]')).textContent;
    sheetContent.scrollTop = 0;
    try { history.replaceState(null, '', '#svc-' + key); } catch (e) {}
  }
  function openSheet(key, from) {
    opener = from || null;
    renderSheet(key);
    if (supportsDialog) { if (!sheet.open) sheet.showModal(); } else { sheet.setAttribute('open', ''); }
    root.classList.add('lock');
    setTimeout(function () { sheetContent.focus({ preventScroll: true }); }, 60);
  }
  function closeSheet() {
    if (supportsDialog) { if (sheet.open) sheet.close(); } else { sheet.removeAttribute('open'); onClosed(); }
  }
  function onClosed() {
    root.classList.remove('lock');
    try { history.replaceState(null, '', '#services'); } catch (e) {}
    if (opener) opener.focus({ preventScroll: true });
  }
  sheet.addEventListener('close', onClosed);
  $('#sheetClose').addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });
  function step(d) { var i = order.indexOf(current); renderSheet(order[(i + d + order.length) % order.length]); }
  $('#svPrev').addEventListener('click', function () { step(-1); });
  $('#svNext').addEventListener('click', function () { step(1); });
  sheet.addEventListener('keydown', function (e) {
    if (e.target.closest('input,textarea,select')) return;
    if (e.key === 'ArrowLeft') step(isAr() ? 1 : -1);
    if (e.key === 'ArrowRight') step(isAr() ? -1 : 1);
  });
  langHooks.push(function () { if (current && (sheet.open || sheet.hasAttribute('open'))) { var k = current; renderSheet(k); } });

  // "Request this service" → preselect it in the form
  var svcSelect = $('#f-svc');
  $$('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      svcSelect.value = a.getAttribute('data-pick');
      svcSelect.dispatchEvent(new Event('change', { bubbles: true }));
      opener = null;
      closeSheet();
      var target = $('#contact');
      setTimeout(function () {
        target.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
        setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, motion ? 700 : 0);
      }, 80);
    });
  });
  // deep links: #svc-arch …
  function svcFromHash() {
    var m = location.hash.match(/^#svc-([a-z]+)$/);
    return m && order.indexOf(m[1]) > -1 ? m[1] : null;
  }
  function openFromHash(delay) {
    var key = svcFromHash();
    if (!key) return;
    setTimeout(function () { $('#services').scrollIntoView(); openSheet(key, rows[order.indexOf(key)]); }, delay);
  }
  openFromHash(motion && veil && doc.body.contains(veil) ? 2300 : 120);
  window.addEventListener('hashchange', function () { openFromHash(0); });   // replaceState never fires this, so no loop

  /* ---------- 9b. PROJECTS: the album + its viewer ---------- */
  var album = $('#pjs');
  if (album) {
    var pjs = $$('.pj', album), shown = pjs.slice(), pjAt = $('#pjAt'), pjBar = $('#pjBar'), pjOf = $('#pjOf');
    var two = function (n) { return ('0' + n).slice(-2); };
    // Chrome never starts a lazy image that is fully clipped, and these stay clipped until revealed: so start them here, a screen early
    var pjNear = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { pjNear.unobserve(e.target); $('.pj__ph', e.target).loading = 'eager'; } });
    }, { rootMargin: '900px 500px' });
    // a card is revealed once its picture is ready, so the scan line never uncovers an empty frame; after 3 s it is revealed anyway
    var pjIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var li = e.target, ph = $('.pj__ph', li), on = function () { li.classList.add('in'); };
        pjIo.unobserve(li); ph.loading = 'eager';
        if (ph.complete) on();
        else { ph.addEventListener('load', on, { once: true }); ph.addEventListener('error', on, { once: true }); setTimeout(on, 3000); }
      });
    }, { threshold: .2 });
    var layAlbum = function () {   // the first card leads, the next four stand beside it; the wall's shape follows data-n (style.css)
      var n = shown.length;
      album.setAttribute('data-n', n);
      pjs.forEach(function (li) {
        var i = shown.indexOf(li), ph = $('.pj__ph', li), ln = $('.pj__ln', li);
        li.hidden = i < 0; if (i < 0) return;
        li.classList.toggle('is-lead', !i); li.classList.toggle('is-side', i > 0 && i < 5);
        li.style.setProperty('--d', innerWidth > 760 ? (i < 5 ? i : (i - 5) % 6) * .1 + 's' : '0s');
        if (ph.srcset) ln.sizes = ph.sizes = '(max-width: 760px) 96vw, ' + (i ? '34vw' : '52vw');
      });
      pjOf.textContent = two(n);
    };
    var albumPos = function () {   // phones: which sheet is in front
      var mid = album.getBoundingClientRect(), c = mid.left + mid.width / 2, best = 0, d = 1e9;
      shown.forEach(function (li, i) { var r = li.getBoundingClientRect(), k = Math.abs(r.left + r.width / 2 - c); if (k < d) { d = k; best = i; } });
      pjAt.textContent = two(best + 1);
      pjBar.style.setProperty('--p', ((best + 1) / shown.length).toFixed(3));
    };
    album.addEventListener('scroll', albumPos, { passive: true });
    var fBtns = $$('.pjf');
    fBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f');
        fBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        shown = pjs.filter(function (li) { return f === 'all' || li.getAttribute('data-cat') === f; });
        album.classList.add('is-swap');
        clearTimeout(album._t);
        album._t = setTimeout(function () {
          pjs.forEach(function (li) { li.classList.remove('in'); pjIo.unobserve(li); });
          layAlbum(); album.scrollLeft = 0; albumPos();
          album.classList.remove('is-swap');
          shown.forEach(function (li) { pjIo.observe(li); });
        }, motion ? 280 : 0);
      });
    });
    layAlbum(); albumPos();
    pjs.forEach(function (li) { pjNear.observe(li); pjIo.observe(li); });

    // viewer
    var pv = $('#pv'), pvPic = $('#pvPic'), pvPh = $('#pvPh'), pvLn = $('#pvLn'), pvThumbs = $('#pvThumbs'), pvInfo = $('#pvInfo'), pvStage = $('#pvStage');
    var pvCur = null, pvN = 0, pvW = 0, pvH = 0, pvCloseTo = null;
    var pvSrc = function (k) { return 'assets/projects/' + k + '.webp'; };
    var pvPics = function () { return pvCur.getAttribute('data-pics').split(' '); };
    var pvFit = function () {   // the frame takes the picture's own shape; small pictures are never blown up
      if (!pvW || !pv.open) return; var w = pvW, h = pvH;
      var cs = getComputedStyle(pvStage), W = pvStage.clientWidth - parseFloat(cs.paddingLeft) * 2;
      var H = innerWidth > 960 ? pvStage.clientHeight - parseFloat(cs.paddingTop) * 2 : innerHeight * .5;
      var k = Math.min(W / w, H / h, 1.4);
      pvPic.style.width = Math.round(w * k) + 'px'; pvPic.style.height = Math.round(h * k) + 'px';
    };
    var pvShow = function (i) {
      var pics = pvPics(), key = pics[i], from = pvCur; pvN = i;
      pvPic.classList.remove('go'); pvPic.classList.toggle('is-plain', i > 0);
      if (!i) { var c = $('.pj__ph', pvCur); pvW = +c.getAttribute('width'); pvH = +c.getAttribute('height'); pvFit(); pvLn.src = pvSrc(key + (innerWidth > 960 ? '-ll' : '-l')); }   // the first picture's shape is known: no jump while it loads
      pvPh.src = pvSrc(key); pvPh.alt = $('.pj__name', pvCur).textContent;
      var ready = function () { if (from !== pvCur || i !== pvN) return; if (pvPh.naturalWidth) { pvW = pvPh.naturalWidth; pvH = pvPh.naturalHeight; } pvFit(); void pvPic.offsetWidth; pvPic.classList.add('go'); };
      if (pvPh.decode) pvPh.decode().then(ready, ready); else pvPh.onload = ready;
      $$('button', pvThumbs).forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    };
    var pvText = function () {
      $('#pvName').textContent = $('.pj__name', pvCur).textContent;
      $('#pvText').innerHTML = $('.pj__more', pvCur).innerHTML;
      $('#pvCode').textContent = $('.pj__code', pvCur).textContent;
      $('#pvPos').textContent = two(shown.indexOf(pvCur) + 1) + ' / ' + two(shown.length);
    };
    var pvOpen = function (li) {
      pvCur = li; pvText();
      var pics = pvPics(); pvThumbs.innerHTML = '';
      if (pics.length > 1) pics.forEach(function (k, i) {
        var b = doc.createElement('button'), im = doc.createElement('img');
        b.type = 'button'; b.setAttribute('aria-label', (isAr() ? 'صورة ' : 'Picture ') + (i + 1)); im.src = pvSrc(k); im.alt = '';
        b.appendChild(im); b.addEventListener('click', function () { pvShow(i); }); pvThumbs.appendChild(b);
      });
      if (!pv.open) pv.showModal();
      root.classList.add('lock'); $('#pvBody').scrollTop = 0; pvInfo.scrollTop = 0;
      pvShow(0);
    };
    var pvStep = function (d) { var i = shown.indexOf(pvCur); pvOpen(shown[(i + d + shown.length) % shown.length]); };
    var pvTurn = function (d) { var i = pvN + d; if (i >= 0 && i < pvPics().length) pvShow(i); else pvStep(d); };   // swipes: through the pictures, then on to the next project
    pjs.forEach(function (li) { $('.pj__b', li).addEventListener('click', function () { pvCloseTo = null; pvOpen(li); }); });
    $('#pvPrev').addEventListener('click', function () { pvStep(-1); });
    $('#pvNext').addEventListener('click', function () { pvStep(1); });
    $('#pvClose').addEventListener('click', function () { pv.close(); });
    pv.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') pvStep(isAr() ? 1 : -1);
      if (e.key === 'ArrowRight') pvStep(isAr() ? -1 : 1);
    });
    pv.addEventListener('close', function () {
      root.classList.remove('lock');
      if (pvCloseTo) { pvCloseTo(); return; }
      var b = $('.pj__b', pvCur); b.focus({ preventScroll: true });
      pvCur.scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'auto' });
    });
    var sx = null, sy = 0;
    pvStage.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    pvStage.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) pvTurn((dx < 0 ? 1 : -1) * (isAr() ? -1 : 1));
    });
    pvStage.addEventListener('pointercancel', function () { sx = null; });
    pvStage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    $('#pvAsk').addEventListener('click', function (e) {
      e.preventDefault();
      var msg = $('#f-msg'), line = (isAr() ? 'أرغب في مشروع مشابه لـ: ' : 'I’d like a project similar to: ') + $('.pj__name', pvCur).textContent;
      if (msg.value.indexOf(line) < 0) msg.value = line + (msg.value.trim() ? '\n' + msg.value.trim() : '');
      msg.dispatchEvent(new Event('input', { bubbles: true }));
      pvCloseTo = function () {
        $('#contact').scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
        setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, motion ? 900 : 0);
      };
      pv.close();
    });
    addEventListener('resize', function () { layAlbum(); albumPos(); pvFit(); });
    langHooks.push(function () { album.scrollLeft = 0; albumPos(); if (pv.open) pvText(); });
  }

  /* ---------- 9c. BOOK: the company profile, page by page. Arabic book: next page = the left one, turned to the right ---------- */
  var bk = $('#bk');
  if (bk) {
    var BN = 77, bkSlot = bk.parentNode, bkd = $('#bkd'), bkStage = $('#bkStage'), bkBook = $('#bkBook'), bkRange = $('#bkRange'), bkAt = $('#bkAt');
    var bkW = 0, bkH = 0, bkOne = null, bkPos = 0, bkTurn = null, bkRaf = 0, bkAsk = 0, bkImgs = {}, bkLive = false;
    // two still pages, the page edges at either side, and a canvas for the leaf being turned
    bkBook.innerHTML = '<div class="bk__e bk__e--l"></div><div class="bk__e bk__e--r"></div><div class="bk__p bk__p--r"><i></i></div><div class="bk__p bk__p--l"><i></i></div><canvas class="bk__leaf" aria-hidden="true"></canvas>';
    var bkL = $('.bk__p--l', bkBook), bkR = $('.bk__p--r', bkBook), bkC = $('.bk__leaf', bkBook), bkX = bkC.getContext('2d');
    var bkFront = doc.createElement('canvas'), bkBack = doc.createElement('canvas'), bkQ = 1;   // the leaf's two sides, at screen size
    var bkMax = function () { return bkOne ? BN - 1 : BN >> 1; };
    var bkFaces = function (k) { return bkOne ? { r: 0, l: k + 1 } : { r: 2 * k, l: 2 * k + 1 }; };   // 0 = no page (the closed cover has nothing on its right)
    var bkPosOf = function (n) { return bkOne ? n - 1 : n >> 1; };
    var bkUrl = function (n) { return 'assets/book/' + ('0' + n).slice(-2) + (bkd.open || bkW * devicePixelRatio > 1150 ? '' : '-s') + '.webp'; };
    var bkLoad = function (n) {
      if (!n || n > BN) return Promise.resolve();
      var u = bkUrl(n);
      if (!bkImgs[u]) { var im = new Image(); im.src = u; bkImgs[u] = { im: im, p: im.decode().then(function () { bkImgs[u].ok = true; }, function () { delete bkImgs[u]; }) }; }
      return bkImgs[u].p;
    };
    var bkReady = function (a) { return Promise.race([Promise.all(a.map(bkLoad)), new Promise(function (ok) { setTimeout(ok, 2500); })]); };
    var bkPaint = function (el, n) { el.style.backgroundImage = n ? 'url(' + bkUrl(n) + ')' : 'none'; };
    var bkPage = function (el, n) { bkPaint(el, n); el.classList.toggle('is-none', !n); };
    var bkShift = function (k) { bkBook.style.setProperty('--shift', bkOne ? '0px' : (bkW / 2 * (1 - clamp(k))).toFixed(1) + 'px'); };   // closed, the cover sits in the middle
    var bkRest = function () {
      var f = bkFaces(bkPos), n = f.r || f.l;
      bk.classList.remove('is-turn');
      bkL.firstChild.style.opacity = bkR.firstChild.style.opacity = 0;
      bkShift(bkPos);
      $('.bk__e--l', bkBook).style.setProperty('--t', (1 + 7 * (BN - f.l) / BN).toFixed(1) + 'px');
      $('.bk__e--r', bkBook).style.setProperty('--t', (bkPos ? 1 + 7 * n / BN : 0).toFixed(1) + 'px');
      bkAt.textContent = (f.r ? f.r + '–' + f.l : f.l) + ' / ' + BN;
      bkRange.value = f.l; bkRange.setAttribute('aria-valuetext', (isAr() ? 'صفحة ' : 'Page ') + f.l);
      $('#bkPrev').disabled = !bkPos; $('#bkNext').disabled = bkPos === bkMax();
      var tab = null; $$('.bk__tabs button').forEach(function (b) { b.removeAttribute('aria-current'); if (+b.getAttribute('data-p') <= f.l) tab = b; });
      if (tab) tab.setAttribute('aria-current', 'true');
      if (!bkLive) return;
      bkPage(bkL, f.l); bkPage(bkR, f.r);
      bkReady([f.l, f.r]).then(function () { [bkPos + 1, bkPos - 1].forEach(function (k) { if (k >= 0 && k <= bkMax()) { var g = bkFaces(k); bkLoad(g.l); bkLoad(g.r); } }); });
    };
    var bkSide = function (cv, n) {
      var x = cv.getContext('2d'), g = n && bkImgs[bkUrl(n)]; cv.width = bkW * bkQ; cv.height = bkH * bkQ;
      x.fillStyle = '#F6F4EF'; x.fillRect(0, 0, cv.width, cv.height);
      if (g && g.ok) x.drawImage(g.im, 0, 0, cv.width, cv.height);
    };
    // the leaf seen from above is a curve that starts at the spine: walk along it, project each piece, draw that slice of the page
    var bkDraw = function (p) {   // p: 0 = leaf lying on the left, 1 = turned over to the right
      var t = bkTurn, w = bkFront.width, h = bkFront.height, n = Math.min(160, Math.ceil(w / 5)), bend = 78 * Math.sin(2 * Math.PI * p), a0 = clamp(180 * p - bend * .45, 0, 180);
      var ox = Math.round(w * 1.06), oy = bkC.height / 2, eye = bkOne ? -w / 2 : 0, d = w * 4.4, x = 0, z = 0, ds = w / n, at = ox, k0 = 1; t.p = p;
      bkX.clearRect(0, 0, bkC.width, bkC.height);
      for (var i = 0; i < n; i++) {
        var a = clamp(a0 + bend * (i + .5) / n, 0, 180) * Math.PI / 180; x -= Math.cos(a) * ds; z += Math.sin(a) * ds;
        var k = d / (d - z), to = Math.round(ox + eye + (x - eye) * k), hh = h * (k + k0) / 2, y = oy - hh / 2; k0 = k;
        if (to === at) continue;
        var front = to < at, X = Math.min(to, at), W = Math.abs(to - at);
        if (front) bkX.drawImage(bkFront, w - (i + 1) * ds, 0, ds, h, X, y, W, hh); else bkX.drawImage(bkBack, i * ds, 0, ds, h, X, y, W, hh);
        bkX.fillStyle = 'rgba(23,18,11,' + (Math.sin(a) * (front ? .4 : .28) + .3 * Math.max(0, 1 - i / n * 14)).toFixed(3) + ')'; bkX.fillRect(X, y, W, hh);
        at = to;
      }
      bkL.firstChild.style.opacity = ((1 - p) * .75).toFixed(3);
      bkR.firstChild.style.opacity = (p * .75).toFixed(3);
      if (!t.lo) bkShift(p);
    };
    var bkBegin = function (to) {
      var lo = Math.min(bkPos, to), hi = Math.max(bkPos, to), A = bkFaces(lo), B = bkFaces(hi);
      bkTurn = { lo: lo, hi: hi, p: 0, goal: to > bkPos ? 1 : 0 };
      bkPage(bkL, B.l); bkPage(bkR, A.r);
      bkSide(bkFront, A.l); bkSide(bkBack, B.r);
      bkDraw(to > bkPos ? 0 : 1); bk.classList.add('is-turn');
    };
    var bkEnd = function (p) { cancelAnimationFrame(bkRaf); bkPos = p ? bkTurn.hi : bkTurn.lo; bkTurn = null; bkRest(); };
    var bkRun = function (to, ms, soft, then) {
      var a = bkTurn.p, t0 = 0; cancelAnimationFrame(bkRaf); bkTurn.goal = to >= .5 ? 1 : 0;
      var f = function (now) {
        t0 = t0 || now; var u = clamp((now - t0) / ms); bkDraw(a + (to - a) * (soft ? 1 - Math.pow(1 - u, 3) : ease(u)));
        if (u < 1) bkRaf = requestAnimationFrame(f); else if (then) then(); else bkEnd(to);
      };
      bkRaf = requestAnimationFrame(f);
    };
    var bkGo = function (to) {
      if (bkTurn) bkEnd(bkTurn.goal);
      to = clamp(to, 0, bkMax()); if (to === bkPos) return;
      var ask = ++bkAsk, g = bkFaces(to), h = bkFaces(bkPos); bkLive = true;
      bkReady([g.l, g.r, h.l, h.r]).then(function () {
        if (ask !== bkAsk || bkTurn) return;
        if (!motion) { bkPos = to; bkRest(); return; }
        bkBegin(to); bkRun(bkTurn.goal, bkOne ? 800 : 1000);
      });
    };
    var bkNext = function () { bkGo((bkTurn ? (bkTurn.goal ? bkTurn.hi : bkTurn.lo) : bkPos) + 1); };
    var bkPrev = function () { bkGo((bkTurn ? (bkTurn.goal ? bkTurn.hi : bkTurn.lo) : bkPos) - 1); };
    var bkFit = function () {
      if (bkTurn) bkEnd(bkTurn.goal);
      var full = bkd.open, cs = getComputedStyle(bkStage), W = bkStage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), n = bkOne === null ? 1 : bkFaces(bkPos).l;
      bkOne = full || W < 680;
      if (full) bkW = Math.min(W - 24, (bkStage.clientHeight - 24) * 16 / 9); else bkW = bkOne ? W - 4 : (W - 20) / 2;
      bkW = Math.floor(bkW); bkH = Math.round(bkW * 9 / 16);
      bk.classList.toggle('is-one', bkOne);
      bk.style.setProperty('--bw', bkW + 'px'); bk.style.setProperty('--bh', bkH + 'px');
      bkQ = Math.min(devicePixelRatio || 1, 2);
      bkC.width = Math.round(bkW * bkQ * 2.12); bkC.height = Math.round(bkH * bkQ * 1.34);   // room for the page as it rises towards the eye
      bkC.style.width = bkC.width / bkQ + 'px'; bkC.style.height = bkC.height / bkQ + 'px';
      bkC.style.left = bkW - Math.round(bkW * bkQ * 1.06) / bkQ + 'px'; bkC.style.top = (bkH - bkC.height / bkQ) / 2 + 'px';
      bkPos = bkPosOf(n); bkRest();
    };

    $('#bkNext').addEventListener('click', bkNext); $('#bkPrev').addEventListener('click', bkPrev);
    $$('.bk__tabs button').forEach(function (b) { b.addEventListener('click', function () { bkGo(bkPosOf(+b.getAttribute('data-p'))); }); });
    bkRange.addEventListener('input', function () { bkAt.textContent = bkRange.value + ' / ' + BN; });
    bkRange.addEventListener('change', function () { var to = bkPosOf(+bkRange.value); if (to === bkPos) bkRest(); else bkGo(to); });
    var bkKeys = function (e) {
      if (e.target === bkRange) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); bkNext(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); bkPrev(); }
    };
    bk.addEventListener('keydown', bkKeys);

    // drag a page and it follows the finger; a tap on the left page goes on, on the right page goes back
    var dg = null;
    bkStage.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) { if (dg && dg.on) bkRun(dg.dir > 0 ? 0 : 1, 300, true); dg = null; return; }
      if (e.button || bk.classList.contains('is-zoom')) return;
      dg = { x: e.clientX, y: e.clientY, t: performance.now(), on: false, dir: 0 };
    });
    bkStage.addEventListener('pointermove', function (e) {
      if (!dg || !e.isPrimary || !motion) return;
      var dx = e.clientX - dg.x;
      if (!dg.on) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - dg.y)) return;
        if (bkTurn) bkEnd(bkTurn.goal);
        dg.dir = dx > 0 ? 1 : -1;
        if (bkPos + dg.dir < 0 || bkPos + dg.dir > bkMax()) { dg = null; return; }
        bkAsk++; bkLive = true; bkBegin(bkPos + dg.dir); dg.on = true; bkStage.setPointerCapture(e.pointerId);
      }
      var k = clamp((dx * dg.dir - 8) / (bkW * (bkOne ? .95 : 1.6))); bkDraw(dg.dir > 0 ? k : 1 - k);
    });
    var bkDrop = function (e) {
      if (!dg || !e.isPrimary) return;
      var d = dg, dx = e.clientX - d.x, ms = performance.now() - d.t; dg = null;
      if (d.on) {
        if (!bkTurn) return;
        var k = d.dir > 0 ? bkTurn.p : 1 - bkTurn.p, on = e.type === 'pointerup' && dx * d.dir > 0 && (k > .3 || dx * d.dir / ms > .35);
        bkRun(on === (d.dir > 0) ? 1 : 0, 260 + 420 * (on ? 1 - k : k), true);
      } else if (e.type === 'pointerup') {
        if (Math.abs(dx) > 45) { if (dx > 0) bkNext(); else bkPrev(); }
        else if (Math.abs(dx) < 8 && Math.abs(e.clientY - d.y) < 8 && ms < 600) {
          var r = bkStage.getBoundingClientRect();
          if (e.clientX < r.left + r.width / 2 || !bkPos) bkNext(); else bkPrev();
        }
      }
    };
    bkStage.addEventListener('pointerup', bkDrop); bkStage.addEventListener('pointercancel', bkDrop);
    if (window.visualViewport) visualViewport.addEventListener('resize', function () { bk.classList.toggle('is-zoom', visualViewport.scale > 1.05); });   // zoomed in: fingers move the view, not the page

    // full screen
    var bkFull = $('#bkFull');
    bkFull.addEventListener('click', function () {
      bkSlot.style.minHeight = bk.offsetHeight + 'px'; if (bkTurn) bkEnd(bkTurn.goal);
      bkLive = true; bkIntro.disconnect(); $('#bkdIn').appendChild(bk); bkd.showModal(); root.classList.add('lock'); bkFit(); bkStage.focus({ preventScroll: true });
    });
    $('#bkdClose').addEventListener('click', function () { bkd.close(); });
    bkd.addEventListener('close', function () {
      bkSlot.appendChild(bk); root.classList.remove('lock'); bkFit(); bkSlot.style.minHeight = ''; bkFull.focus({ preventScroll: true });
    });

    // nothing is fetched until the book is near; the first time it is seen it opens by itself (a phone lifts the corner instead)
    var bkNear = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { bkNear.disconnect(); bkLive = true; bkRest(); } }, { rootMargin: '900px 0px' });
    var bkIntro = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; bkIntro.disconnect();
      if (bkPos || bkTurn || !motion) return;
      bkReady([1, 2, 3]).then(function () {
        if (bkPos || bkTurn || dg) return;
        if (!bkOne) { bkGo(1); return; }
        bkBegin(1); bkRun(.2, 700, true, function () { bkRun(0, 600); });
      });
    }, { threshold: .7 });
    bkFit(); bkNear.observe(bkStage); bkIntro.observe(bkStage);
    var bkRw = innerWidth, bkRh = innerHeight;
    addEventListener('resize', function () { if (innerWidth !== bkRw || (bkd.open && innerHeight !== bkRh)) { bkRw = innerWidth; bkRh = innerHeight; bkFit(); } });
    langHooks.push(function () { if (!bkTurn) bkRest(); });
  }

  /* ---------- 10. APPROACH line ---------- */
  var steps = $('#steps'), stepsFill = $('#stepsFill'), stepEls = $$('.step');
  function stepsOnScroll() {
    if (!steps) return;
    var r = steps.getBoundingClientRect();
    var p = clamp((vh * .78 - r.top) / (r.height * .9));
    if (!motion) p = 1;
    stepsFill.parentNode.style.setProperty('--p', p.toFixed(4));   // the fill and the survey marker riding its tip
    var vertical = innerWidth <= 760;
    stepEls.forEach(function (s, i) {
      var at = vertical ? (s.offsetTop + 10) / steps.offsetHeight : i / stepEls.length;
      s.classList.toggle('on', p >= at - .001 + (vertical ? 0 : .02));
    });
  }

  /* ---------- 11. IN THEIR WORDS: the logo's lines sweep in ---------- */
  var words = $('#words'), wcs = $$('#wordsLines .wc'), wordsQ = $('#words-q'), qWords = [];
  if (motion) wcs.forEach(function (rect) { rect.setAttribute('width', '0'); });
  function grabWords() { qWords = motion && wordsQ ? $$('.w', wordsQ) : []; }
  grabWords(); langHooks.push(grabWords);   // runs after splitAll re-wraps the words
  function wordsOnScroll() {
    if (!words || !wcs.length) return;
    var r = words.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    var p = motion ? clamp((vh - r.top) / (r.height + vh * .2)) : 1;
    wcs.forEach(function (rect, i) {
      var t = clamp((p - i * .08) / .62);
      rect.setAttribute('width', (1400 * ease(t)).toFixed(1));
    });
    if (!motion) return;
    // the band opens from an inset frame to full bleed as it rises into view
    var o = 1 - ease(clamp((vh - r.top) / (vh * .75)));
    var cy = (o * Math.min(80, vh * .08)).toFixed(1), cxp = (o * Math.min(72, innerWidth * .05)).toFixed(1);
    words.style.clipPath = words.style.webkitClipPath = 'inset(' + cy + 'px ' + cxp + 'px)';
    // and the quote inks in word by word, read along with the scroll
    var q = clamp((vh * .82 - r.top) / (r.height * .75)), n = qWords.length;
    for (var i = 0; i < n; i++) qWords[i].style.opacity = (.2 + .8 * clamp(q * (n + 2) - i - 1)).toFixed(3);
  }

  /* ---------- 12. OFFICES: open/closed in Saudi time, maps ---------- */
  var DAYS = {
    ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  };
  function fmtTime(min) {
    var h = Math.floor(min / 60), mm = ('0' + (min % 60)).slice(-2), ar = isAr();
    var h12 = ((h + 11) % 12) + 1, pm = h >= 12;
    return h12 + ':' + mm + ' ' + (ar ? (pm ? 'م' : 'ص') : (pm ? 'PM' : 'AM'));
  }
  function riyadhNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Riyadh', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      var d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      return { day: d, min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) { return null; }
  }
  function updateStatus() {
    var now = riyadhNow(); if (!now) return;
    $$('[data-hours]').forEach(function (card) {
      var hours = JSON.parse(card.getAttribute('data-hours')), el = $('.status', card), ar = isAr();
      var today = hours[now.day];
      var txt, open = false;
      if (today && now.min >= today[0] && now.min < today[1]) {
        open = true;
        txt = ar ? 'مفتوح الآن · يغلق ' + fmtTime(today[1]) : 'Open now · closes ' + fmtTime(today[1]);
      } else {
        for (var k = 0; k < 8; k++) {
          var d = (now.day + k) % 7, h = hours[d];
          if (!h) continue;
          if (k === 0 && now.min >= h[0]) continue;
          var when = k === 0 ? (ar ? 'اليوم' : 'today') : k === 1 ? (ar ? 'غدًا' : 'tomorrow') : DAYS[ar ? 'ar' : 'en'][d];
          txt = ar ? 'مغلق الآن · يفتح ' + when + ' ' + fmtTime(h[0]) : 'Closed · opens ' + when + ' ' + fmtTime(h[0]);
          break;
        }
      }
      el.textContent = txt || '';
      el.classList.toggle('is-open', open);
    });
  }
  updateStatus();
  setInterval(updateStatus, 60000);
  langHooks.push(updateStatus);

  $$('.br__map').forEach(function (box) {
    var btn = $('.br__unlock', box), frame = $('iframe', box);
    btn.addEventListener('click', function () { box.classList.add('is-live'); frame.tabIndex = 0; frame.focus(); });
  });
  langHooks.push(function () {
    $$('.br__map iframe').forEach(function (f) {
      var q = f.getAttribute('data-q');
      f.src = 'https://maps.google.com/maps?q=' + q + '&z=16&hl=' + (isAr() ? 'ar' : 'en') + '&output=embed';
    });
  });

  /* ---------- 13. CONTACT FORM → email, sent from the page ----------
     Posts to FormSubmit (data-endpoint on #form), which emails work@uslub-sa.com. Static, so it keeps
     working without any server of ours. The email is always laid out in Arabic for the office.
     If FormSubmit refuses or can't be reached, the visitor gets the same request ready in their mail app. */
  var form = $('#form'), note = $('#formNote'), formBtn = $('#formBtn');
  var SVC_NAMES = {};
  function fieldErr(input, msgOn) {
    var field = input.closest('.field'), err = $('.field__err', field);
    field.classList.toggle('is-err', !!msgOn);
    input.setAttribute('aria-invalid', msgOn ? 'true' : 'false');
    err.textContent = msgOn ? err.getAttribute(isAr() ? 'data-ar-msg' : 'data-en-msg') : '';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#f-name'), phone = $('#f-phone'), email = $('#f-email');
    var okName = name.value.trim().length >= 2;
    var okPhone = /^[+\d][\d\s-]{7,}$/.test(phone.value.trim());
    var okEmail = !email.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
    fieldErr(name, !okName); fieldErr(phone, !okPhone); fieldErr(email, !okEmail);
    if (!okName) { name.focus(); return; }
    if (!okPhone) { phone.focus(); return; }
    if (!okEmail) { email.focus(); return; }
    if (formBtn.disabled) return;
    var ar = isAr(), sel = svcSelect.options[svcSelect.selectedIndex];
    // Arabic wording of a translated element, whichever language is showing (data-ar is captured at start-up)
    var arText = function (el) { return (el.getAttribute('data-ar') || el.textContent).replace(/<[^>]*>/g, '').trim(); };
    var svc = svcSelect.value ? arText(sel) : 'غير محددة';
    var office = $('input[name="office"]:checked', form);
    var place = office ? arText($('span', office.parentNode)) : 'غير محدد';
    var msg = $('#f-msg').value.trim(), mail = email.value.trim();
    var data = {
      'الاسم': name.value.trim(),
      'الجوال': phone.value.trim(),
      'البريد الإلكتروني': mail || '—',
      'الخدمة المطلوبة': svc,
      'موقع المشروع': place,
      'وصف المشروع': msg || '—',
      'لغة الزائر': ar ? 'العربية' : 'English',
      _subject: 'طلب مشروع من الموقع — ' + svc + ' — ' + name.value.trim(),
      _template: 'table',
      _captcha: 'false'
    };
    if (mail) data._replyto = mail;
    var body = Object.keys(data).filter(function (k) { return k.charAt(0) !== '_'; })
      .map(function (k) { return k + ': ' + data[k]; }).join('\n');
    var mailto = 'mailto:work@uslub-sa.com?subject=' + encodeURIComponent(data._subject) + '&body=' + encodeURIComponent(body);

    var label = $('span', formBtn);
    function settle(ok) {
      formBtn.disabled = false; formBtn.removeAttribute('aria-busy');
      label.innerHTML = label.getAttribute(isAr() ? 'data-ar' : 'data-en');
      note.classList.toggle('is-ok', ok); note.classList.toggle('is-err', !ok);
      if (ok) {
        note.textContent = isAr()
          ? 'وصلنا طلبك، شكرًا لك. نتواصل معك قريبًا على رقم جوالك.'
          : 'Thank you, we’ve got your request. We’ll be in touch on your mobile soon.';
        form.reset(); gaugeUpdate();
      } else {
        note.innerHTML = isAr()
          ? 'لم يصلنا الطلب هذه المرة. <a href="' + mailto + '">أرسله من تطبيق البريد</a>، أو اتصل بنا على <a href="tel:+966599997373" dir="ltr">059 999 7373</a>.'
          : 'Your request didn’t reach us this time. <a href="' + mailto + '">Send it from your email app</a>, or call us on <a href="tel:+966599997373" dir="ltr">059 999 7373</a>.';
      }
    }
    if ($('#f-hp').value) { settle(true); return; }   // a bot filled the hidden field: thank it and send nothing

    formBtn.disabled = true; formBtn.setAttribute('aria-busy', 'true');
    label.textContent = ar ? 'جارٍ الإرسال…' : 'Sending…';
    note.classList.remove('is-ok', 'is-err');
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    fetch(form.getAttribute('data-endpoint'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data),
      signal: ctl ? ctl.signal : undefined
    })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      // FormSubmit answers 200 with success "false" while the address still needs activating
      .then(function (res) { settle(String(res.success) === 'true'); })
      .catch(function () { settle(false); })
      .then(function () { clearTimeout(timer); });
  });
  $$('#f-name, #f-phone, #f-email').forEach(function (inp) {
    inp.addEventListener('input', function () { if (inp.closest('.field').classList.contains('is-err')) fieldErr(inp, false); });
  });
  // completion gauge under the brief's header: one segment per part of the brief that's filled in
  var gaugeSegs = $$('#gauge i');
  function gaugeUpdate() {
    var done = [
      $('#f-name').value.trim().length >= 2,
      /^[+\d][\d\s-]{7,}$/.test($('#f-phone').value.trim()),
      !!svcSelect.value,
      !!$('input[name="office"]:checked', form),
      $('#f-msg').value.trim().length >= 10
    ].filter(Boolean).length;
    gaugeSegs.forEach(function (g, i) { g.classList.toggle('on', i < done); });
  }
  form.addEventListener('input', gaugeUpdate);
  form.addEventListener('change', gaugeUpdate);
  langHooks.push(function () {
    note.classList.remove('is-ok');
    $$('.field.is-err input').forEach(function (inp) { fieldErr(inp, true); });
  });

  /* ---------- 14. YEAR ---------- */
  function setYear() { $$('.yr').forEach(function (y) { y.textContent = new Date().getFullYear(); }); }
  setYear(); langHooks.push(setYear);

  /* ---------- 15. POINTER: a glow that follows it over cards, magnetic buttons ---------- */
  if (finePointer) {
    doc.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('.spot');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', Math.round(e.clientX - r.left) + 'px');
      el.style.setProperty('--my', Math.round(e.clientY - r.top) + 'px');
    }, { passive: true });
  }
  if (finePointer && motion) {
    $$('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.classList.add('is-mag');
        b.style.setProperty('--px', ((e.clientX - r.left - r.width / 2) / r.width * 12).toFixed(1) + 'px');
        b.style.setProperty('--py', ((e.clientY - r.top - r.height / 2) / r.height * 9).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () {
        b.classList.remove('is-mag');
        b.style.setProperty('--px', '0px'); b.style.setProperty('--py', '0px');
      });
    });
  }
  // section labels decode like an instrument read-out when they come into view
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function decode(el) {
    if (!motion || !el || el._dec) return;
    el._dec = true;
    var real = el.textContent, n = real.length, t0 = performance.now();
    (function step(now) {
      var t = now - t0, out = '', done = true;
      for (var i = 0; i < n; i++) {
        if (real[i] === ' ' || t >= 140 + i * 30) out += real[i];
        else { done = false; out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]; }
      }
      el.textContent = out;
      if (!done) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- 16. HERO: drag between the elevation and its blueprint ---------- */
  var hStage = $('#heroStage'), hBp = $('#heroBp'), hCut = 0, hDrag = null, hSweep = false;
  function fitBp() {
    if (!hStage) return;
    var sr = hStage.getBoundingClientRect(), r = heroSvg.getBoundingClientRect();
    var k = Math.min(r.width / 760, r.height / 600), w = 760 * k, h = 600 * k;
    hStage.style.setProperty('--bx', (r.left - sr.left + (r.width - w) / 2).toFixed(1) + 'px');
    hStage.style.setProperty('--by', (r.top - sr.top + (r.height - h) / 2).toFixed(1) + 'px');
    hStage.style.setProperty('--bw', w.toFixed(1) + 'px');
    hStage.style.setProperty('--bh', h.toFixed(1) + 'px');
  }
  function setCut(p) {
    hCut = clamp(p, 0, 100);
    hStage.style.setProperty('--cut', hCut.toFixed(2) + '%');
    hStage.classList.toggle('no-a', hCut < 24);
    hStage.classList.toggle('no-b', hCut > 76);
  }
  function bpText() {
    $$('[data-en]', hBp).forEach(function (el) { el.innerHTML = el.getAttribute(isAr() ? 'data-ar' : 'data-en'); });
  }
  function buildBp() {
    if (!hStage || hStage.classList.contains('is-bp')) return;
    var c = heroSvg.cloneNode(true);
    c.removeAttribute('id'); c.classList.remove('is-drawn'); c.setAttribute('data-draw', 'clone');
    $$('defs', c).forEach(function (d) { d.remove(); });
    $$('[style]', c).forEach(function (el) { el.removeAttribute('style'); });
    $$('.ln', c).forEach(function (el) { el.classList.remove('ln'); });
    hBp.appendChild(c);
    bpText();
    fitBp();
    hStage.classList.add('is-bp');
  }
  function sweepIn() {
    buildBp();
    if (!hStage) return;
    if (!motion) { setCut(42); return; }
    hSweep = true;
    var t0 = performance.now(), D = 2100;
    (function step(now) {
      if (!hSweep) return;
      var t = clamp((now - t0) / D);
      setCut(t < .5 ? 100 * ease(t / .5) : 100 - 58 * ease((t - .5) / .5));   // across, then back to 42%
      if (t < 1) requestAnimationFrame(step); else hSweep = false;
    })(t0);
  }
  function sweepWhenSeen() {   // on phones the drawing sits below the fold: sweep once it is actually in view
    if (!hStage || !('IntersectionObserver' in window)) return sweepIn();
    var watch = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      watch.disconnect(); sweepIn();
    }, { threshold: .5 });
    watch.observe(hStage);
  }
  if (hStage) {
    var cutAt = function (e) { var r = hBp.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
    hStage.addEventListener('pointerdown', function (e) {
      if (!hStage.classList.contains('is-bp') || e.button > 0) return;
      hDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, live: e.pointerType !== 'touch' };
      if (hDrag.live) { hSweep = false; hStage.classList.add('is-drag'); setCut(cutAt(e)); }
      try { hStage.setPointerCapture(e.pointerId); } catch (x) {}
    });
    hStage.addEventListener('pointermove', function (e) {
      if (!hDrag || e.pointerId !== hDrag.id) return;
      if (!hDrag.live) {   // a finger only takes the handle once it moves sideways; up and down still scrolls
        var dx = Math.abs(e.clientX - hDrag.x), dy = Math.abs(e.clientY - hDrag.y);
        if (dx < 6 || dx < dy) return;
        hDrag.live = true; hSweep = false; hStage.classList.add('is-drag');
      }
      setCut(cutAt(e));
    });
    var endDrag = function () { hDrag = null; hStage.classList.remove('is-drag'); };
    hStage.addEventListener('pointerup', endDrag);
    hStage.addEventListener('pointercancel', endDrag);
    addEventListener('resize', fitBp);
    langHooks.push(function () { bpText(); fitBp(); });
  }

  /* ---------- 17. DISCIPLINES TICKER: drifts, speeds up and turns with the scroll ---------- */
  var ticker = $('#ticker');
  if (ticker && motion) {
    var tRows = $$('.ticker__track', ticker).map(function (el, i) { return { el: el, x: 0, half: 0, dir: i ? 1 : -1, base: i ? .32 : .55 }; });
    var tOn = false, tLast = 0, tY = scrollY, tBoost = 0, tSign = 1;
    var tMeasure = function () { tRows.forEach(function (r) { r.half = r.el.scrollWidth / 2; }); };
    var tick = function (now) {
      if (!tOn) return;
      var dt = tLast ? Math.min(48, now - tLast) : 16; tLast = now;
      var y = scrollY, dy = y - tY; tY = y;
      if (dy) tSign = dy > 0 ? 1 : -1;
      tBoost += (clamp(Math.abs(dy) * .45, 0, 16) - tBoost) * .1;
      tRows.forEach(function (r) {
        if (!r.half) r.half = r.el.scrollWidth / 2;
        r.x += r.dir * tSign * (r.base + tBoost) * dt / 16;
        if (r.x <= -r.half) r.x += r.half;
        if (r.x > 0) r.x -= r.half;
        r.el.style.transform = 'translate3d(' + r.x.toFixed(2) + 'px,0,0)';
      });
      requestAnimationFrame(tick);
    };
    new IntersectionObserver(function (en) {
      var was = tOn; tOn = en[0].isIntersecting;
      if (tOn && !was) { tLast = 0; tY = scrollY; requestAnimationFrame(tick); }
    }).observe(ticker);
    addEventListener('resize', tMeasure);
    langHooks.push(tMeasure);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(tMeasure);
  }

  /* ---------- 18. PROJECT ROUTE: pick a stage, the route draws itself ---------- */
  var pathPick = $('#pathPick'), pathSvg = $('#pathSvg'), pathSteps = $('#pathSteps');
  if (pathPick && pathSvg && pathSteps) {
    var LIFE = ['survey', 'planning', 'arch', 'interior', 'permits', 'supervision', 'arbitration'];
    var NS = 'http://www.w3.org/2000/svg';
    var sv = function (tag, attrs, parent) {
      var el = doc.createElementNS(NS, tag);
      for (var a in attrs) el.setAttribute(a, attrs[a]);
      if (parent) parent.appendChild(el);
      return el;
    };
    var stepLi = {};
    $$('li', pathSteps).forEach(function (li) { stepLi[li.getAttribute('data-k')] = li; });
    var pathOpts = $$('.path__opt', pathPick), pathCur = pathOpts[0], pathRoute = [], pathSeen = false, pathCompact = null;
    var pathN = $('#pathN'), pathU = $('#pathU'), dotRun = 0, lastRouteText = '';

    var drawPath = function (animate) {
      var compact = pathSvg.getBoundingClientRect().width < 520;
      pathCompact = compact;
      var W = compact ? 360 : 700, H = compact ? 196 : 262, base = compact ? 142 : 166, pad = compact ? 30 : 50, gap = (W - pad * 2) / 6, rtl = isAr();
      var X = function (i) { return rtl ? W - pad - i * gap : pad + i * gap; };
      pathSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      pathSvg.textContent = '';
      dotRun++;
      sv('path', { 'class': 'pv-base', d: 'M8 ' + base + 'H' + (W - 8) }, pathSvg);
      var ticks = '';
      for (var t = 0; t <= 24; t++) { var tx = 8 + (W - 16) * t / 24; ticks += 'M' + tx.toFixed(1) + ' ' + (base - (t % 4 ? 3 : 6)) + 'V' + base; }
      sv('path', { 'class': 'pv-tk', d: ticks }, pathSvg);
      var idx = pathRoute.map(function (k) { return LIFE.indexOf(k); });
      // the route: arcs over the life-cycle line, like a dimension chain
      var d = '';
      if (idx.length > 1) {
        d = 'M' + X(idx[0]) + ' ' + base;
        for (var j = 1; j < idx.length; j++) {
          var x0 = X(idx[j - 1]), x1 = X(idx[j]), h = (compact ? 24 : 38) + Math.abs(x1 - x0) * .42;
          d += 'C' + x0 + ' ' + (base - h).toFixed(1) + ' ' + x1 + ' ' + (base - h).toFixed(1) + ' ' + x1 + ' ' + base;
        }
      }
      var arc = null, flow = null, len = 0;
      if (d) {
        arc = sv('path', { 'class': 'pv-arc', d: d }, pathSvg);
        flow = sv('path', { 'class': 'pv-flow', d: d }, pathSvg);
        len = arc.getTotalLength();
      } else if (idx.length === 1) {
        sv('circle', { 'class': 'pv-target', cx: X(idx[0]), cy: base, r: compact ? 20 : 26 }, pathSvg);
      }
      // stations
      LIFE.forEach(function (k, i) {
        var at = idx.indexOf(i), on = at > -1, x = X(i);
        var g = sv('g', { 'data-open': k, style: 'cursor:pointer' }, pathSvg);
        var ring = sv('circle', { 'class': 'pv-ring', cx: x, cy: base, r: compact ? 13 : 15 }, g);
        sv('circle', { 'class': 'pv-st' + (on ? ' on' : ''), cx: x, cy: base, r: on ? (compact ? 8 : 9) : 4.5 }, g);
        if (on) {
          var no = sv('text', { 'class': 'pv-no', x: x, y: base + 3.5, 'text-anchor': 'middle' }, g);
          no.textContent = at + 1;
          ring.style.setProperty('--d', (idx.length > 1 ? at / (idx.length - 1) * 1.1 : .2) + 's');
        }
        var code = sv('text', { 'class': 'pv-code' + (on ? ' on' : ''), x: x, y: base + (compact ? 30 : 34), 'text-anchor': 'middle' }, g);
        code.textContent = $('.path__code', stepLi[k]).textContent;
        if (!compact) {
          var nm = sv('text', { 'class': 'pv-name' + (on ? ' on' : ''), x: x, y: base + 56 + (i % 2) * 22, 'text-anchor': 'middle' }, g);   // staggered, like dimension labels
          nm.textContent = $('.path__sn', stepLi[k]).textContent;
        }
        if (on) {
          if (animate && motion) requestAnimationFrame(function () { requestAnimationFrame(function () { ring.classList.add('on'); }); });
          else ring.classList.add('on');
        }
      });
      if (!arc) return;
      if (animate && motion) {
        arc.style.strokeDasharray = len + ' ' + len;
        arc.style.strokeDashoffset = len;
        arc.getBoundingClientRect();
        arc.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.5,.05,.2,1)';
        requestAnimationFrame(function () { arc.style.strokeDashoffset = 0; });
      }
      if (!motion) return;
      var run = dotRun, dot = null, t0 = performance.now() + (animate ? 1250 : 0), period = 2200 + len * 3;
      setTimeout(function () { if (run === dotRun) { flow.classList.add('on'); dot = sv('circle', { 'class': 'pv-dot', r: compact ? 4 : 5, cx: -20, cy: -20 }, pathSvg); requestAnimationFrame(move); } }, animate ? 1250 : 0);
      function move(now) {
        if (run !== dotRun || !dot) return;
        var p = arc.getPointAtLength((((now - t0) % period + period) % period) / period * len);
        dot.setAttribute('cx', p.x.toFixed(1)); dot.setAttribute('cy', p.y.toFixed(1));
        requestAnimationFrame(move);
      }
    };

    var showRoute = function (animate) {
      pathRoute = pathCur.getAttribute('data-route').split(' ');
      LIFE.forEach(function (k) { stepLi[k].hidden = pathRoute.indexOf(k) < 0; stepLi[k].classList.remove('is-in'); });
      pathRoute.forEach(function (k, i) {
        var li = stepLi[k];
        pathSteps.appendChild(li);
        li.style.setProperty('--i', i);
        if (animate && motion) { void li.offsetWidth; li.classList.add('is-in'); }
      });
      pathN.textContent = ('0' + pathRoute.length).slice(-2);
      pathU.textContent = pathRoute.length > 1 ? 'STAGES' : 'STAGE';
      if (pathSeen || !motion) drawPath(animate);
    };
    var pick = function (opt, focus) {
      pathOpts.forEach(function (o) { var on = o === opt; o.setAttribute('aria-checked', on ? 'true' : 'false'); o.tabIndex = on ? 0 : -1; });
      if (focus) opt.focus();
      if (opt === pathCur && pathRoute.length) return;
      pathCur = opt;
      showRoute(true);
    };
    pathOpts.forEach(function (o, i) {
      o.addEventListener('click', function () { pick(o); });
      o.addEventListener('keydown', function (e) {
        var step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: isAr() ? -1 : 1, ArrowLeft: isAr() ? 1 : -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        pick(pathOpts[(i + step + pathOpts.length) % pathOpts.length], true);
      });
    });
    $$('.path__step', pathSteps).forEach(function (b) { b.addEventListener('click', function () { openSheet(b.getAttribute('data-open'), b); }); });
    pathSvg.addEventListener('click', function (e) {
      var g = e.target.closest('[data-open]');
      if (g) openSheet(g.getAttribute('data-open'), $('.path__step', stepLi[g.getAttribute('data-open')]));
    });
    $('#pathGo').addEventListener('click', function (e) {
      e.preventDefault();
      var ar = isAr(), names = pathRoute.map(function (k) { return $('.path__nm', stepLi[k]).textContent.trim(); });
      var stageTxt = $('.path__t', pathCur).textContent.trim();
      var txt = ar ? 'المرحلة الحالية: ' + stageTxt + '\nالمسار المقترح: ' + names.join(' ← ')
                   : 'Current stage: ' + stageTxt + '\nSuggested route: ' + names.join(' → ');
      var msg = $('#f-msg'), cur = msg.value.trim();
      if (!cur || cur === lastRouteText) msg.value = txt;
      else if (cur.indexOf(txt) < 0) msg.value = txt + '\n\n' + (cur.indexOf(lastRouteText) === 0 ? cur.slice(lastRouteText.length).trim() : cur);
      lastRouteText = txt;
      svcSelect.value = pathRoute[0];
      svcSelect.dispatchEvent(new Event('change', { bubbles: true }));
      $('#contact').scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
      setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, motion ? 700 : 0);
    });
    showRoute(false);
    new IntersectionObserver(function (en, obs) {
      if (!en[0].isIntersecting) return;
      pathSeen = true; obs.disconnect(); drawPath(true);
    }, { threshold: .35 }).observe(pathSvg);
    addEventListener('resize', function () {
      if (!pathSeen && motion) return;
      var c = pathSvg.getBoundingClientRect().width < 520;
      if (c !== pathCompact) drawPath(false);
    });
    langHooks.push(function () { if (pathSeen || !motion) drawPath(false); });
  }

  /* ---------- 19. COVERAGE PLOT: live coordinates, pins tied to the office cards ---------- */
  var reach = $('#reach'), reachRead = $('#reachRead');
  if (reach) {
    var rSvg = $('svg', reach), rIdle = reachRead.textContent;
    if (finePointer) {
      reach.addEventListener('pointermove', function (e) {
        var m = rSvg.getScreenCTM();
        if (!m) return;
        var pt = rSvg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        var p = pt.matrixTransform(m.inverse());
        reachRead.textContent = 'N ' + (21.7383 - p.y / 645).toFixed(4) + '° · E ' + (38.5284 + p.x / 600).toFixed(4) + '°';
      });
      reach.addEventListener('pointerleave', function () { reachRead.textContent = rIdle; });
    }
    $$('.reach__pin', reach).forEach(function (pin) {
      var card = $('.br__card[data-office="' + pin.getAttribute('data-office') + '"]');
      if (!card) return;
      pin.addEventListener('pointerenter', function () { card.classList.add('is-hl'); });
      pin.addEventListener('pointerleave', function () { card.classList.remove('is-hl'); });
      pin.addEventListener('click', function () {
        card.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'center' });
        card.classList.add('is-hl');
        setTimeout(function () { card.classList.remove('is-hl'); }, 1800);
      });
      card.addEventListener('pointerenter', function () { pin.classList.add('is-hl'); });
      card.addEventListener('pointerleave', function () { pin.classList.remove('is-hl'); });
    });
  }

  /* ---------- 20. SCROLL LOOP ---------- */
  var ticking = false;
  function frame() {
    ticking = false;
    var y = scrollY;
    navOnScroll(y);
    heroDepth();
    stepsOnScroll();
    wordsOnScroll();
    for (var i = 0; i < scrubbers.length; i++) {
      var r = scrubbers[i].getBoundingClientRect();
      if (r.bottom > -50 && r.top < vh + 50) scrub(scrubbers[i]);
    }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', function () { vh = innerHeight; scrubbers.forEach(function (s) { s._p = null; }); req(); });
  langHooks.push(function () { scrubbers.forEach(function (s) { s._p = null; }); req(); });
  frame();

  /* ---------- apply stored language last, so every hook is registered ---------- */
  if (root.lang === 'en') applyLang('en', false);
})();

/* Спільний скрипт сторінок для аудиторій: меню, заявка в Telegram, поява блоків, плаваюча кнопка. */
(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var TG = 'https://t.me/dmcbalan';

  // меню на телефоні
  var b = $('#burger'), m = $('#mnav');
  if (b && m) {
    var set = function (o) { m.hidden = !o; b.setAttribute('aria-expanded', o); };
    b.onclick = function () { set(m.hidden); };
    m.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } });
  }

  // швидка заявка: той самий формат повідомлення, що й на головній
  function qmsg() {
    var who = $('#qa').value.toLowerCase(), dir = $('#qd').value, nm = $('#qn').value.trim(), tm = $('#qt').value;
    return ['👋 Добрий день, Дмитре!', '', 'Хочу записатися на безкоштовний пробний урок у Balan Study 🚀', '', '📋 ЗАЯВКА', '━━━━━━━━━━━━━━',
      '👤 Учень: ' + who + (nm ? ' (' + nm + ')' : ''), '📚 Напрямок: ' + (dir == 'Ще не знаю' ? 'ще не визначились, потрібна порада 🙂' : dir),
      '🕒 Зручний час: ' + (tm || 'будь-коли, підлаштуємось'), '━━━━━━━━━━━━━━', '', '💬 Підкажіть, будь ласка, вільні години та як підключитися.', 'Дякую! 🙏'].join('\n');
  }
  if ($('#qgo')) {
    var qp = function () { $('#qp').textContent = qmsg(); };
    ['#qa', '#qd', '#qt'].forEach(function (q) { $(q).addEventListener('change', qp); });
    $('#qn').addEventListener('input', qp); qp();
    $('#qgo').onclick = function () { open(TG + '?text=' + encodeURIComponent(qmsg()), '_blank', 'noopener'); };
  }
  // інші кнопки «Записатися» — з коротким готовим текстом
  var gen = encodeURIComponent('👋 Добрий день, Дмитре!\n\nХочу записатися на безкоштовний пробний урок у Balan Study 🚀\n\n💬 Підкажіть, будь ласка, вільні години та як підключитися.\nДякую! 🙏');
  $$('a.btn[href="' + TG + '"]').forEach(function (a) { a.href = TG + '?text=' + gen; });

  // ---------- Глобус відгуків: картки (текст і відео) на 3D-кільці; крутиться пальцем, мишею, стрілками, пультом ----------
  var globe = (function () {
    var root = $('#g3'); if (!root) return null;
    var ring = root.querySelector('.ring'), dots = $('#gdots'), cards = [], N = 0, ST = 0, ang = 0, tgt = 0, act = 0, cw = 240, Rk = 2, drag = null, moved = 0, vis = true, dirty = true;
    function size() {
      var w = root.clientWidth, m = w < 640, fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
      cw = Math.min(w * (m ? .54 : .3), 16 * fs, Math.max(170, innerHeight * .42));
      // на телефоні ширше кільце, щоб бокові картки не врізалися в центральну
      Rk = N < 4 ? 1.3 : m ? 2.4 : 2;
      root.style.setProperty('--cw', cw + 'px'); root.style.perspective = cw * 6 + 'px'; dirty = true;
    }
    function draw() {
      var R = cw * Rk;
      ring.style.transform = 'translateZ(' + (-R) + 'px)'; // передня картка — у площині екрана, без збільшення перспективою
      cards.forEach(function (c, i) {
        var w = ((i * ST + ang) % 360 + 540) % 360 - 180, th = w * .44, f = Math.cos(th * Math.PI / 180), off = Math.abs(w) > 140;
        c.style.transform = 'rotateY(' + th + 'deg) translateZ(' + R + 'px)';
        c.style.opacity = off ? 0 : (.35 + .65 * Math.max(f, 0)).toFixed(2);
        c.style.setProperty('--sh', (.5 * (1 - Math.max(f, 0))).toFixed(2));
        c.style.zIndex = Math.round(f * 100) + 100;
        c.style.pointerEvents = off ? 'none' : '';
      });
    }
    function stop() { cards.forEach(function (c) { var v = c.querySelector('video'); if (v) v.pause(); }); }
    function go(i) { if (!N) return; var n = ((i % N) + N) % N, d = -n * ST - tgt; d = ((d % 360) + 540) % 360 - 180; tgt += d; stop(); }
    function sync() {
      cards.forEach(function (c, i) { c.classList.toggle('on', i === act); });
      [].forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === act); });
    }
    (function loop() {
      if ((vis || drag) && N) {
        ang += (tgt - ang) * .1; if (Math.abs(tgt - ang) < .01) ang = tgt;
        draw();
        var a = ((Math.round(-ang / ST) % N) + N) % N;
        if (a !== act || dirty) { act = a; dirty = false; sync(); }
      }
      requestAnimationFrame(loop);
    })();
    function toggle(c) {
      var v = c && c.querySelector('video'); if (!v) return;
      if (v.paused) { stop(); v.controls = true; v.play().catch(function () {}); } else v.pause();
    }
    function build() {
      cards = [].slice.call(ring.children); N = cards.length; ST = 360 / Math.max(N, 1);
      dots.innerHTML = cards.map(function (c, i) { return '<button type="button" data-i="' + i + '" aria-label="Відгук ' + (i + 1) + '"></button>'; }).join('');
      cards.forEach(function (c) {
        if (c._b) return; c._b = 1;
        c.addEventListener('click', function () { if (moved > 6) return; var i = cards.indexOf(c); if (i !== act) return go(i); toggle(c); });
        var v = c.querySelector('video');
        if (v) ['play', 'pause', 'ended'].forEach(function (ev) { v.addEventListener(ev, function () { c.classList.toggle('playing', !v.paused && !v.ended); }); });
      });
      size(); go(act); dirty = true;
    }
    dots.onclick = function (e) { if (e.target.dataset.i != null) go(+e.target.dataset.i); };
    $('#gprev').onclick = function () { go(act - 1); };
    $('#gnext').onclick = function () { go(act + 1); };
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(act - 1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { go(act + 1); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === ' ') { toggle(cards[act]); e.preventDefault(); }
    });
    root.addEventListener('pointerdown', function (e) { if (e.target.closest('video[controls]')) return; drag = { x: e.clientX, a: tgt, id: e.pointerId }; moved = 0; });
    addEventListener('pointermove', function (e) { if (!drag || e.pointerId !== drag.id) return; var d = e.clientX - drag.x; moved = Math.max(moved, Math.abs(d)); if (moved > 6) { tgt = drag.a + d * .35; ang = tgt; } });
    var end = function () { if (!drag) return; drag = null; if (moved > 6) { tgt = -Math.round(-tgt / ST) * ST; stop(); } setTimeout(function () { moved = 0; }, 0); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (!vis) stop(); }, { threshold: .01 }).observe(root);
    build();
    return { build: build };
  })();

  // живі відгуки 5★ з кабінетів учнів (rozklad → Firestore reviews/), лише своєї вікової групи: <body data-aud="kids|teens|adults">
  var aud = document.body.dataset.aud;
  if (aud && globe && window.fetch) {
    var P = 'rozklad-zanyat-fe37b', K = 'AIzaSyC3sdw4lgVnVQ1srJjxQ__3TGTBnmLQOZQ';
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
    fetch('https://firestore.googleapis.com/v1/projects/' + P + '/databases/(default)/documents/reviews?pageSize=200&key=' + K)
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !j.documents) return;
        var L = j.documents.map(function (d) {
          var f = d.fields || {}, s = function (k) { return f[k] && f[k].stringValue || ''; };
          return { n: s('name'), t: s('text'), d: s('date'), a: s('aud'), h: !!(f.hidden && f.hidden.booleanValue) };
        }).filter(function (x) { return x.a === aud && !x.h && x.t && /^\d{4}-\d{2}-\d{2}$/.test(x.d); })
          .sort(function (a, b) { return b.d.localeCompare(a.d); }).slice(0, 6);
        if (!L.length) return;
        $('#g3 .ring').insertAdjacentHTML('afterbegin', L.map(function (x) {
          return '<figure class="gc txt"><span class="st">★★★★★</span><p>' + esc(x.t) + '</p><footer>' + esc(x.n || 'Учень') +
            '<small>оцінка уроку в кабінеті · ' + new Date(x.d + 'T12:00').toLocaleDateString('uk', { day: 'numeric', month: 'long' }) + '</small></footer></figure>';
        }).join(''));
        globe.build();
      }).catch(function () {});
  }

  // ---------- Телевізор: стрілки пульта переходять між кнопками й посиланнями (як на головній) ----------
  if (document.documentElement.classList.contains('tv')) {
    var SEL = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),summary,[tabindex="0"]';
    var visible = function (el) {
      if (el.closest('[hidden]') || el.closest('.gc:not(.on)')) return false;
      var dt = el.closest('details'); if (dt && !dt.open && el.tagName !== 'SUMMARY') return false; // вміст закритого питання FAQ
      var r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
      var cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    var pick = function (dir) {
      var cur = document.activeElement; if (!cur || cur === document.body || !visible(cur)) cur = null;
      var list = $$(SEL).filter(function (el) { return el !== cur && visible(el); });
      if (!cur) return list.filter(function (el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; })[0] || list[0];
      var a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bs = 1e18;
      list.forEach(function (el) {
        var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, p, sd;
        // відхилення вбік рахуємо від країв: елементи, що перекриваються з поточним, — найближчі сусіди
        var gx = Math.max(0, r.left - a.right, a.left - r.right), gy = Math.max(0, r.top - a.bottom, a.top - r.bottom);
        if (dir === 'r') { if (cx <= ax + 2) return; p = cx - ax; sd = gy; }
        else if (dir === 'l') { if (cx >= ax - 2) return; p = ax - cx; sd = gy; }
        else if (dir === 'd') { if (cy <= ay + 2) return; p = cy - ay; sd = gx; }
        else { if (cy >= ay - 2) return; p = ay - cy; sd = gx; }
        var sc = p + sd * 2.2; if (sc < bs) { bs = sc; best = el; }
      });
      return best;
    };
    if ($('#g3')) $('#g3').setAttribute('tabindex', '0');
    // як на головній: змістові картки теж «зупинки» для пульта, щоб не перескакувати цілі секції
    $$('.who>*,.why ol>li,.why>li,.lvls>li,.steps4 .card,.tl>li,.check li,.adv>div,.res2>div,.ach>*,.outc>*,.lesson li,.cab li,.proj article,.tsteps li,.steps li,.fmt>div,.me').forEach(function (c) { if (!c.hasAttribute('tabindex')) c.tabIndex = 0; });
    addEventListener('keydown', function (e) {
      var dir = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd' }[e.key];
      if (!dir || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      var t = e.target;
      if (t.matches && t.matches('input[type=text]') && (dir === 'l' || dir === 'r')) return; // курсор у полі
      if (t.closest && t.closest('#g3') && (dir === 'l' || dir === 'r')) return; // крутимо глобус
      e.preventDefault();
      var n = pick(dir);
      if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'center', behavior: 'auto' }); }
      else scrollBy({ top: (dir === 'd' ? 1 : -1) * innerHeight * .6 });
    }, true);
    addEventListener('keydown', function (e) {
      if ((e.key === 'Backspace' || e.key === 'BrowserBack' || e.key === 'XF86Back') && !(e.target.closest && e.target.closest('input')) && scrollY > 10) { e.preventDefault(); scrollTo({ top: 0 }); }
    });
    var first = $('#heroCta a'); if (first) first.focus({ preventScroll: true });
  }

  // поява блоків
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    $$('.rv').forEach(function (e) { io.observe(e); });
    // плаваюча кнопка ховається, коли видно основні заклики
    var fab = $('.fab'), st = {};
    if (fab) {
      var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { st[e.target.id] = e.isIntersecting; }); upd(); });
      var upd = function () { fab.classList.toggle('hide', scrollY < 500 || !!(st.heroCta || st.zapys || st.probne)); };
      addEventListener('scroll', upd, { passive: true }); upd();
      ['#heroCta', '#zapys', '#probne'].forEach(function (q) { var el = $(q); if (el) io2.observe(el); });
    }
  } else $$('.rv').forEach(function (e) { e.classList.add('in'); });
})();

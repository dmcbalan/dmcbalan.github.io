/* Спільний скрипт сторінок для аудиторій: меню, заявка в Telegram, поява блоків, плаваюча кнопка. */
(function () {
  window.__aud = true; // скрипт працює — анімацію появи можна лишати (див. запобіжник у <head>)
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

  // ---------- Відгуки: текстові — переписка в «телефоні», відео — колода сторіс ----------
  // бульбашки з'являються по черзі, коли телефон потрапляє на екран
  var chat = $('#cpBody');
  function showBubbles() {
    if (!chat) return;
    var bs = [].slice.call(chat.querySelectorAll('.bub:not(.in)'));
    bs.forEach(function (b, i) { setTimeout(function () { b.classList.add('in'); }, 250 + i * 450); });
  }
  if (chat) {
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var cio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { showBubbles(); cio.disconnect(); } }, { threshold: .25 });
      cio.observe(chat);
    } else chat.querySelectorAll('.bub').forEach(function (b) { b.classList.add('in'); });
  }

  // колода сторіс: передня картка зверху, наступні — віялом позаду; свайп, стрілки, крапки
  var deck = (function () {
    var root = $('#deck'); if (!root) return null;
    var cards = [].slice.call(root.querySelectorAll('.story')), N = cards.length, act = 0, dots = $('#deckDots'), sx = null, moved = 0;
    if (N < 2) { var nav = $('#deckNav'); if (nav) nav.hidden = true; }
    dots.innerHTML = cards.map(function (c, i) { return '<button type="button" data-i="' + i + '" aria-label="Відео ' + (i + 1) + '"></button>'; }).join('');
    function stop() { cards.forEach(function (c) { var v = c.querySelector('video'); v.pause(); }); }
    function lay() {
      cards.forEach(function (c, i) {
        var k = (i - act + N) % N, show = k < 3;
        c.style.transform = 'translateX(' + (k * 13) + '%) rotate(' + (k * 5) + 'deg) scale(' + (1 - k * .07) + ')';
        c.style.zIndex = 10 - k; c.style.opacity = show ? 1 - k * .18 : 0;
        c.classList.toggle('on', k === 0); c.style.pointerEvents = show ? '' : 'none';
      });
      [].forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === act); });
    }
    function go(i) { stop(); act = ((i % N) + N) % N; lay(); }
    function toggle(c) {
      var v = c.querySelector('video');
      if (v.paused) { stop(); v.controls = true; v.play().catch(function () {}); } else v.pause();
    }
    cards.forEach(function (c, i) {
      var v = c.querySelector('video');
      ['play', 'pause', 'ended'].forEach(function (ev) { v.addEventListener(ev, function () { c.classList.toggle('playing', !v.paused && !v.ended); }); });
      c.addEventListener('click', function () { if (moved > 8) return; if (i !== act) return go(i); toggle(c); });
    });
    dots.onclick = function (e) { if (e.target.dataset.i != null) go(+e.target.dataset.i); };
    $('#deckPrev').onclick = function () { go(act - 1); };
    $('#deckNext').onclick = function () { go(act + 1); };
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(act - 1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { go(act + 1); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === ' ') { toggle(cards[act]); e.preventDefault(); }
    });
    root.addEventListener('pointerdown', function (e) { if (e.target.closest('video[controls]')) return; sx = e.clientX; moved = 0; });
    addEventListener('pointermove', function (e) { if (sx != null) moved = Math.max(moved, Math.abs(e.clientX - sx)); });
    addEventListener('pointerup', function (e) { if (sx == null) return; var d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) go(act + (d < 0 ? 1 : -1)); setTimeout(function () { moved = 0; }, 0); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (!e[0].isIntersecting) stop(); }).observe(root);
    lay();
    return true;
  })();

  // живі відгуки 5★ з кабінетів учнів (rozklad → Firestore reviews/) своєї вікової групи — новими повідомленнями в переписці
  var aud = document.body.dataset.aud;
  if (aud && chat && window.fetch) {
    var P = 'rozklad-zanyat-fe37b', K = 'AIzaSyC3sdw4lgVnVQ1srJjxQ__3TGTBnmLQOZQ';
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
    // лише відгуки своєї групи й обмежена кількість: кожен візит = ≤ 20 читань (ліміт Firebase спільний із розкладом)
    var q = function (sorted) {
      var sq = { from: [{ collectionId: 'reviews' }], where: { fieldFilter: { field: { fieldPath: 'aud' }, op: 'EQUAL', value: { stringValue: aud } } }, limit: sorted ? 20 : 40 };
      if (sorted) sq.orderBy = [{ field: { fieldPath: 'date' }, direction: 'DESCENDING' }]; // потребує складеного індексу aud+date
      return fetch('https://firestore.googleapis.com/v1/projects/' + P + '/databases/(default)/documents:runQuery?key=' + K,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: sq }) }).then(function (r) { return r.ok ? r.json() : null; });
    };
    q(false).then(function (j) { // без складеного індексу: до 40 відгуків групи, сортуємо в браузері
        if (!j || !j.length) return;
        var docs = j.filter(function (x) { return x.document; }).map(function (x) { return x.document; });
        var L = docs.map(function (d) {
          var f = d.fields || {}, s = function (k) { return f[k] && f[k].stringValue || ''; };
          return { n: s('name'), t: s('text'), d: s('date'), a: s('aud'), h: !!(f.hidden && f.hidden.booleanValue) };
        }).filter(function (x) { return x.a === aud && !x.h && x.t && /^\d{4}-\d{2}-\d{2}$/.test(x.d); })
          .sort(function (a, b) { return b.d.localeCompare(a.d); }).slice(0, 6);
        if (!L.length) return;
        chat.insertAdjacentHTML('beforeend', '<div class="day">Оцінки уроків з кабінету учня</div>' + L.map(function (x) {
          return '<div class="bub live"><p>' + esc(x.t) + '</p><span class="who">' + esc(x.n || 'Учень') + ' · ★★★★★ · ' +
            new Date(x.d + 'T12:00').toLocaleDateString('uk', { day: 'numeric', month: 'long' }) + '</span></div>';
        }).join(''));
        showBubbles();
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

    // як на головній: змістові картки теж «зупинки» для пульта, щоб не перескакувати цілі секції
    $$('.wk:not(:has(a)),.ai-list li,.who>*,.why ol>li,.why>li,.lvls>li,.steps4 .card,.tl>li,.check li,.adv>div,.res2>div,.ach>*,.outc>*,.lesson li,.cab li,.proj article,.tsteps li,.steps li,.fmt>div,.me').forEach(function (c) { if (!c.hasAttribute('tabindex')) c.tabIndex = 0; });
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
    // спрацьовує, щойно край блоку зачепив екран (великі сітки карток теж)
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
    $$('.rv').forEach(function (e) { io.observe(e); });
    // запобіжник: усе, що вже на екрані або вище, гарантовано видно (швидка прокрутка, перехід за якорем)
    var sweep = function () { $$('.rv:not(.in)').forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) e.classList.add('in'); }); };
    var st0; addEventListener('scroll', function () { clearTimeout(st0); st0 = setTimeout(sweep, 150); }, { passive: true });
    addEventListener('hashchange', sweep); addEventListener('load', sweep); setTimeout(sweep, 1500);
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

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

/* Секція «Додаток для навчання»: перемикання скріншотів; самі гортаються кожні 5 с, поки людина не натисне вкладку. */
(function () {
  var root = document.querySelector('.as'); if (!root) return;
  var tabs = [].slice.call(root.querySelectorAll('.as-tabs [role="tab"]')), imgs = [].slice.call(root.querySelectorAll('.as-scr img')),
      cap = root.querySelector('.as-mdesc'), act = 0, timer = null, user = false, vis = false;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(i, fromUser) {
    act = (i + tabs.length) % tabs.length;
    var key = tabs[act].dataset.shot;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === act ? 'true' : 'false'); t.tabIndex = k === act ? 0 : -1; });
    imgs.forEach(function (im) { var on = im.dataset.shot === key; im.classList.toggle('on', on); if (on && im.loading === 'lazy') im.loading = 'eager'; });
    if (cap) cap.textContent = tabs[act].querySelector('small').textContent;
    var bar = tabs[act].querySelector('.bar s'); if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
    if (fromUser) { user = true; root.classList.remove('auto'); clearInterval(timer); }
    if (fromUser && innerWidth < 900) tabs[act].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  function auto() { clearInterval(timer); if (user || reduce || !vis) return; root.classList.add('auto'); timer = setInterval(function () { show(act + 1); }, 5000); }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { show(i, true); }); });
  root.querySelector('.as-tabs').addEventListener('keydown', function (e) {
    var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d || document.documentElement.classList.contains('tv') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) return;
    e.preventDefault(); show(act + d, true); tabs[act].focus();
  });
  // поки секція не на екрані — не гортаємо й не вантажимо зайве
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) auto(); else { clearInterval(timer); root.classList.remove('auto'); } }, { threshold: .35 }).observe(root);
  show(0);
})();

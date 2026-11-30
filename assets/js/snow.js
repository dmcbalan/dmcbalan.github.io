/* Сніг на сайті (листопад–січень). Вимикається посиланням у футері; вибір пам'ятається.
   Якщо в системі «Зменшити рух» — за замовчуванням вимкнено, але можна ввімкнути. */
(function () {
  var m = new Date().getMonth() + 1;
  if ([11, 12, 1].indexOf(m) < 0) return;
  var KEY = 'bs-snow';
  var get = function () { var v = null; try { v = localStorage.getItem(KEY); } catch (e) {} return v ? v !== '0' : !matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var cv = document.createElement('canvas'), g = cv.getContext('2d'), raf = 0, flakes = [], w, h, dpr;
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:35';
  // колір під фон сторінки: на світлих — блакитно-сірий, на темних — білий
  var bg = getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [255, 255, 255];
  var dark = (+bg[0] * 299 + +bg[1] * 587 + +bg[2] * 114) / 1000 < 128 || document.documentElement.dataset.theme === 'dark';
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function tick() {
    g.clearRect(0, 0, w, h);
    g.fillStyle = dark ? 'rgba(255,255,255,.8)' : 'rgba(120,150,210,.55)';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.s; f.d += .012; f.x += Math.sin(f.d) * .4;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.3); g.fill();
    }
    raf = requestAnimationFrame(tick);
  }
  function start() {
    if (raf) return;
    if (!cv.parentNode) document.body.appendChild(cv);
    size();
    flakes = Array.from({ length: w < 760 ? 40 : 80 }, function () { return { x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.2 + .8, s: Math.random() * .6 + .35, d: Math.random() * 6.3 }; });
    tick();
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (cv.parentNode) cv.remove(); }
  addEventListener('resize', function () { if (raf) size(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (get()) { raf = 0; tick(); } });
  // перемикач у футері
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.style.cssText = 'background:none;border:0;padding:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer';
  var label = function () { btn.textContent = get() ? '❄️ Вимкнути сніг' : '❄️ Увімкнути сніг'; };
  btn.onclick = function () { try { localStorage.setItem(KEY, get() ? '0' : '1'); } catch (e) {} get() ? start() : stop(); label(); };
  label();
  // саме футер сайту, а не <footer> усередині картки відгуку
  var foot = document.querySelector('.ft-bot') || document.querySelector('footer.ft nav') || document.querySelector('body > footer');
  if (foot) foot.appendChild(btn);
  // після завантаження й паузи: анімація не забирає процесор у першого екрана
  var later = function () { setTimeout(function () { if (get()) start(); }, 3000); };
  document.readyState === 'complete' ? later() : addEventListener('load', later);
})();

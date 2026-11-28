/* Instagram на головній: офіційні вбудовані пости/Reels. Список посилань — у data-posts секції (через пробіл).
   Скрипт Instagram вантажимо лише коли секція близько до екрана, щоб не гальмувати сторінку. */
(function () {
  var grid = document.getElementById('igGrid'); if (!grid) return;
  var posts = (grid.dataset.posts || '').split(/\s+/).filter(function (u) { return /^https:\/\/www\.instagram\.com\/(p|reel|tv)\/[\w-]+\/?$/.test(u); });
  if (!posts.length) { grid.hidden = true; return; }
  grid.innerHTML = posts.map(function (u) {
    u = u.replace(/\/?$/, '/');
    return '<div class="ig-card"><blockquote class="instagram-media" data-instgrm-permalink="' + u + '?utm_source=ig_embed" data-instgrm-version="14">' +
      '<a href="' + u + '" target="_blank" rel="noopener">Дивитися в Instagram</a></blockquote></div>';
  }).join('');
  var loaded = false;
  function load() {
    if (loaded) return; loaded = true;
    if (window.instgrm) return window.instgrm.Embeds.process();
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.instagram.com/embed.js'; document.body.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '600px 0px' });
    io.observe(grid);
  } else load();
})();

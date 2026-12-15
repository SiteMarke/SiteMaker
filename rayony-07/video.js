/* видео-обзор прямо на странице: плеер Instagram / YouTube, высоту плеера Instagram присылает сам */
window.R7V = (function () {
  function src(u) {
    u = String(u || ''); var m = u.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/i);
    if (m) return { k: 'ig', s: 'https://www.instagram.com/' + (m[1] === 'p' ? 'p' : 'reel') + '/' + m[2] + '/embed/' };
    m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{6,})/i);
    if (m) return { k: /shorts\//.test(u) ? 'ys' : 'yt', s: 'https://www.youtube.com/embed/' + m[1] };
    return null;
  }
  window.addEventListener('message', function (ev) {
    if (!/^https:\/\/(www\.)?instagram\.com$/.test(ev.origin)) return;
    var d = ev.data; try { if (typeof d === 'string') d = JSON.parse(d); } catch (x) { return; }
    var h = d && d.type === 'MEASURE' && d.details && +d.details.height; if (!h || h < 200 || h > 2000) return;
    [].forEach.call(document.querySelectorAll('.vemb.ig iframe'), function (f) { if (f.contentWindow === ev.source) f.style.height = Math.ceil(h) + 'px'; });
  });
  return { ok: function (u) { return !!src(u); }, html: function (u, title) { var v = src(u); return v ? '<div class="vemb ' + v.k + '"><iframe src="' + v.s + '" title="' + title + '" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' : ''; } };
})();

/* goldenhomekz.com: сайт и кабинет Golden Home на своём домене. Файлы лежат в папке /golden-home/ на sitemakerkz.com */
const HOST = 'goldenhomekz.com', SRC = 'https://sitemakerkz.com', DIR = '/golden-home';
export default {
  async fetch(req) {
    const url = new URL(req.url), path = url.pathname;
    if (url.hostname !== HOST) return Response.redirect('https://' + HOST + path + url.search, 301);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    if (path === DIR || path.startsWith(DIR + '/')) return Response.redirect('https://' + HOST + (path.slice(DIR.length) || '/') + url.search, 301);
    if (path === '/index.html') return Response.redirect('https://' + HOST + '/' + url.search, 301);
    const target = SRC + DIR + path + url.search, h = new Headers();
    for (const k of ['accept', 'if-none-match', 'if-modified-since', 'range']) { const v = req.headers.get(k); if (v) h.set(k, v); }
    const res = await fetch(target, { method: req.method, headers: h, redirect: 'manual' });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      const loc = new URL(res.headers.get('location'), target);
      let p = loc.pathname; if (p.startsWith(DIR)) p = p.slice(DIR.length) || '/';
      return Response.redirect('https://' + HOST + p + loc.search, 301);
    }
    if (res.status === 404) {
      if ((req.headers.get('accept') || '').includes('text/html')) return Response.redirect('https://' + HOST + '/', 302);
      return new Response('Not found', { status: 404 });
    }
    const out = new Response(res.body, res);
    out.headers.set('x-content-type-options', 'nosniff');
    out.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    return out;
  }
};

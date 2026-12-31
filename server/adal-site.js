/* adal-atyrau.com: сайт и CRM центра недвижимости «Адал» на своём домене. Файлы лежат в /adal-atyrau/ на sitemakerkz.com */
const HOST = 'adal-atyrau.com', SRC = 'https://sitemakerkz.com', DIR = '/adal-atyrau';
export default {
  async fetch(req) {
    const url = new URL(req.url), go = (p, s = 301) => Response.redirect('https://' + HOST + p, s);
    if (url.hostname !== HOST || url.protocol !== 'https:') return go(url.pathname + url.search);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    const path = url.pathname;
    if (path === DIR || path.startsWith(DIR + '/')) return go((path.slice(DIR.length) || '/') + url.search);
    const target = SRC + DIR + path + url.search, h = new Headers();
    for (const k of ['accept', 'if-none-match', 'if-modified-since', 'range']) { const v = req.headers.get(k); if (v) h.set(k, v); }
    const res = await fetch(target, { method: req.method, headers: h, redirect: 'manual' });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      const loc = new URL(res.headers.get('location'), target); let p = loc.pathname;
      if (p === DIR || p.startsWith(DIR + '/')) p = p.slice(DIR.length) || '/';
      return go(p + loc.search);
    }
    if (res.status === 404) {
      if ((req.headers.get('accept') || '').includes('text/html')) return go('/', 302);
      return new Response('Not found', { status: 404 });
    }
    const out = new Response(res.body, res);
    out.headers.set('x-content-type-options', 'nosniff');
    out.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    out.headers.set('x-frame-options', 'SAMEORIGIN');
    return out;
  }
};

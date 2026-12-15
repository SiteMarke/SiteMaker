// sitemaker — сигнал «лид открыл свой пример сайта».
// Страницы /demo/<имя>/ на sitemakerkz.com шлют сюда POST /o {s: имя демо, t: заголовок страницы, n: номер визита},
// воркер пишет владельцу в Telegram. Ничего не хранит: ни cookies, ни адресов, ни базы.
//
// Настройка в Cloudflare (Settings → Variables and Secrets):
//   TG_TOKEN — токен бота (тип Secret), TG_CHAT — id чата, куда писать (тип Text).
// Пока их нет, воркер отвечает ok, но ничего не отправляет. Проверка: GET /health → {"ok":true,"tg":true|false}.

const ORIGINS = ['https://sitemakerkz.com', 'https://www.sitemakerkz.com'];
const BOT = /bot|crawl|spider|preview|headless|lighthouse|pagespeed|facebookexternalhit|whatsapp|telegram|monitor|curl|python|wget/i;
const seen = new Map();   // «демо|адрес» → время: один и тот же человек не шлёт сигнал чаще раза в 3 часа
let hour = 0, sent = 0;   // общий предел сообщений в час — защита от накрутки

const cors = (o) => ({ 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' });
const J = (d, s, h) => new Response(JSON.stringify(d), { status: s || 200, headers: { 'Content-Type': 'application/json', ...(h || {}) } });
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '';
    const h = cors(ORIGINS.includes(origin) ? origin : ORIGINS[0]);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (url.pathname === '/' || url.pathname === '/health') return J({ ok: true, tg: !!(env.TG_TOKEN && env.TG_CHAT) }, 200, h);
    if (url.pathname !== '/o' || req.method !== 'POST') return J({ error: 'not found' }, 404, h);
    if (!ORIGINS.includes(origin)) return J({ error: 'origin' }, 403, h);

    const ua = req.headers.get('User-Agent') || '';
    if (BOT.test(ua)) return J({ ok: true, skip: 'bot' }, 200, h);
    let b = {};
    try { b = JSON.parse((await req.text()).slice(0, 600)) || {}; } catch (e) { b = {}; }
    const slug = String(b.s || '').toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{1,60}$/.test(slug)) return J({ error: 'slug' }, 400, h);

    const now = Date.now(), key = slug + '|' + (req.headers.get('CF-Connecting-IP') || '');
    if (seen.size > 5000) seen.clear();
    if (seen.get(key) > now - 3 * 3600e3) return J({ ok: true, skip: 'dup' }, 200, h);
    seen.set(key, now);
    const hr = Math.floor(now / 3600e3);
    if (hr !== hour) { hour = hr; sent = 0; }
    if (++sent > 60) return J({ ok: true, skip: 'limit' }, 200, h);
    if (!env.TG_TOKEN || !env.TG_CHAT) return J({ ok: true, tg: false }, 200, h);

    const cf = req.cf || {}, n = Math.max(1, Math.min(99, parseInt(b.n, 10) || 1));
    const title = String(b.t || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    const where = [cf.city, cf.country].filter(Boolean).join(', ');
    const dev = /iphone|android|mobile/i.test(ua) ? 'с телефона' : 'с компьютера';
    const text = '👀 <b>Открыли демо' + (n > 1 ? ' — уже ' + n + '-й раз' : '') + '</b>\n' +
      (title ? esc(title) + '\n' : '') +
      'https://sitemakerkz.com/demo/' + slug + '/\n' +
      [where, dev].filter(Boolean).map(esc).join(' · ');
    let ok = false;
    try {
      const r = await fetch('https://api.telegram.org/bot' + env.TG_TOKEN + '/sendMessage', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TG_CHAT, text, parse_mode: 'HTML', disable_web_page_preview: true })
      });
      ok = r.ok;
    } catch (e) { ok = false; }
    return J({ ok: true, tg: ok }, 200, h);
  }
};

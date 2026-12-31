// вставка в живой сервер: приём сигнала «есть новая заявка» из Казахстана (без имени и телефона)
const KZNEW = {
'sites-api': `async function kzNew(b, env) { const { results } = await env.DB.prepare('SELECT chat_id FROM tg_chats WHERE site=?').bind(String(b.site)).all(); if (!results.length) return { ok: true }; const T = (await botOf(env, String(b.site))).token; for (const r of results) await tg(env, 'sendMessage', { chat_id: r.chat_id, text: '📩 Новая заявка №' + (+b.id || 0) + '. Имя и телефон смотрите в админке сайта' }, T); return { ok: true }; }`,
'vertebra-api': `async function kzNew(b, env) { if (!env.TG_TOKEN) return { ok: true }; const c = await gS(env, 'tg_chats', []); await Promise.all(c.map((z) => TGA(env, 'sendMessage', { chat_id: z.id, text: '🔔 Новая заявка №' + (+b.id || 0) + ', Vertebra Medical. Имя и телефон смотрите в админке сайта' }))); return { ok: true }; }`,
'zanken-api': `async function kzNew(b, env) { const a = +b.a || 0, c = String(b.city || ''); let f = a && (await env.DB.prepare("SELECT id FROM zan_staff WHERE id=? AND active=1").bind(a).first()) ? a : 0; if (!f && c) { const h = await env.DB.prepare("SELECT id FROM zan_staff WHERE city=? AND visible=1 AND active=1 ORDER BY sort,id LIMIT 1").bind(c).first(); f = h ? h.id : 0; } return { staff: f }; }`,
'konys-api': `async function kzNew(m, env, ctx) {
  const db = d1(env.DB); await db.init(); const { nm, msg, ...x } = leadIn(m.b || {}); if (m.dup) return { x };
  const st = (await db.find('st', '"id"')).filter((y) => !y.off), opt = jp((await db.kv('opt')) || 'null') || {}; let own = m.co && st.some((y) => y.id === m.co) ? m.co : '';
  if (!own && opt.turn) { const a = st.filter((y) => y.role !== 'own').map((y) => y.id).sort(); if (a.length) { own = a[(a.indexOf(await db.kv('tl')) + 1) % a.length]; await db.kvSet('tl', own); } }
  const no = await db.inc('ln', 101), O = x.obj && (jp((await db.kv('objs')) || 'null') || []).find((y) => y.id === x.obj), P = jp((await db.kv('places')) || 'null') || {}, pl = P[O ? O.pl : x.pl], t = [x.obj ? '№' + x.obj + ' жер' : '', pl ? pl.kk : '', x.d ? x.d.split('-').reverse().slice(0, 2).join('.') + (x.tm ? ' ' + x.tm : '') : ''].filter(Boolean).join(', ');
  ctx.waitUntil(Promise.all([notify(db, { t: 'Өтінім №' + no + ': ' + KIND[x.kind], b: t || 'CRM ішінен ашыңыз', u: '#/leads/' + m.id, g: m.id }, own), tg(env, 'Өтінім №' + no + '. ' + KIND[x.kind] + (t ? '\\n' + t : ''))]).catch(() => {})); return { x, no, own };
}`,
'uyut-uralsk-api': `async function kzNew(m, env, ctx) {
  const db = d1(env.DB), b = m.b || {}, k = LK.includes(b.k) ? b.k : 'ask', o = b.ob ? await db.get('ob', S(b.ob, 12)) : null, seen = o && (o.st === 'on' || o.st === 'dep') ? o : null, want = F.ld.want(b.want), ask = F.ld.ask(b.ask), rent = seen && seen.deal !== 'sale', r = S(b.ref, 20);
  const say = [seen ? oName(seen) : '', wName(want), ask && ask.d ? ask.d.slice(8) + '.' + ask.d.slice(5, 7) + (ask.tm ? ' в ' + ask.tm : '') : ''].filter(Boolean).join(', '), no = m.no || (await db.inc('seq:ld', 101)), own = m.no ? m.own : (await nextOwner(db, k === 'sell' || k === 'lease' ? null : seen)) || '';
  const msg = { t: m.no ? 'Клиент написал снова, заявка № ' + no : 'Новая заявка № ' + no, b: [WHAT[k], say].filter(Boolean).join(': '), u: '#/lead/' + m.id, g: 'l' + no }; ctx.waitUntil(Promise.all([notify(db, msg, own), tg(env, msg.t + '\\n' + msg.b)]).catch(() => {}));
  return { k, w: WHAT[k], say, ob: seen ? String(seen.id) : '', want, ask, t: k === 'sell' || k === 'lease' ? k : k === 'ask' && !seen ? 'ask' : (want && want.t) || (rent ? 'rent' : 'buy'), ref: SRC.includes(r) ? r : '', no, own };
}`};
const KZROUTE = `if (p === "/__kz/new") { // заявка уже записана в Казахстане; подпись проверяем ключом сайта
    const t = await req.text(), st = await kzState(db), E8 = new TextEncoder(); if (!st.key || t.length > 20000) return kzJ({ error: "no" }, 403);
    const k = await crypto.subtle.importKey("raw", E8.encode(await kzSha(st.key)), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]), sg = (req.headers.get("X-Sign") || "").match(/^[0-9a-f]{64}$/); if (!sg || !(await crypto.subtle.verify("HMAC", k, Uint8Array.from(sg[0].match(/../g), (h) => parseInt(h, 16)), E8.encode(t)))) return kzJ({ error: "no" }, 403);
    const b = JSON.parse(t); if (Math.abs(Date.now() / 1000 - b.at) > 180) return kzJ({ error: "old" }, 403);
    return kzJ(await kzNew(b, new Proxy(env, { get: (o, n) => n === "DB" ? kzDb(db) : o[n] }), ctx));
  }
  `;
function kzPatch(s, w) {
  if (s.includes('/__kz/new')) throw new Error('уже есть'); const one = (a, b) => { if (s.split(a).length !== 2) throw new Error('не одно место: ' + a); s = s.replace(a, () => b); };
  one('async function kzRoute(req, db) {', 'async function kzRoute(req, db, env, ctx) {'); one('await kzRoute(req, db)', 'await kzRoute(req, db, env, ctx)');
  one('if (p === "/__kz/move") {', KZROUTE + 'if (p === "/__kz/move") {'); one('\nconst KZ_URL = ', '\n' + KZNEW[w] + '\nconst KZ_URL = '); return s;
}

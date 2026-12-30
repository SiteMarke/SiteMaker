// Проверочный сервер: тот же код, что пойдёт в Cloudflare, на местной базе
import { Miniflare } from 'miniflare'; import fs from 'node:fs'; import { STAFF, TEAM, OBJS, DRAFTS } from '../src/seed.mjs';
export const dir = new URL(fs.existsSync(new URL('../server/adal-api.js', import.meta.url)) ? '../server/' : '../../../server/', import.meta.url); // в репозитории сервер лежит в общей папке /server
const { sha } = await import(new URL('adal-api.js', dir));
export async function start(port = 0, only, bind = {}) { // only: номера объектов, если нужны не все
  const mf = new Miniflare({ modules: true, script: fs.readFileSync(new URL('adal-api.js', dir), 'utf8'), compatibilityDate: '2025-09-01', d1Databases: ['DB'], r2Buckets: ['PHOTOS'], durableObjects: { SIGN: { className: 'Signer', useSQLite: true } }, bindings: bind, port, host: '127.0.0.1' });
  const DB = await mf.getD1Database('DB'); for (const s of fs.readFileSync(new URL('adal-setup.sql', dir), 'utf8').split(';').map((x) => x.trim()).filter(Boolean)) await DB.prepare(s).run();
  const put = (c, d) => DB.prepare('INSERT INTO ad_docs(c,id,v,u) VALUES(?,?,?,?)').bind(c, String(d.id), JSON.stringify(d), d.u).run(); for (const s of STAFF) await put('st', s); const L = [...OBJS, ...DRAFTS].filter((o) => !only || only.includes(o.id)); for (const o of L) await put('ob', o);
  await DB.prepare("INSERT INTO ad_kv(k,v) VALUES('seq:ob',?),('setup',?)").bind(String(Math.max(...L.map((o) => o.id))), await sha('proba-code')).run();
  if (!only) for (const [i, x] of TEAM.entries()) { await put('st', { ...x, ph: '7700000002' + (i + 1), inv: 1 }); await DB.prepare('INSERT INTO ad_kv(k,v) VALUES(?,?)').bind('inv:' + x.id, await sha('proba-' + x.id)).run(); } // сотрудники с ненастоящими телефонами, вход: /crm/#setup=proba-daniyar
  return { mf, DB, url: String(await mf.ready).replace(/\/$/, '') };
}
if (process.argv[1].endsWith('env.mjs')) { const { sigex } = await import('./sigex.mjs'), s = await sigex(), e = await start(+process.argv[2] || 8787, 0, { SIGEX: s.url }); console.log('сервер', e.url); }

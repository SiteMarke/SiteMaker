// Проверочный сервер: тот же код, что пойдёт в Cloudflare, на местной базе
import { Miniflare } from 'miniflare'; import fs from 'node:fs'; import { OWNER, OBJS } from '../src/seed.mjs';
export const dir = new URL(fs.existsSync(new URL('../server/uyut-uralsk-api.js', import.meta.url)) ? '../server/' : '../../../server/', import.meta.url); // в репозитории сервер лежит в общей папке /server
const { sha } = await import(new URL('uyut-uralsk-api.js', dir));
export async function start(port = 0) {
  const mf = new Miniflare({ modules: true, script: fs.readFileSync(new URL('uyut-uralsk-api.js', dir), 'utf8'), compatibilityDate: '2025-09-01', d1Databases: ['DB'], r2Buckets: ['PHOTOS'], port, host: '127.0.0.1' });
  const DB = await mf.getD1Database('DB'); for (const s of fs.readFileSync(new URL('uyut-uralsk-setup.sql', dir), 'utf8').split(';').map((x) => x.trim()).filter(Boolean)) await DB.prepare(s).run();
  const put = (c, d) => DB.prepare('INSERT INTO ur_docs(c,id,v,u) VALUES(?,?,?,?)').bind(c, String(d.id), JSON.stringify(d), d.u).run(); await put('st', OWNER); for (const o of OBJS) await put('ob', o);
  await DB.prepare("INSERT INTO ur_kv(k,v) VALUES('seq:ob',?),('setup',?)").bind(String(OBJS.length), await sha('proba-code')).run();
  return { mf, DB, url: String(await mf.ready).replace(/\/$/, '') };
}
if (process.argv[1].endsWith('env.mjs')) { const e = await start(+process.argv[2] || 8787); console.log('сервер', e.url); }

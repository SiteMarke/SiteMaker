/* ===== Заявки хранятся в Казахстане (Hoster.kz). Модуль один для всех сайтов. ===== */
const KZ_URL = "https://zayavki.sitemakerkz.com/db.php";
const KZ_T = "kz_st_" + KZ_SITE.replace(/\W/g, "_"); // база бывает общая на несколько сайтов
const kzHex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const kzSha = async (t) => kzHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
let kzS = null, kzAt = 0;
async function kzState(db, fresh) {
  if (!fresh && kzS && Date.now() - kzAt < (kzS.on === "1" ? 60000 : 10000)) return kzS;
  try { const { results } = await db.prepare("SELECT k,v FROM " + KZ_T).all(); kzS = Object.fromEntries(results.map((r) => [r.k, r.v])); }
  catch (e) { if (!/no such table/i.test(String(e))) throw e; kzS = {}; }
  kzAt = Date.now(); return kzS;
}
async function kzSend(key, body) {
  let last;
  for (let i = 0; i < 2; i++) {
    let r; try { r = await fetch(KZ_URL, { method: "POST", headers: { "Content-Type": "application/json", "X-Site": KZ_SITE, "X-Key": key || "" }, body: JSON.stringify(body) }); }
    catch (e) { last = e; if (body.w) break; continue; } // запись не повторяем: могла пройти
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j; last = new Error("KZ " + r.status + ": " + (j.error || "")); if (r.status < 500 || body.w) break;
  }
  throw last;
}
const kzArg = (v) => { if (v === undefined) throw new Error("D1_TYPE_ERROR: undefined"); if (v !== null && typeof v === "object") throw new Error("KZ: двоичные данные не поддерживаются"); return v; };
const kzRes = (x) => ({ success: true, results: x.r, meta: { changes: x.c, last_row_id: x.i, rows_read: 0, rows_written: x.c, duration: 0 } });
async function kzRun(key, list) { const w = list.some((q) => !/^\s*(SELECT|WITH)\b/i.test(q.s)); return (await kzSend(key, { q: list, w })).res.map(kzRes); }
class KzStmt {
  constructor(db, sql, args) { this.db = db; this.sql = sql; this.args = args || []; this.kz = KZ_TABLES.test(sql); }
  bind(...a) { return new KzStmt(this.db, this.sql, a); }
  native() { const s = this.db.prepare(this.sql); return this.args.length ? s.bind(...this.args) : s; }
  q() { return { s: this.sql, a: this.args.map(kzArg) }; }
  async go() { if (this.kz) { const st = await kzState(this.db); if (st.on === "1") return (await kzRun(st.key, [this.q()]))[0]; } return null; }
  async all() { return (await this.go()) || this.native().all(); }
  async run() { return (await this.go()) || this.native().run(); }
  async first(c) { const r = await this.go(); if (!r) return c === undefined ? this.native().first() : this.native().first(c); const x = r.results[0]; return x === undefined ? null : c === undefined ? x : x[c]; }
  async raw(o) { const r = await this.go(); if (!r) return this.native().raw(o); return r.results.map((x) => Object.values(x)); }
}
function kzDb(db) {
  return { prepare: (s) => new KzStmt(db, s), exec: (s) => db.exec(s), dump: () => db.dump(),
    async batch(list) {
      const st = list.some((s) => s.kz) ? await kzState(db) : {}; const far = st.on === "1" ? list.filter((s) => s.kz) : [];
      if (!far.length) return db.batch(list.map((s) => s.native()));
      const near = list.filter((s) => !s.kz), out = new Map();
      const a = await kzRun(st.key, far.map((s) => s.q())); far.forEach((s, i) => out.set(s, a[i]));
      if (near.length) { const b = await db.batch(near.map((s) => s.native())); near.forEach((s, i) => out.set(s, b[i])); }
      return list.map((s) => out.get(s));
    } };
}
const kzJ = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
async function kzRoute(req, db, env) {
  const p = new URL(req.url).pathname; if (!p.startsWith("/__kz/") || req.method !== "POST") return null;
  if (p === "/__kz/check") { const { h } = await req.json().catch(() => ({})); const st = await kzState(db, true); return kzJ({ mine: !!st.key && h === await kzSha(st.key) }); }
  if (p === "/__kz/docs" && typeof kzDocs === "function") return kzJ(await kzDocs(env.PHOTOS, db));
  if (p === "/__kz/move") { // перенос: безопасно повторять, ничего не удаляет
    let st = await kzState(db, true);
    if (!st.key) {
      await db.prepare("CREATE TABLE IF NOT EXISTS " + KZ_T + " (k TEXT PRIMARY KEY, v TEXT)").run();
      await db.prepare("INSERT OR IGNORE INTO " + KZ_T + "(k,v) VALUES('key',?)").bind(kzHex(crypto.getRandomValues(new Uint8Array(32)))).run(); st = await kzState(db, true);
    }
    if (st.on === "1" && st.done === "1") return kzJ({ ok: true, already: true });
    if (st.reg !== "1") { await kzSend("", { reg: st.key }); await db.prepare("INSERT OR REPLACE INTO " + KZ_T + "(k,v) VALUES('reg','1')").run(); }
    const { results: ms } = await db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY type DESC").all();
    const tabs = ms.filter((m) => m.type === "table" && KZ_TABLES.test(m.name)); const rep = {};
    if (!tabs.length) return kzJ({ ok: false, error: "нет таблиц" }, 500);
    const copy = async () => {
      let same = true;
      for (const t of tabs) {
        const N = '"' + t.name + '"'; let from = 0, n = 0;
        for (;;) {
          const { results: rows } = await db.prepare("SELECT rowid AS __r, * FROM " + N + " WHERE rowid>? ORDER BY rowid LIMIT 200").bind(from).all(); if (!rows.length) break;
          from = rows[rows.length - 1].__r; const cols = Object.keys(rows[0]).filter((c) => c !== "__r");
          await kzRun(st.key, rows.map((r) => ({ s: "INSERT OR IGNORE INTO " + N + "(rowid," + cols.map((c) => '"' + c + '"').join(",") + ") VALUES(?" + ",?".repeat(cols.length) + ")", a: [r.__r, ...cols.map((c) => kzArg(r[c]))] })));
          const back = (await kzRun(st.key, [{ s: "SELECT rowid AS __r, * FROM " + N + " WHERE rowid>=? AND rowid<=? ORDER BY rowid", a: [rows[0].__r, from] }]))[0].results;
          const m = new Map(back.map((r) => [r.__r, r])); for (const r of rows) { n++; const y = m.get(r.__r); if (!y || cols.some((c) => y[c] !== r[c])) { same = false; rep.diff = (rep.diff || 0) + 1; } }
        }
        rep[t.name] = n;
      }
      return same;
    };
    if (st.on !== "1") {
      const S = (x) => x.replace(/^CREATE (UNIQUE )?(TABLE|INDEX) (?!IF NOT)/i, "CREATE $1$2 IF NOT EXISTS ");
      await kzRun(st.key, ms.filter((m) => KZ_TABLES.test(m.tbl_name) && /^(table|index)$/.test(m.type)).map((m) => ({ s: S(m.sql), a: [] })));
      if (!(await copy())) return kzJ({ ok: false, error: "не совпало", rep }, 500);
      await db.prepare("INSERT OR REPLACE INTO " + KZ_T + "(k,v) VALUES('on','1')").run(); await kzState(db, true);
      return kzJ({ ok: true, step: 1, rep });
    }
    // второй проход через минуту: то, что успело прийти в старую базу во время переключения
    await copy(); await db.prepare("INSERT OR REPLACE INTO " + KZ_T + "(k,v) VALUES('done','1')").run(); await kzState(db, true);
    return kzJ({ ok: true, step: 2, rep });
  }
  return null;
}
export default {
  ...kzApp,
  async fetch(req, env, ctx) { const db = env.DB; if (db) { const r = await kzRoute(req, db, env).catch((e) => kzJ({ ok: false, error: String(e && e.message || e).slice(0, 300) }, 500)); if (r) return r; } return kzApp.fetch(req, db ? new Proxy(env, { get: (t, k) => k === "DB" ? kzDb(db) : k === "PHOTOS" && typeof kzFiles === "function" ? kzFiles(t[k], db) : t[k] }) : env, ctx); },
  ...(kzApp.scheduled ? { async scheduled(e, env, ctx) { return kzApp.scheduled(e, env.DB ? new Proxy(env, { get: (t, k) => k === "DB" ? kzDb(env.DB) : k === "PHOTOS" && typeof kzFiles === "function" ? kzFiles(t[k], env.DB) : t[k] }) : env, ctx); } } : {}),
};

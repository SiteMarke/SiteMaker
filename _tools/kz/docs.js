/* Документы CRM (ключи doc/…) лежат в Казахстане, рядом с базой. Фото и видео объектов остаются в R2: они и так открыты на сайте. */
const KZ_FILE = "https://zayavki.sitemakerkz.com/file.php";
const kzDoc = (k) => typeof k === "string" && k.startsWith("doc/");
async function kzFile(db, m, k, body, q) {
  const st = await kzState(db), h = { "X-Site": KZ_SITE, "X-Key": st.key || "" }; if (body) { h["Content-Type"] = "application/octet-stream"; h["X-Sha256"] = kzHex(await crypto.subtle.digest("SHA-256", body)); }
  const r = await fetch(KZ_FILE + "?k=" + encodeURIComponent(k) + (q || ""), { method: m, headers: h, body }); if (r.ok) return r; if (r.status === 404 && m === "GET") return null;
  throw new Error("KZ файл " + r.status + ": " + (await r.text()).slice(0, 200));
}
function kzFiles(r2, db) {
  const F = {
    put: async (k, v, o) => (kzDoc(k) ? void (await kzFile(db, "PUT", k, v)) : r2.put(k, v, o)),
    get: async (k, o) => (kzDoc(k) ? (await kzFile(db, "GET", k)) || r2.get(k) : o === undefined ? r2.get(k) : r2.get(k, o)), // чего ещё нет в Казахстане, берём из старой копии
    delete: async (k) => { if (kzDoc(k)) await kzFile(db, "DELETE", k); return r2.delete(k); },
  };
  return new Proxy(r2, { get: (t, n) => F[n] || (typeof t[n] === "function" ? t[n].bind(t) : t[n]) });
}
// перенос прежних документов: копируем и сверяем, ничего не удаляем, повторять безопасно
async function kzDocs(r2, db) {
  const rep = { r2: 0, same: 0, sent: 0, left: 0 }; let cursor, room = 6e7;
  do {
    const L = await r2.list({ prefix: "doc/", cursor }); cursor = L.truncated ? L.cursor : null;
    for (const x of L.objects) {
      rep.r2++; if (room < x.size) { rep.left++; continue; } const a = await (await r2.get(x.key)).arrayBuffer(); room -= a.byteLength; const h = kzHex(await crypto.subtle.digest("SHA-256", a));
      const stat = async () => { const r = await kzFile(db, "GET", x.key, undefined, "&stat=1"), j = r && (await r.json()); return !!j && j.n === a.byteLength && j.h === h; };
      if (!(await stat())) { await kzFile(db, "PUT", x.key, a); rep.sent++; } if (await stat()) rep.same++;
    }
  } while (cursor);
  return { ok: rep.r2 === rep.same, ...rep };
}

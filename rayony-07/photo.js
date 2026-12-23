/* Фото для кабинета.
   Каждое фото читается с телефона один раз, уменьшается в отдельном потоке (страница не зависает, памяти уходит в разы меньше)
   и отправляется под присмотром: связь встала — повтор, телефон не отдал фото — понятная ошибка, а не вечная загрузка.
   CabPhoto.shrink(file, {big, q, th, tq, ms}) → {big: Blob, thumb: Blob|null, w, h, how}; CabPhoto.send(url, blob, headers, onBytes, signal, onRetry) → ответ сервера. */
window.CabPhoto = (() => {
'use strict';
const Er = (code, msg) => Object.assign(new Error(msg), { code });
const wait = (p, ms, er) => new Promise((ok, no) => { const t = setTimeout(() => no(er), ms); p.then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); no(e); }); });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const noRead = () => Er('read', 'телефон не отдал это фото');
const noOpen = () => Er('decode', 'браузер не смог открыть это фото');

/* ---------- чтение: один проход, с защитой от «молчания» телефона ---------- */
async function read(file, ms = 20000) {
  const parts = []; let n = 0, bad = null;
  if (file.stream) {
    const rd = file.stream().getReader();
    try { for (;;) { const r = await wait(rd.read(), ms, noRead()); if (r.done) break; parts.push(r.value); n += r.value.length; } }
    catch (e) { bad = e; rd.cancel().catch(() => {}); }
  } else bad = noRead();
  const u = new Uint8Array(n); let o = 0; parts.forEach((p) => { u.set(p, o); o += p.length; });
  // галерея Android иногда называет неверный размер файла: байты пришли все, а чтение закончилось ошибкой
  const whole = n > 1000 && (!bad || (u[0] === 0xFF && u[1] === 0xD8 && u[n - 2] === 0xFF && u[n - 1] === 0xD9));
  if (whole) return u.buffer;
  if (bad && bad.code === 'read') throw bad;
  const b = await wait(file.arrayBuffer(), ms, noRead()).catch(() => { throw noRead(); });
  if (!b.byteLength) throw noRead();
  return b;
}

/* ---------- поток, который уменьшает фото ---------- */
function thread() {
  // размеры и поворот из заголовка JPEG
  const head = (u) => {
    const v = new DataView(u.buffer, u.byteOffset, u.byteLength), r = { w: 0, h: 0, o: 1, at: 0, le: false }; let p = 2;
    while (p + 9 < u.length) {
      if (u[p] !== 0xFF) return r;
      const m = u[p + 1];
      if (m === 0xFF) { p++; continue; }
      if (m === 1 || (m >= 0xD0 && m <= 0xD8)) { p += 2; continue; }
      if (m === 0xD9 || m === 0xDA) return r;
      const len = v.getUint16(p + 2);
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) { r.h = v.getUint16(p + 5); r.w = v.getUint16(p + 7); return r; }
      if (m === 0xE1 && !r.at && v.getUint32(p + 4) === 0x45786966) {
        try {
          const t = p + 10, le = v.getUint16(t) === 0x4949, d = t + v.getUint32(t + 4, le), c = v.getUint16(d, le);
          for (let i = 0; i < c; i++) { const e = d + 2 + i * 12; if (v.getUint16(e, le) === 0x0112) { const o = v.getUint16(e + 8, le); if (o >= 1 && o <= 8) { r.o = o; r.at = e + 8; r.le = le; } break; } }
        } catch (e) {}
      }
      p += 2 + len;
    }
    return r;
  };
  const TURN = { 2: (w, h) => [-1, 0, 0, 1, w, 0], 3: (w, h) => [-1, 0, 0, -1, w, h], 4: (w, h) => [1, 0, 0, -1, 0, h], 5: () => [0, 1, 1, 0, 0, 0], 6: (w) => [0, 1, -1, 0, w, 0], 7: (w, h) => [0, -1, -1, 0, w, h], 8: (w, h) => [0, -1, 1, 0, 0, h] };
  const jpg = (c, q) => c.convertToBlob({ type: 'image/jpeg', quality: q });
  const canvas = (w, h) => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; return [c, x]; };
  async function work({ buf, type, big, q, th, tq }) {
    const u = new Uint8Array(buf), jp = u[0] === 0xFF && u[1] === 0xD8; let o = 1, src = null, how = '';
    if (jp) {
      const H = head(u);
      if (H.at) { o = H.o; new DataView(buf).setUint16(H.at, 1, H.le); } // поворачиваем сами: так одинаково во всех версиях браузера
      const L = Math.max(H.w, H.h);
      if (L && self.ImageDecoder) {
        // крупное фото (12, 50, 108 Мп) сразу читаем уменьшенным: 1/8 … 8/8
        let n = 8; for (let i = 1; i < 8; i++) if (Math.ceil(L * i / 8) >= big) { n = i; break; }
        try {
          const d = new ImageDecoder(Object.assign({ data: buf, type: 'image/jpeg' }, n < 8 ? { desiredWidth: Math.ceil(H.w * n / 8), desiredHeight: Math.ceil(H.h * n / 8) } : {}));
          src = (await d.decode()).image; d.close(); how = n + '/8';
        } catch (e) { src = null; }
      }
    }
    if (!src) { src = await createImageBitmap(new Blob([buf], { type: jp ? 'image/jpeg' : type || '' })); how = 'целиком'; }
    const w0 = src.displayWidth || src.width, h0 = src.displayHeight || src.height, sd = o > 4, W = sd ? h0 : w0, H = sd ? w0 : h0;
    const k = Math.min(1, big / Math.max(W, H)), w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
    const [c, x] = canvas(w, h);
    if (TURN[o]) x.setTransform(...TURN[o](w, h));
    x.drawImage(src, 0, 0, sd ? h : w, sd ? w : h); src.close();
    const res = { big: await jpg(c, q), thumb: null, w, h, how };
    if (th) { const j = Math.min(1, th / Math.max(w, h)), [t, y] = canvas(Math.max(1, Math.round(w * j)), Math.max(1, Math.round(h * j))); y.drawImage(c, 0, 0, t.width, t.height); res.thumb = await jpg(t, tq); }
    return res;
  }
  onmessage = async (e) => { try { postMessage(Object.assign({ id: e.data.id }, await work(e.data))); } catch (x) { postMessage({ id: e.data.id, err: String((x && x.message) || x) }); } };
}
const CAN = 'ImageDecoder' in window && 'OffscreenCanvas' in window && 'Worker' in window;
let wk = null, seq = 0, fails = 0, idle = 0; const jobs = new Map();
const stop = (er) => { clearTimeout(idle); if (wk) wk.terminate(); wk = null; const l = [...jobs.values()]; jobs.clear(); l.forEach((j) => j.no(er || noOpen())); };
const run = (m) => new Promise((ok, no) => {
  if (!wk) {
    const url = URL.createObjectURL(new Blob(['(' + thread + ')()'], { type: 'text/javascript' }));
    wk = new Worker(url); URL.revokeObjectURL(url);
    wk.onmessage = (e) => { const j = jobs.get(e.data.id); if (!j) return; jobs.delete(e.data.id); if (e.data.err) j.no(Er('decode', e.data.err)); else j.ok(e.data); };
    wk.onerror = () => stop();
  }
  clearTimeout(idle); const id = ++seq; jobs.set(id, { ok, no }); wk.postMessage({ ...m, id }, [m.buf]);
});

/* ---------- запасной путь: iPhone и старые браузеры ---------- */
async function plain(file, { big, q, th, tq }) {
  let b = null, url = '';
  try {
    try { b = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) { url = URL.createObjectURL(file); b = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(noOpen()); i.src = url; }); }
    const W = b.naturalWidth || b.width, H = b.naturalHeight || b.height;
    const cut = async (src, w0, h0, max, ql) => {
      const k = Math.min(1, max / Math.max(w0, h0)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height);
      const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', ql)); if (!blob) throw noOpen(); return [blob, c];
    };
    const [B, c] = await cut(b, W, H, big, q), t = th ? (await cut(c, c.width, c.height, th, tq))[0] : null;
    return { big: B, thumb: t, w: c.width, h: c.height, how: 'обычный' };
  } finally { if (b && b.close) b.close(); if (url) URL.revokeObjectURL(url); }
}
async function shrink(file, opt = {}) {
  const o = { big: 1600, q: 0.85, th: 640, tq: 0.8, ...opt };
  if (CAN && fails < 3) {
    const buf = await read(file, o.ms), heic = buf.byteLength > 12 && /^ftyp(hei|hev|mif|msf)/.test(String.fromCharCode(...new Uint8Array(buf, 4, 8)));
    try {
      const r = await wait(run({ buf, type: file.type, ...o }), 25000, noOpen());
      clearTimeout(idle); idle = setTimeout(() => { if (!jobs.size) stop(); }, 4000);
      return r;
    } catch (e) {
      stop(); if (!heic) fails++;
      if (heic) throw Er('heic', 'фото в формате HEIC. В настройках камеры выберите JPEG или перешлите фото себе в WhatsApp и возьмите оттуда');
    }
  }
  return wait(plain(file, o), 30000, noOpen()).catch((e) => { throw e.code ? e : noOpen(); });
}

/* ---------- отправка: виден ход, при остановке связи — повтор ---------- */
function once(url, blob, headers, onBytes, signal, ms) {
  return new Promise((ok, no) => {
    const x = new XMLHttpRequest(); let t;
    const end = (f, v) => { clearTimeout(t); if (signal) signal.removeEventListener('abort', cancel); f(v); };
    const arm = () => { clearTimeout(t); t = setTimeout(() => { end(no, Er('net', 'слабый интернет')); x.abort(); }, ms); };
    const cancel = () => { end(no, Er('stop', 'отменено')); x.abort(); };
    if (signal) { if (signal.aborted) return no(Er('stop', 'отменено')); signal.addEventListener('abort', cancel); }
    x.open('POST', url); Object.entries(headers).forEach(([k, v]) => x.setRequestHeader(k, v));
    x.upload.onprogress = (e) => { arm(); if (onBytes) onBytes(Math.min(e.loaded, blob.size)); };
    x.upload.onload = arm;
    x.onload = () => { let d = {}; try { d = JSON.parse(x.responseText) || {}; } catch (e) {} if (x.status >= 200 && x.status < 300) return end(ok, d); end(no, Object.assign(Er('http', d.error || 'Ошибка ' + x.status), { status: x.status })); };
    x.onerror = () => end(no, Er('net', 'нет связи с сервером'));
    x.send(blob); arm();
  });
}
async function send(url, blob, headers, onBytes, signal, onRetry) {
  for (let n = 1; ; n++) {
    // ждём без движения 20 с + запас на медленную связь (от 10 КБ/с), с каждым повтором терпим дольше
    try { return await once(url, blob, headers, onBytes, signal, (20000 + blob.size / 10) * (1 + (n - 1) / 2)); }
    catch (e) {
      const again = e.code === 'net' || e.status === 429 || e.status >= 500;
      if (!again || n >= 4) throw e;
      if (onRetry) onRetry(e); if (onBytes) onBytes(0);
      await pause(1000 * n);
      if (navigator.onLine === false) await Promise.race([new Promise((r) => addEventListener('online', r, { once: true })), pause(30000)]);
    }
  }
}
return { shrink, send, thread: CAN };
})();

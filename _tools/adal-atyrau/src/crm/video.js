/* Видео объекта готовим прямо в телефоне: уменьшаем до 720p, убираем координаты съёмки и ставим оглавление в начало файла, чтобы на сайте видео начиналось сразу.
   Файл отдельный и тяжёлый, поэтому CRM грузит его, только когда человек выбрал видео. Внутри библиотека Mediabunny, лицензия MPL-2.0, https://mediabunny.dev
   AdVideo(file, { step(0..1), signal }) → { blob, pic, w, h, s, cut, how }. Ошибки: open, codec, big, stop. */
import { Input, Output, Conversion, Quality, MP4, QTFF, WEBM, MATROSKA, BlobSource, BufferTarget, Mp4OutputFormat, CanvasSink, canEncodeVideo, canEncodeAudio } from 'mediabunny';

const MAX = 180, SIDE = 720, RATE = 1.5e6, RAW = 8e7, Er = (code) => Object.assign(new Error(code), { code }); // три минуты, короткая сторона 720, без сжатия берём до 80 МБ
const even = (n) => Math.max(2, 2 * Math.round(n / 2));

/* ---------- обложка: первый светлый кадр ---------- */
const luma = (cv) => { const s = document.createElement('canvas'); s.width = s.height = 16; const x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(cv, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; return n / 256; };
const jpg = (cv, w, h) => new Promise((ok) => { const k = Math.min(1, 1080 / Math.max(w, h)), o = document.createElement('canvas'); o.width = even(w * k); o.height = even(h * k); const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, o.width, o.height); o.toBlob(ok, 'image/jpeg', 0.82); });
const at = (s) => [Math.min(1, s * 0.1), Math.min(2.5, s * 0.25), s * 0.5];
async function cover(v, s, w, h) { const k = new CanvasSink(v, { width: w, height: h, fit: 'fill' }); let last = null; for (const t of at(s)) { const f = await k.getCanvas(t); if (!f) continue; last = await jpg(f.canvas, w, h); if (luma(f.canvas) > 40) break; } return last; }
// старый браузер без покадрового доступа: кадр берём у обычного плеера
async function cover0(file, s) {
  const e = document.createElement('video'), u = URL.createObjectURL(file), on = (n) => new Promise((ok, no) => { const t = setTimeout(() => no(Er('open')), 9000); e.addEventListener(n, () => { clearTimeout(t); ok(); }, { once: true }); e.addEventListener('error', () => { clearTimeout(t); no(Er('open')); }, { once: true }); });
  try { e.muted = e.playsInline = true; e.preload = 'auto'; e.src = u; await on('loadeddata'); e.currentTime = at(s)[0]; await on('seeked'); return await jpg(e, e.videoWidth, e.videoHeight); } finally { e.removeAttribute('src'); URL.revokeObjectURL(u); }
}

async function make(file, { step, signal }, slow, raw) {
  const input = new Input({ source: new BlobSource(file, { useStreamReader: !slow }), formats: [MP4, QTFF, WEBM, MATROSKA] }); let v, A, dur;
  try { v = await input.getPrimaryVideoTrack(); A = await input.getAudioTracks(); dur = await input.computeDuration(); } catch (e) { throw Er('open'); } if (!v || !(dur > 0.2)) throw Er('open');
  const W = await v.getDisplayWidth(), H = await v.getDisplayHeight(), codec = await v.getCodec(), cut = dur > MAX + 1, s = cut ? MAX : dur, k = Math.min(1, SIDE / Math.min(W, H)), w = even(W * k), h = even(H * k), st = await v.computePacketStats(240);
  let a = null; for (const x of A) if ((await x.getCodec()) === 'aac') { a = x; break; } const aac = !!a; if (!a && A[0] && (await A[0].canDecode()) && (await canEncodeAudio('aac'))) a = A[0]; // у новых iPhone две звуковые дорожки, iPhone играет только AAC
  const light = codec === 'avc' && k === 1 && st.averageBitrate < RATE * 1.5, q = new Quality({ bitrate: RATE }), can = !light && !raw && (await v.canDecode()) && (await canEncodeVideo('avc', { width: w, height: h, quality: q, frameRate: 30 })); // уже лёгкое (например, из WhatsApp): только перекладываем
  if (!light && !can) { if (codec !== 'avc') throw Er('codec'); if (file.size > RAW) throw Er('big'); }
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const conv = await Conversion.init({ input, output, tags: {}, showWarnings: false, ...(cut ? { trim: { start: 0, end: MAX } } : {}), video: (t) => (t !== v ? { discard: true } : can ? { width: w, height: h, fit: 'fill', codec: 'avc', quality: q, forceTranscode: true, keyFrameInterval: 2, allowTransformationMetadata: false, ...(st.averagePacketRate > 33 ? { frameRate: 30 } : {}) } : {}), audio: (t) => (t !== a ? { discard: true } : aac ? {} : { codec: 'aac' }) });
  if (!conv.isValid || !conv.utilizedTracks.includes(v)) throw Er('codec');
  conv.onProgress = (p) => step(Math.min(1, p)); const stop = () => conv.cancel().catch(() => {}); if (signal) { if (signal.aborted) throw Er('stop'); signal.addEventListener('abort', stop); }
  try { await conv.execute(); } catch (e) { throw signal && signal.aborted ? Er('stop') : Object.assign(Er('open'), { cause: e }); } finally { if (signal) signal.removeEventListener('abort', stop); }
  const blob = new Blob([output.target.buffer], { type: 'video/mp4' }); let pic = null; try { pic = (await v.canDecode()) ? await cover(v, s, w, h) : await cover0(file, s); } catch (e) { pic = await cover0(blob, s).catch(() => null); } if (!pic) throw Er('open');
  return { blob, pic, w: can ? w : W, h: can ? h : H, s: Math.max(1, Math.round(s)), cut, mute: !a || !conv.utilizedTracks.includes(a), how: can ? 'сжали' : light ? 'уже лёгкое' : 'без сжатия' };
}
// не вышло с первого раза: читаем файл мелкими кусками (так его отдают некоторые телефоны), а если спотыкается сжатие, берём видео как есть
window.AdVideo = async (file, o) => { let bad = null; for (const [slow, raw] of [[false, false], [true, false], [true, true]]) { try { return await make(file, o, slow, raw); } catch (e) { if (e.code === 'stop' || (e.code !== 'open' && !bad)) throw e; bad = bad || e; } } throw bad; };

/* Квартира-макет Baspana Estate: из чертежа вырастает квартира, в комнатах включается свет. WebGL 1, без библиотек. */
(() => {
'use strict';
const ROOMS = { hall: 0, living: 1, kitchen: 2, bath: 3, kids: 4, bed: 5, balcony: 6 };
const CEN = [[7.1, 4.4], [2.6, 6.0], [7.15, 6.7], [8.15, 1.95], [5.5, 1.95], [2.1, 1.95], [2.6, 9.2]];
const VS = `precision highp float;attribute vec3 aP;attribute vec2 aU;attribute vec4 aC;attribute vec4 aR;
uniform mat4 uM;uniform float uG[8];uniform float uL[8];varying vec2 vU;varying vec3 vC,vP;varying vec4 vS;varying float vA,vO,vF;
void main(){vF=aR.x>7.5?0.:aR.x>6.5?1.:uG[int(aR.x+.5)];float g=max(uG[int(aR.y+.5)],uG[int(aR.z+.5)]);float z=aP.z*max(g,.02);vP=vec3(aP.xy,aP.z);vU=aU;vC=aC.rgb*aC.rgb;vS=vec4(aC.a*255.,g,aR.x>6.5?1.:uL[int(aR.x+.5)],aR.w);vO=aR.x>6.5?0.:1.;vA=uG[7];gl_Position=uM*vec4(aP.x,z,aP.y,1.);}`;
const FS = `precision highp float;varying vec2 vU;varying vec3 vC,vP;varying vec4 vS;varying float vA,vO,vF;
uniform sampler2D uD,uE;uniform vec3 uPaper,uInk,uTop,uDay,uLamp,uSh;uniform float uNight,uExp;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 dec(sampler2D s){vec3 c=texture2D(s,vU).rgb;return c*c*4.;}
void main(){float m=floor(vS.x+.5);float g=smoothstep(.0,.9,vS.y);
if(m==6.){vec3 d=dec(uD);float l=dot(d,vec3(.333));float r=length((vP.xy-vec2(4.8,5.))/vec2(9.6,9.6));float a=clamp(1.-l/2.62,0.,1.)*(1.-smoothstep(.62,1.,r))*uSh.r*vA;gl_FragColor=vec4(uSh.g*a*.35,uSh.g*a*.32,uSh.g*a,a);return;}
vec3 alb=vC;
if(m==1.){float r=floor(vP.y/.17);float o=h(vec2(r,3.))*1.4;float c=floor((vP.x+o)/1.4);alb*=.90+.17*h(vec2(r,c));float e=min(fract(vP.y/.17),1.-fract(vP.y/.17))*.17;alb*=.86+.14*smoothstep(.0,.012,e);}
else if(m==2.){vec2 f=abs(fract(vP.xy/.3)-.5);float e=(.5-max(f.x,f.y))*.3;alb*=.90+.10*smoothstep(.0,.010,e);}
else if(m==3.){float e=min(fract(vP.y/.14),1.-fract(vP.y/.14))*.14;alb*=.70+.30*smoothstep(.0,.014,e);}
vec3 dl=mix(vec3(.62),dec(uD),smoothstep(.2,.9,vF)),ll=dec(uE)*smoothstep(.2,.9,vF);
vec3 lit=alb*(uDay*mix(vec3(1.),vec3(.50,.55,.66),vO*(1.-vS.z)*(1.-uNight))*dl+uLamp*vS.z*vO*ll);
if(m==4.){lit=mix(vC*uDay*(1.15+.35*vP.z),vec3(1.,.64,.27)*1.55,uNight*vS.z*.94)+uNight*(1.-vS.z)*vC*.10;}else if(m==8.){lit=vC*uDay*(1.05+.45*vP.z)+uNight*vC*(.10+.16*vS.z);}
vec3 c=1.-exp(-lit*uExp);c=pow(c,vec3(1./2.2));
if(m==5.)c=uTop;
vec3 pl=m==5.?uInk:(m==4.||m==7.||m==8.)?vec3(.573,.82,.922):uPaper;
if(vS.w<.5&&m!=4.&&m!=5.&&m!=8.)pl=mix(uPaper,uInk,.10);
c=mix(pl,c,m==5.||m==4.||m==8.?smoothstep(.0,.5,vS.y):g);gl_FragColor=vec4(c,1.);}`;
const LV = `precision highp float;attribute vec3 aP;attribute vec3 aR;uniform mat4 uM;uniform float uG[8];varying float vK;
void main(){float g=max(uG[int(aR.x+.5)],uG[int(aR.y+.5)]);float k=1.-smoothstep(.0,aR.z==1.?.35:.75,g);vK=k;vec4 p=uM*vec4(aP.x,aP.z*max(g,.02)+.004,aP.y,1.);p.z-=.0006*p.w;gl_Position=p;}`;
const LF = `precision highp float;uniform vec3 uInk;varying float vK;void main(){if(vK<.01)discard;gl_FragColor=vec4(uInk*vK,vK);}`;
const b64 = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.substr(i, 2), 16) / 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); });
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255);
const THEME = {
  light: { paper: '#FFFFFF', ink: '#1C1564', top: '#241C78', day: [1, 1, 1], lamp: [.62, .47, .27], night: 0, exp: 1.02, sh: [.95, .42, 0] },
  dark: { paper: '#0F0C38', ink: '#92D1EB', top: '#3A35A0', day: [.050, .066, .120], lamp: [1.75, 1.16, .60], night: 1, exp: 1.1, sh: [.55, .0, 0] },
};
/* камеры: куда смотрим, поворот, наклон, ширина кадра в метрах */
const CAM = {
  plan: { t: [4.8, 0, 4.98], yaw: 0, pitch: 89.6, w: 12.2, fit: .86 },
  hero: { t: [4.8, .2, 5.0], yaw: 33, pitch: 47, w: 14.2, fit: .86 },
  heroW: { t: [5.1, .2, 5.0], yaw: 33, pitch: 47, w: 15.2, fit: .8 },
  hall: { t: [7.25, .2, 4.35], yaw: 30, pitch: 63, w: 5.6 }, living: { t: [2.55, .3, 6.0], yaw: 30, pitch: 50, w: 6.6 }, kitchen: { t: [7.2, .3, 6.6], yaw: 22, pitch: 50, w: 6.0 },
  bath: { t: [8.0, .3, 1.95], yaw: 26, pitch: 54, w: 4.7 }, kids: { t: [5.5, .3, 1.95], yaw: 24, pitch: 53, w: 5.2 }, bed: { t: [2.15, .3, 1.95], yaw: 28, pitch: 52, w: 5.6 }, balcony: { t: [2.6, .3, 9.0], yaw: 24, pitch: 46, w: 6.6 },
};
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

async function mount(cv, o = {}) {
  const D = window.BEF, base = o.base || '';
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.keep, powerPreference: 'high-performance' });
  if (!gl || !D) return null;
  const [di, le] = await Promise.all([img(base + 'day.webp' + (o.v || '')), img(base + 'lamp.webp' + (o.v || ''))]);
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
  const P1 = prog(VS, FS), P2 = prog(LV, LF);
  /* распаковка сетки */
  const n = D.n, r = b64(D.q), I16 = new Int16Array(r.buffer, 0, n * 12), U16 = new Uint16Array(r.buffer, n * 24, n * 4), U8 = new Uint8Array(r.buffer, n * 32), pal = D.pal.map(lin);
  const pos = new Float32Array(n * 12), uv = new Float32Array(n * 8), col = new Uint8Array(n * 16), rm = new Uint8Array(n * 16), idx = new Uint16Array(n * 6);
  for (let i = 0; i < n; i++) {
    const g = (c) => I16[c * n + i] / 2000, a = [g(0), g(1), g(2)], e1 = [g(3), g(4), g(5)], e2 = [g(6), g(7), g(8)], k = [g(9), g(10), g(11)];
    for (let j = 0; j < 3; j++) { pos[i * 12 + j] = a[j]; pos[i * 12 + 3 + j] = a[j] + e1[j]; pos[i * 12 + 6 + j] = a[j] + e1[j] + e2[j] + k[j]; pos[i * 12 + 9 + j] = a[j] + e2[j]; }
    const x = U16[i], y = U16[n + i], w = U16[2 * n + i], h = U16[3 * n + i], u0 = (x + .5) / D.W, u1 = (x + w - .5) / D.W, v0 = (y + .5) / D.H, v1 = (y + h - .5) / D.H;
    uv.set([u0, v0, u1, v0, u1, v1, u0, v1], i * 8);
    const c = pal[U8[i]], m = U8[n + i];
    for (let j = 0; j < 4; j++) { col.set([Math.sqrt(c[0]) * 255 + .5, Math.sqrt(c[1]) * 255 + .5, Math.sqrt(c[2]) * 255 + .5, m], (i * 4 + j) * 4); rm.set([U8[2 * n + i], U8[3 * n + i], U8[4 * n + i], U8[5 * n + i]], (i * 4 + j) * 4); }
    idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  }
  const m = D.m, l = b64(D.l), L16 = new Int16Array(l.buffer, 0, m * 6), L8 = new Uint8Array(l.buffer, m * 12), lp = new Float32Array(m * 6), lr = new Uint8Array(m * 8);
  for (let i = 0; i < m; i++) { for (let j = 0; j < 6; j++) lp[i * 6 + j] = L16[j * m + i] / 2000; for (let e = 0; e < 2; e++) lr.set([L8[i], L8[m + i], L8[2 * m + i], 0], (i * 2 + e) * 4); }
  const buf = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const Bp = buf(pos), Bu = buf(uv), Bc = buf(col), Br = buf(rm), Bi = buf(idx, gl.ELEMENT_ARRAY_BUFFER), Lp = buf(lp), Lr = buf(lr);
  const tex = (im) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const Td = tex(di), Tl = tex(le);
  const loc = (p) => { const c = {}; return (k) => (k in c ? c[k] : (c[k] = gl.getUniformLocation(p, k))); }, U1 = loc(P1), U2 = loc(P2);
  const at = (p, k, b, s, t, nz) => { const a = gl.getAttribLocation(p, k); if (a < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, s, t, nz, 0, 0); };
  /* состояние */
  const st = { g: new Float32Array(8).fill(o.grow ?? 0), l: new Float32Array(8).fill(o.lamp ?? 0), cam: { ...CAM[o.cam || 'hero'], t: [...CAM[o.cam || 'hero'].t] }, dy: 0, dp: 0, theme: THEME[o.theme || 'light'], off: [0, 0] };
  let M = null, W = 0, H = 0, raf = 0, an = [], dead = false;
  const size = () => { const d = Math.min(window.devicePixelRatio || 1, o.dpr || 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w && h && (w !== cv.width || h !== cv.height)) { cv.width = w; cv.height = h; } W = cv.width; H = cv.height; };
  const matrix = () => {
    const c = st.cam, yaw = (c.yaw + st.dy) * Math.PI / 180, pit = Math.min(89.6, Math.max(18, c.pitch + st.dp)) * Math.PI / 180, fov = 20 * Math.PI / 180, asp = W / H;
    /* w = ширина кадра в метрах у цели; в узком и низком кадре отходим дальше */
    const need = Math.max(c.w, c.w * (c.fit || .92) * asp), dist = need / 2 / (Math.tan(fov / 2) * asp);
    const f = [-Math.sin(yaw) * Math.cos(pit), -Math.sin(pit), -Math.cos(yaw) * Math.cos(pit)], r = [Math.cos(yaw), 0, -Math.sin(yaw)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]].map((x) => -x);
    const up = u[1] < 0 ? u.map((x) => -x) : u, e = c.t.map((x, i) => x - f[i] * dist), nr = dist - 13, fr = dist + 16, k = 1 / Math.tan(fov / 2);
    const V = new Float32Array([r[0], up[0], -f[0], 0, r[1], up[1], -f[1], 0, r[2], up[2], -f[2], 0, -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]), -(up[0] * e[0] + up[1] * e[1] + up[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1]);
    const N = Math.max(.5, nr), P = new Float32Array([k / asp, 0, 0, 0, 0, k, 0, 0, st.off[0], st.off[1], (fr + N) / (N - fr), -1, 0, 0, 2 * fr * N / (N - fr), 0]);
    return mul(P, V);
  };
  const draw = (fw, fh) => {
    if (dead) return; if (fw > 0 && fh > 0) { cv.width = W = fw; cv.height = H = fh; } else size(); if (!W || !H) return; M = matrix(); const T = st.theme;
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(P1); at(P1, 'aP', Bp, 3, gl.FLOAT, false); at(P1, 'aU', Bu, 2, gl.FLOAT, false); at(P1, 'aC', Bc, 4, gl.UNSIGNED_BYTE, true); at(P1, 'aR', Br, 4, gl.UNSIGNED_BYTE, false);
    gl.uniformMatrix4fv(U1('uM'), false, M); gl.uniform1fv(U1('uG[0]'), st.g); gl.uniform1fv(U1('uL[0]'), st.l); gl.uniform3fv(U1('uPaper'), rgb(T.paper)); gl.uniform3fv(U1('uInk'), rgb(T.ink)); gl.uniform3fv(U1('uTop'), rgb(T.top)); gl.uniform3fv(U1('uDay'), T.day); gl.uniform3fv(U1('uLamp'), T.lamp); gl.uniform3fv(U1('uSh'), T.sh); gl.uniform1f(U1('uNight'), T.night); gl.uniform1f(U1('uExp'), T.exp);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, Td); gl.uniform1i(U1('uD'), 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, Tl); gl.uniform1i(U1('uE'), 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, Bi);
    /* тень на бумаге лежит последним четырёхугольником: рисуем её первой */
    gl.depthMask(false); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, (n - 1) * 12); gl.depthMask(true); gl.drawElements(gl.TRIANGLES, (n - 1) * 6, gl.UNSIGNED_SHORT, 0);
    gl.useProgram(P2); at(P2, 'aP', Lp, 3, gl.FLOAT, false); at(P2, 'aR', Lr, 4, gl.UNSIGNED_BYTE, false); gl.uniformMatrix4fv(U2('uM'), false, M); gl.uniform1fv(U2('uG[0]'), st.g); gl.uniform3fv(U2('uInk'), rgb(T.ink)); gl.drawArrays(gl.LINES, 0, m * 2);
    if (o.onframe) o.onframe(api);
  };
  const tick = (t) => { raf = 0; an = an.filter((a) => { if (a.s == null) a.s = t; const k = Math.min(1, Math.max(0, (t - a.s - a.d) / a.ms)); a.f(a.e(k)); if (k >= 1) { a.done && a.done(); return false; } return true; }); draw(0, 0); if (an.length) raf = requestAnimationFrame(tick); };
  const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
  const tween = (tag, ms, f, d = 0, e = ease) => new Promise((ok) => { an = an.filter((a) => a.tag !== tag); if (ms <= 0) { f(1); kick(); ok(); return; } an.push({ tag, ms, f, d, e, s: null, done: ok }); kick(); });
  const calm = () => o.calm || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const api = {
    ROOMS, CAM, st, draw: kick,
    cam(name, ms = 1100) { const a = { ...st.cam, t: [...st.cam.t] }, b = typeof name === 'string' ? CAM[name] : name, y0 = st.dy, p0 = st.dp; return tween('cam', calm() ? 0 : ms, (k) => { st.cam = { yaw: a.yaw + (b.yaw - a.yaw) * k, pitch: a.pitch + (b.pitch - a.pitch) * k, w: a.w + (b.w - a.w) * k, fit: (a.fit || .92) + ((b.fit || .92) - (a.fit || .92)) * k, t: a.t.map((x, i) => x + (b.t[i] - x) * k) }; st.dy = y0 * (1 - k); st.dp = p0 * (1 - k); }); },
    /* комната вырастает из чертежа, затем включается свет */
    room(r, on, ms = 900, d = 0, lit = on) { const i = typeof r === 'number' ? r : ROOMS[r], g0 = st.g[i], l0 = st.l[i], v = on ? 1 : 0, z = calm() ? 0 : 1; if (on && st.g[7] < 1) { const b0 = st.g[7]; tween('g7', ms * z, (k) => { st.g[7] = b0 + (1 - b0) * k; }, d * z); } tween('g' + i, ms * z, (k) => { st.g[i] = g0 + (v - g0) * k; }, d * z, on ? (t) => 1 - Math.pow(1 - t, 3) : ease); const w = lit ? 1 : 0; return tween('l' + i, 600 * z, (k) => { st.l[i] = l0 + (w - l0) * k; }, (d + (on && lit ? ms * .55 : 0)) * z); },
    base(v, ms = 700) { const b0 = st.g[7]; return tween('g7', calm() ? 0 : ms, (k) => { st.g[7] = b0 + (v - b0) * k; }); },
    set(v) { if (v.g) st.g.set(v.g); if (v.l) st.l.set(v.l); if (v.cam) st.cam = { ...CAM[v.cam], t: [...CAM[v.cam].t] }; if (v.theme) st.theme = THEME[v.theme]; if (v.off) st.off = v.off; kick(); },
    theme(t) { st.theme = THEME[t]; kick(); },
    project(x, y, z = 0) { if (!M) return null; const q = [0, 1, 3].map((r2) => M[r2] * x + M[4 + r2] * z + M[8 + r2] * y + M[12 + r2]); return [(q[0] / q[2] * .5 + .5) * cv.clientWidth, (.5 - q[1] / q[2] * .5) * cv.clientHeight]; },
    /* снимок для листа с планом */
    shot(w, h, cam = 'hero') { const c0 = st.cam, y = st.dy, p = st.dp; st.cam = { ...CAM[cam] }; st.dy = st.dp = 0; draw(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(cv, 0, 0); st.cam = c0; st.dy = y; st.dp = p; draw(); return c; },
    center: (r) => CEN[typeof r === 'number' ? r : ROOMS[r]], busy: () => an.length > 0, kill() { dead = true; cancelAnimationFrame(raf); const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); },
  };
  if (window.ResizeObserver) new ResizeObserver(kick).observe(cv); else addEventListener('resize', kick);
  if (o.drag !== false) {
    let s = null; const lim = o.lim || 48;
    cv.addEventListener('pointerdown', (e) => { if (e.button) return; s = { x: e.clientX, y: e.clientY, dy: st.dy, dp: st.dp, id: e.pointerId, on: false }; });
    addEventListener('pointermove', (e) => { if (!s || e.pointerId !== s.id) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (!s.on) { if (Math.abs(dx) < 6 || (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx))) return; s.on = true; cv.classList.add('grab'); } st.dy = Math.max(-lim * 1.6, Math.min(lim, s.dy - dx * .28)); if (e.pointerType !== 'touch') st.dp = Math.max(-18, Math.min(34, s.dp + dy * .2)); kick(); });
    const end = () => { if (s) { s = null; cv.classList.remove('grab'); } }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; o.onlost && o.onlost(); });
  draw(0, 0); return api;
}
window.BEFlat = { mount, ROOMS, CAM, THEME };
})();

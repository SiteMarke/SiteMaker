/* Рельеф окрестностей Алматы: настоящие высоты и спутниковый снимок, чистый WebGL без библиотек.
   Один холст на весь сайт: на главной это первый экран, на странице участка карта места. */
window.KRelief = (function () {
  'use strict';
  const G = window.KGEO, M = G.meta, W = M.W, H = M.H, EX = 1.7, C = M.C;
  const merc = (a) => Math.asinh(Math.tan(a * Math.PI / 180)), m0 = merc(C[1]), m1 = merc(C[3]);
  const xz = (lat, lon) => [(lon - C[0]) / (C[2] - C[0]) * W, (m1 - merc(lat)) / (m1 - m0) * H];
  const phone = Math.min(innerWidth, screen.width || 9999) < 700, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let gl, cv, prog, U = {}, n = 0, Hh = null, ready = false, failed = false, loading = null, GW = M.gw, GH = M.gh;
  let host = null, O = null, pins = [], line = null, cam = null, anim = null, raf = 0, vw = 1, vh = 1, mvp = null, drag = 0, ro = null, sel = null;

  const load = (s) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = s; });
  const hAt = (x, z) => { if (!Hh) return 0.35; const u = Math.max(0, Math.min(GW - 1.001, x / W * (GW - 1))), v = Math.max(0, Math.min(GH - 1.001, z / H * (GH - 1))), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * GW + i; return (Hh[q] * (1 - a) + Hh[q + 1] * a) * (1 - b) + (Hh[q + GW] * (1 - a) + Hh[q + GW + 1] * a) * b; };

  function build(hi, tx) {
    cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true');
    const at = { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' };
    gl = cv.getContext('webgl2', at); const g2 = !!gl; if (!gl) gl = cv.getContext('webgl', at); if (!gl) throw new Error('no webgl');
    if (!g2 && !gl.getExtension('OES_element_index_uint')) throw new Error('no uint');
    const vs = 'attribute vec3 p;attribute vec2 t;uniform mat4 m;uniform vec3 e;varying vec2 v;varying float d;varying float y;void main(){v=t;d=distance(p,e);y=p.y;gl_Position=m*vec4(p,1.);}';
    const fs = 'precision highp float;varying vec2 v;varying float d;varying float y;uniform sampler2D s;uniform sampler2D q;uniform vec4 r;uniform float w;uniform vec3 f;uniform vec4 k;' +
      'void main(){vec3 c=texture2D(s,v).rgb;vec2 dv=(v-r.xy)/(r.zw-r.xy);vec2 de=min(dv,1.-dv);float dm=smoothstep(0.,.06,min(de.x,de.y))*w;if(dm>0.)c=mix(c,texture2D(q,dv).rgb,dm);' +
      'c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1);c*=vec3(1.05,1.02,.95);' +
      'float a=1.-exp(-pow(max(d-k.x,0.)/k.y,k.z));a*=mix(1.,.55,smoothstep(1.5,6.5,y));vec2 g=min(v,1.-v);float b=smoothstep(0.,.035,min(g.x,g.y));c=mix(c,f,clamp(a,0.,1.));float o=b*(1.-smoothstep(k.w*.86,k.w,d));gl_FragColor=vec4(c*o,o);}';
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); gl.useProgram(prog);
    ['m', 'e', 's', 'q', 'r', 'w', 'f', 'k'].forEach((x) => { U[x] = gl.getUniformLocation(prog, x); });
    const pos = new Float32Array(GW * GH * 3), uv = new Float32Array(GW * GH * 2), idx = new Uint32Array((GW - 1) * (GH - 1) * 6);
    for (let j = 0, i = 0; j < GH; j++) for (let k = 0; k < GW; k++, i++) { const u = k / (GW - 1), w = j / (GH - 1); pos[i * 3] = u * W; pos[i * 3 + 1] = Hh[i]; pos[i * 3 + 2] = w * H; uv[i * 2] = u; uv[i * 2 + 1] = w; }
    for (let j = 0; j < GH - 1; j++) for (let k = 0; k < GW - 1; k++) { const a = j * GW + k; idx[n++] = a; idx[n++] = a + GW; idx[n++] = a + 1; idx[n++] = a + 1; idx[n++] = a + GW; idx[n++] = a + GW + 1; }
    const buf = (d, l, s) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); const a = gl.getAttribLocation(prog, l); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, s, gl.FLOAT, false, 0, 0); };
    buf(pos, 'p', 3); buf(uv, 't', 2); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    build.tex = (unit, img) => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (g2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    };
    build.tex(0, tx); gl.uniform1i(U.s, 0); gl.uniform1i(U.q, 1); gl.uniform1f(U.w, 0);
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ready = false; failed = true; if (host) host.classList.remove('go'); });
    let px = 0, on = false;
    cv.addEventListener('pointerdown', (e) => { on = true; px = e.clientX; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', (e) => { if (!on) return; drag = Math.max(-0.95, Math.min(0.95, drag - (e.clientX - px) / vw * 1.5)); px = e.clientX; ask(); });
    ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { on = false; }));
  }
  function boot() {
    if (loading) return loading;
    const sfx = phone ? '-m' : '';
    loading = Promise.all([load('img/height.png'), load(`img/relief${sfx}.webp`)]).then(([hi, tx]) => {
      const c = document.createElement('canvas'); c.width = GW; c.height = GH; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(hi, 0, 0); const d = g.getImageData(0, 0, GW, GH).data;
      Hh = new Float32Array(GW * GH); for (let i = 0; i < GW * GH; i++) { const a = d[i * 4] / 255; Hh[i] = (a * a * (M.hmax - M.hmin) + M.hmin - 600) / 1000 * EX; }
      build(hi, tx); ready = true;
      load(`img/detail${sfx}.webp`).then((im) => { if (!ready) return; build.tex(1, im); const a = xz(G.det[3], G.det[0]), b = xz(G.det[1], G.det[2]); gl.uniform4f(U.r, a[0] / W, a[1] / H, b[0] / W, b[1] / H); gl.uniform1f(U.w, 1); ask(); }).catch(() => {});
    }).catch((e) => { failed = true; throw e; });
    return loading;
  }

  /* камера: цель, расстояние, азимут, высота */
  const from = (la, lo, y, tla, tlo, ty, fov, sy, sx) => { const e = xz(la, lo), t = xz(tla, tlo), dx = e[0] - t[0], dz = e[1] - t[1]; return { tx: t[0], tz: t[1], ty, D: Math.hypot(dx, dz), A: Math.atan2(dz, dx), y, fov, sy: sy || 0, sx: sx || 0 }; };
  function view(k) {
    const tall = vh > vw * 1.12;
    if (!k) return tall ? from(43.36, 76.94, 6, 43.29, 77.13, 0.1, 56, 0.25) : vw < 1000 ? from(43.365, 76.96, 5.4, 43.27, 77.23, 0.1, 50, 0.02) : from(43.36, 76.93, 5.6, 43.28, 77.2, 0.15, 40, 0.1, -0.16);
    const p = G.pt[k], t = xz(p[0], p[1]), g = hAt(t[0], t[1]), near = O && O.near ? 0.8 : 1, r = (tall ? 10.4 : 9.2) * near;
    return { tx: t[0], tz: t[1], ty: g + 0.25, D: r, A: -2.35, y: g + (tall ? 4.6 : 3.7) * near, fov: tall ? 52 : 42, sy: O && O.low ? (tall ? -0.16 : -0.06) : 0, sx: O && O.low && !tall && vw > 1000 ? -0.22 : 0 };
  }
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
  function matrix(c) {
    const A = c.A + drag, x = c.tx + Math.cos(A) * c.D, z = c.tz + Math.sin(A) * c.D, y = c.y;
    const nr = 0.4, fr = 140, t = 1 / Math.tan(c.fov * Math.PI / 360), pr = new Float32Array([t / (vw / vh), 0, 0, 0, 0, t, 0, 0, c.sx, c.sy, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0]);
    let a = x - c.tx, b = y - c.ty, d = z - c.tz, l = Math.hypot(a, b, d); a /= l; b /= l; d /= l;
    let r0 = d, r2 = -a; l = Math.hypot(r0, r2); r0 /= l; r2 /= l; const u0 = b * r2, u1 = d * r0 - a * r2, u2 = -b * r0;
    mvp = mul(pr, new Float32Array([r0, u0, a, 0, 0, u1, b, 0, r2, u2, d, 0, -(r0 * x + r2 * z), -(u0 * x + u1 * y + u2 * z), -(a * x + b * y + d * z), 1]));
    return [x, y, z];
  }
  const proj = (x, y, z) => { const m = mvp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w * 0.5 * vw + vw / 2, vh / 2 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * 0.5 * vh, w]; };
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function frame(now) {
    raf = 0; if (!host) return;
    if (anim) {
      if (!anim.t0) anim.t0 = now; const p = Math.min(1, (now - anim.t0) / anim.ms), e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, a = anim.a, b = anim.b;
      cam = {}; for (const k in b) cam[k] = a[k] + (b[k] - a[k]) * e; cam.y += Math.sin(Math.PI * e) * anim.up; drag = anim.dg * (1 - e);
      if (p >= 1) anim = null; else ask();
    }
    const e = matrix(cam);
    if (ready) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.m, false, mvp); gl.uniform3f(U.e, e[0], e[1], e[2]); gl.uniform3f(U.f, 0.83, 0.90, 0.91); gl.uniform4f(U.k, 9, 36, 1.5, 72);
      gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, 0);
    }
    overlay();
  }
  function overlay() {
    if (line) {
      let d = '', pen = false; for (const p of line.pts) { const q = proj(p[0], p[1], p[2]); if (q[2] < 0.5) { pen = false; continue; } d += (pen ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); pen = true; }
      line.a.setAttribute('d', d); line.b.setAttribute('d', d);
    }
    const tall = vh > vw * 1.12, L = [];
    pins.forEach((p) => {
      const q = proj(p.x, p.y, p.z), show = q[2] > 1 && q[2] < 62 && q[0] > -30 && q[0] < vw + 30 && q[1] > 60 && q[1] < vh + 20 && (p.k === sel || (sel ? q[2] < 26 : (tall || vw < 700 ? p.main : p.main || q[2] < 34)));
      p.el.style.display = show ? '' : 'none'; if (show) { p.q = q; if (!p.w) { const r = p.el.firstChild.getBoundingClientRect(); p.w = r.width; p.h = r.height; } L.push(p); }
    });
    L.sort((a, b) => (b.k === sel) - (a.k === sel) || (b.main - a.main) || a.q[2] - b.q[2]);
    const placed = O.avoid ? O.avoid() : [];
    L.forEach((p) => {
      let lift = p.k === sel ? 34 : 20; const half = p.w / 2 + 3; let x = p.q[0], ok = false;
      for (let i = 0; i < 26 && !ok; i++) { const t = p.q[1] - lift - p.h, b = p.q[1] - lift; ok = !placed.some((r) => x - half < r[2] && x + half > r[0] && t - 3 < r[3] && b + 3 > r[1]); if (!ok) lift += 7; }
      if (!ok || p.q[1] - lift - p.h < 58 || x - half < 2 || x + half > vw - 2) { p.el.style.display = 'none'; return; }
      placed.push([x - half, p.q[1] - lift - p.h, x + half, p.q[1] - lift]);
      p.el.style.transform = `translate3d(${x.toFixed(1)}px,${(p.q[1] - lift).toFixed(1)}px,0)`; p.el.style.setProperty('--h', lift + 'px'); p.el.style.zIndex = 60 - Math.round(p.q[2]); p.el.classList.toggle('on', p.k === sel);
    });
  }
  function size() { if (!host) return; const r = host.getBoundingClientRect(); if (!r.width) return; vw = r.width; vh = r.height; const k = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75); if (cv) { cv.width = Math.round(vw * k); cv.height = Math.round(vh * k); if (gl) gl.viewport(0, 0, cv.width, cv.height); } if (!anim) cam = view(sel); if (line) line.svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`); ask(); }

  function mount(el, o) {
    unmount(); host = el; O = o || {}; (O.places || []).forEach((p) => { if (p.at) G.pt[p.k] = p.at; }); sel = O.view || null; drag = 0; anim = null;
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), mk = (c, w, op) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', c); p.setAttribute('stroke-width', w); p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('opacity', op); svg.appendChild(p); return p; };
    line = { svg, a: mk('#1B2B27', 6, .55), b: mk('#FFF3D8', 2.6, 1), raw: [] };
    const R = G.route.map((p) => xz(p[0], p[1])); R.forEach((p, i) => { if (i) { const q = R[i - 1], L = Math.hypot(p[0] - q[0], p[1] - q[1]), m = Math.ceil(L / 0.3); for (let j = 1; j <= m; j++) line.raw.push([q[0] + (p[0] - q[0]) * j / m, q[1] + (p[1] - q[1]) * j / m]); } });
    const box = document.createElement('div'); box.className = 'pins'; el.append(svg, box);
    pins = (O.places || []).filter((p) => G.pt[p.k]).map((p) => { const c = xz(G.pt[p.k][0], G.pt[p.k][1]), b = document.createElement(O.onPick ? 'button' : 'div'); b.className = 'pn'; if (O.onPick) { b.type = 'button'; b.addEventListener('click', () => O.onPick(p.k)); } b.innerHTML = `<span class="sg">${p.name}</span>`; box.appendChild(b); return { k: p.k, main: p.main ? 1 : 0, x: c[0], z: c[1], y: 0, el: b, w: 0, h: 0 }; });
    const ground = () => { line.pts = line.raw.map((p) => [p[0], hAt(p[0], p[1]) + 0.03, p[1]]); pins.forEach((p) => { p.y = hAt(p.x, p.z); }); };
    ground(); size(); ro = new ResizeObserver(size); ro.observe(el);
    if (failed) return;
    const go = () => { if (host !== el) return; boot().then(() => { if (host !== el) return; el.insertBefore(cv, svg); ground(); size(); el.classList.add('go'); if (O.intro && !still && !sel) { const b = view(null); anim = { a: { ...b, D: b.D * 1.16, y: b.y * 1.3, A: b.A - 0.1 }, b, up: 0, ms: 2400, dg: 0 }; } ask(); }).catch(() => {}); };
    if (O.now) go(); else (window.requestIdleCallback || ((f) => setTimeout(f, 500)))(go, { timeout: 1500 });
  }
  function fly(k) { if (!host) return; sel = k || null; const b = view(sel); if (still || !ready) { cam = b; drag = 0; ask(); return; } const dist = Math.hypot(cam.tx - b.tx, cam.tz - b.tz); anim = { a: cam, b, up: Math.min(6, dist * 0.16), ms: 1100 + Math.min(1100, dist * 40), dg: drag }; ask(); }
  function unmount() { if (ro) ro.disconnect(); ro = null; if (raf) cancelAnimationFrame(raf); raf = 0; if (host) { host.classList.remove('go'); host.querySelectorAll('svg,.pins').forEach((x) => x.remove()); if (cv && cv.parentNode === host) cv.remove(); } host = null; pins = []; line = null; anim = null; }
  return { mount, fly, unmount, get failed() { return failed; }, get ready() { return ready; } };
})();

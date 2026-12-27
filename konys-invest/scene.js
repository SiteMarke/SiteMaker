/* Konys Invest — рисунок участка в масштабе. Считается из данных объявления:
   площадь, назначение, угловой, первая линия, рельсы, вода. Горы на фоне — настоящий горизонт этого села. */
window.KScene = (function () {
  'use strict';
  const C = 0.866, f1 = (n) => (Math.round(n * 10) / 10);
  const rnd = (seed) => { let s = seed >>> 0 || 7; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const hash = (t) => { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const mix = (a, b, t) => { const p = (x) => [1, 3, 5].map((i) => parseInt(x.substr(i, 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

  function sides(area, use) { // м: стороны участка
    const A = Math.max(1, area) * 100;
    if (use === 'house') { const w = Math.sqrt(A / 1.5); return [w, A / w]; }
    const w = Math.sqrt(A / 1.5); return [w, A / w];
  }

  return function scene(o, opt) {
    opt = opt || {};
    const W = opt.w || 400, H = opt.h || 268, id = 's' + (hash((o.id || '') + (opt.k || '')) % 1e6).toString(36), night = !!opt.night;
    const use = o.use || 'lph', area = o.a2 && !opt.exact ? (o.a1 + o.a2) / 2 : (o.a1 || 6);
    const R = rnd(hash(o.id || use + area));
    let [w, l] = sides(area, use);
    const big = area >= 60, huge = area > 300;
    const road1 = o.line1 || o.corner || o.thru ? 1 : 0, road2 = o.corner ? 1 : 0, road0 = o.thru ? 1 : 0;
    // ширина плиты на экране
    const span = W * (opt.span || 0.70), s = span / ((w + l) * C), RW = Math.min(9, 26 / s) * 1.0;
    const x0 = W / 2 - (w - l) * C * s / 2, slabH = Math.max(13, W * 0.045);
    const topH = (w + l) * 0.5 * s, y0 = H - (opt.pad || H * 0.115) - slabH - topH;
    const P = (x, y, z) => [f1(x0 + (x - y) * C * s), f1(y0 + (x + y) * 0.5 * s - (z || 0) * s)];
    const pl = (pts, fill, ex) => `<path d="M${pts.map((p) => p.join(' ')).join('L')}Z" fill="${fill}"${ex || ''}/>`;
    const ln = (a, b, st, sw, ex) => `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${st}" stroke-width="${sw}" fill="none"${ex || ''}/>`;
    const out = [], obj = [];
    const add = (d, svg) => obj.push([d, svg]);

    /* ---- фон: небо и настоящий горизонт ---- */
    const sky = night ? ['#16303A', '#2B4A50'] : ['#BFDCE8', '#EEF5F3'];
    const sk = opt.sky, hz = H * (opt.hz || 0.47), k = H * 0.030;
    const defs = [`<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>`];
    out.push(`<rect width="${W}" height="${H}" fill="url(#${id}a)"/>`);
    if (sk) {
      const cols = night ? [['#8FA9B3', '#3F5F68'], ['#2F5257', '#2A4A4D'], ['#234544', '#1F3D3A']] : [['#FFFFFF', '#A9C6D3'], ['#86ACA9', '#A8C6BE'], ['#6B9F80', '#97BD9D']];
      [2, 1, 0].forEach((b, i) => {
        const a = sk[b], n = a.length, mx = Math.max(...a); if (mx < 0.35) return;
        const top = hz - mx * k * 1.05;
        defs.push(`<linearGradient id="${id}m${b}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(top)}" x2="0" y2="${f1(hz + 2)}"><stop offset="${b === 2 ? 0.18 : 0}" stop-color="${cols[i][0]}"/><stop offset="1" stop-color="${cols[i][1]}"/></linearGradient>`);
        // смотрим на юг: восток слева
        const pts = a.map((v, j) => [f1(j / (n - 1) * W), f1(hz - v * k)]);
        out.push(pl([[0, H], ...pts, [W, H]], `url(#${id}m${b})`));
        // у каждой вершины правая грань темнее
        let d = ''; const yb = b === 2 ? hz + 2 : hz + 6;
        for (let j = 1; j < n - 1; j++) if (a[j] > a[j - 1] && a[j] >= a[j + 1] && a[j] > mx * 0.45) {
          let e = j + 1; while (e < n - 1 && a[e + 1] < a[e]) e++;
          if (a[j] - a[e] < mx * 0.035) continue;
          const px = pts[j][0], py = pts[j][1], hgt = yb - py;
          d += `M${px} ${py}` + pts.slice(j + 1, e + 1).map((q) => 'L' + q.join(' ')).join('') + `L${f1(pts[e][0] + hgt * 0.10)} ${f1(pts[e][1] + hgt * 0.42)}L${f1(px + hgt * 0.20)} ${f1(py + hgt * 0.80)}L${f1(px + hgt * 0.05)} ${f1(py + hgt * 0.52)}L${f1(px + hgt * 0.11)} ${f1(py + hgt * 0.30)}Z`;
        }
        if (d) out.push(`<path d="${d}" fill="${night ? ['#1A3734', '#24484B', '#4A6C78'][b] : ['#5B8E72', '#729997', '#9DBCCB'][b]}" opacity="${b === 2 ? 0.8 : 0.5}"/>`);
      });
    }
    const gr = night ? ['#1E3A34', '#1A322E'] : ['#BCD6BC', '#DCEADD'];
    defs.push(`<linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gr[0]}"/><stop offset="1" stop-color="${gr[1]}"/></linearGradient>`);
    out.push(`<rect y="${f1(hz)}" width="${W}" height="${f1(H - hz)}" fill="url(#${id}g)"/>`);

    /* ---- плита земли ---- */
    const G = { lph: ['#93C47D', '#86B973'], izh: ['#93C47D', '#86B973'], sad: ['#8FC47A', '#82B86F'], house: ['#93C47D', '#86B973'], kh: ['#C9CB74', '#AEBB5C'], com: ['#BFD0B4', '#B2C6A7'], prom: ['#D3C9AE', '#C8BD9F'] }[use] || ['#93C47D', '#86B973'];
    const gt = night ? mix(G[0], '#123028', 0.45) : G[0], gs = night ? mix(G[1], '#123028', 0.45) : G[1];
    const X0 = 0, Y0 = road0 ? -RW : 0, XE = w + (road2 ? RW : 0), YE = l + (road1 ? RW : 0);
    const dn = (p, h) => [p[0], f1(p[1] + h)];
    const A = P(X0, YE), B = P(XE, YE), D = P(XE, Y0), T = P(0, 0);
    if (road0) out.push(pl([P(0, Y0), P(w, Y0), P(w, 0), P(0, 0)], night ? '#2A3535' : '#7C8585'), ln(P(0, -RW / 2), P(w, -RW / 2), '#F4F1E4', f1(Math.max(0.8, RW * s * 0.05)), ` stroke-dasharray="${f1(RW * s * 0.5)} ${f1(RW * s * 0.45)}" opacity=".85"`));
    defs.push(`<radialGradient id="${id}s"><stop offset=".45" stop-color="${night ? '#071512' : '#466B52'}" stop-opacity="${night ? 0.7 : 0.5}"/><stop offset="1" stop-color="${night ? '#071512' : '#466B52'}" stop-opacity="0"/></radialGradient>`);
    out.push(`<ellipse cx="${f1((A[0] + D[0]) / 2 + W * 0.02)}" cy="${f1((A[1] + D[1]) / 2 * 0.35 + (B[1] + slabH) * 0.65 - topH * 0.10)}" rx="${f1((D[0] - A[0]) * 0.60)}" ry="${f1(topH * 0.46 + slabH)}" fill="url(#${id}s)"/>`);
    const soil = night ? ['#3A2C20', '#5A4430', '#4C3928', '#2E2319'] : ['#5C4632', '#9A7650', '#7E5F41', '#483626'];
    const s1 = slabH * 0.30;
    out.push(pl([A, B, dn(B, slabH), dn(A, slabH)], soil[1]), pl([A, B, dn(B, s1), dn(A, s1)], soil[0]));
    out.push(pl([B, D, dn(D, slabH), dn(B, slabH)], soil[2]), pl([B, D, dn(D, s1), dn(B, s1)], soil[3]));
    // камешки в срезе
    let st = ''; const stones = Math.round(W / 26);
    for (let i = 0; i < stones; i++) { const L = i % 2, t = 0.05 + R() * 0.9, p = L ? [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t] : [B[0] + (D[0] - B[0]) * t, B[1] + (D[1] - B[1]) * t], q = slabH * (0.45 + R() * 0.4); st += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] + q)}" rx="${f1(1.3 + R() * 1.7)}" ry="${f1(0.8 + R() * 0.7)}" fill="${L ? mix(soil[1], '#D9C3A0', 0.45) : mix(soil[2], '#CDB48E', 0.4)}"/>`; }
    out.push(st);
    out.push(pl([T, P(w, 0), P(w, l), P(0, l)], gt));

    /* ---- поверхность ---- */
    if (use === 'kh') { // борозды
      const n = big ? 22 : 12; let a = '';
      for (let i = 0; i < n; i += 2) { const q = pl([P(w * i / n, 0), P(w * (i + 1) / n, 0), P(w * (i + 1) / n, l), P(w * i / n, l)], gs); a += q; }
      out.push(a);
    }
    // клетки: одна клетка — одна сотка (10×10 м)
    const step = 10; let g = '';
    for (let x = step; x < w - 0.5; x += step) { const a = P(x, 0), b = P(x, l); g += `M${a}L${b}`; }
    for (let y = step; y < l - 0.5; y += step) { const a = P(0, y), b = P(w, y); g += `M${a}L${b}`; }
    if (g) out.push(`<path d="${g}" stroke="${night ? '#BFE0C9' : '#FFFFFF'}" stroke-width="${huge ? 0.5 : big ? 0.7 : 1}" opacity="${huge ? 0.42 : 0.55}" fill="none"/>`);

    // дорога
    const asph = night ? '#2A3535' : '#7C8585', asl = night ? '#3A4746' : '#8B9494';
    if (road1) { out.push(pl([P(0, l), P(XE, l), P(XE, l + RW), P(0, l + RW)], asph)); out.push(ln(P(0, l + RW / 2), P(XE, l + RW / 2), '#F4F1E4', f1(Math.max(0.8, RW * s * 0.05)), ` stroke-dasharray="${f1(RW * s * 0.5)} ${f1(RW * s * 0.45)}" opacity=".9"`)); }
    if (road2) { out.push(pl([P(w, 0), P(w + RW, 0), P(w + RW, l + RW), P(w, l + RW)], asl)); out.push(ln(P(w + RW / 2, 0), P(w + RW / 2, l), '#F4F1E4', f1(Math.max(0.8, RW * s * 0.05)), ` stroke-dasharray="${f1(RW * s * 0.5)} ${f1(RW * s * 0.45)}" opacity=".85"`)); }
    if (o.water) { const c = night ? '#3E7C8C' : '#6FB9CF'; out.push(pl([P(0, l * 0.0), P(w * 0.10, 0), P(w * 0.07, l * 0.3), P(w * 0.12, l * 0.62), P(w * 0.08, l), P(0, l)], c)); }

    /* ---- предметы ---- */
    const sh = night ? '#0B1C18' : '#3E6B47';
    const shadow = (x, y, dx, dy, h) => { const q = h * 0.75; out.push(pl([P(x + dx, y), P(x + dx + q, y + q * 0.25), P(x + dx + q, y + dy + q * 0.25), P(x + dx, y + dy), P(x, y + dy)], sh, ' opacity=".28"')); };
    const box = (x, y, z, dx, dy, dz, c) => pl([P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], c[0]) + pl([P(x + dx, y + dy, z), P(x + dx, y, z), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz)], c[1]) + pl([P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], c[2]);
    const lit = (c) => night ? mix(c, '#0F2622', 0.42) : c;
    const glass = night ? '#FFD78A' : '#7FB0C2';
    // окно на грани +Y (слева) и +X (справа)
    const winY = (x, y, z, dx, dz, c) => pl([P(x, y, z), P(x + dx, y, z), P(x + dx, y, z + dz), P(x, y, z + dz)], c || glass);
    const winX = (x, y, z, dy, dz, c) => pl([P(x, y, z), P(x, y - dy, z), P(x, y - dy, z + dz), P(x, y, z + dz)], c || glass);
    const house = (x, y, dx, dy, hw, roof) => {
      const c = [lit('#FBF7EE'), lit('#DAD3C4'), '#fff'], h = hw || 3.4, rh = dx * 0.36, e = 0.7, rc = roof || '#B5563F';
      let q = box(x - 0.2, y - 0.2, 0, dx + 0.4, dy + 0.4, 0.5, [lit('#B9B2A4'), lit('#9B9486'), lit('#C9C2B4')]) + box(x, y, 0.5, dx, dy, h, c);
      const z = h + 0.5, mx = x + dx / 2;
      q += pl([P(x, y + dy, z), P(x + dx, y + dy, z), P(mx, y + dy, z + rh)], c[0]);                         // фронтон
      q += winY(x + dx * 0.14, y + dy, 1.5, dx * 0.22, 1.7) + winY(x + dx * 0.64, y + dy, 1.5, dx * 0.22, 1.7) + winY(x + dx * 0.43, y + dy, 0.5, dx * 0.14, 2.5, lit('#6E4A36')) + winY(x + dx * 0.44, y + dy, z + rh * 0.22, dx * 0.12, rh * 0.32);
      q += winX(x + dx, y + dy * 0.86, 1.5, dy * 0.2, 1.7) + winX(x + dx, y + dy * 0.52, 1.5, dy * 0.2, 1.7);
      q += pl([P(x - e, y - e, z - 0.35), P(mx, y - e, z + rh + 0.15), P(mx, y + dy + e, z + rh + 0.15), P(x - e, y + dy + e, z - 0.35)], lit(mix(rc, '#FFE9D6', 0.34))); // левый скат
      q += pl([P(x + dx + e, y - e, z - 0.35), P(x + dx + e, y + dy + e, z - 0.35), P(mx, y + dy + e, z + rh + 0.15), P(mx, y - e, z + rh + 0.15)], lit(rc)); // правый скат
      q += pl([P(x - e, y + dy + e, z - 0.35), P(mx, y + dy + e, z + rh + 0.15), P(mx, y + dy + e, z + rh - 0.35), P(x - e, y + dy + e, z - 0.85)], lit(mix(rc, '#FFFFFF', 0.25)));
      q += pl([P(x + dx + e, y + dy + e, z - 0.35), P(mx, y + dy + e, z + rh + 0.15), P(mx, y + dy + e, z + rh - 0.35), P(x + dx + e, y + dy + e, z - 0.85)], lit(mix(rc, '#FFFFFF', 0.12)));
      q += box(mx + dx * 0.12, y + dy * 0.28, z + rh * 0.45, 0.9, 0.9, rh * 0.75, [lit('#A9A294'), lit('#8B8577'), lit('#C2BBAD')]);
      return q;
    };
    const tree = (x, y, r, kind) => {
      const p = P(x, y, 0), q = P(x, y, r * 1.9), rr = r * s, tr = Math.max(0.8, rr * 0.16);
      const c = kind === 'fir' ? [lit('#2F6B52'), lit('#24564A')] : kind === 'apple' ? [lit('#5DA255'), lit('#4A8B49')] : [lit('#6FB061'), lit('#569950')];
      let t = `<ellipse cx="${f1(p[0] + rr * 0.55)}" cy="${f1(p[1] + rr * 0.1)}" rx="${f1(rr * 1.05)}" ry="${f1(rr * 0.42)}" fill="${sh}" opacity=".25"/>`;
      if (kind === 'fir') { const hh = r * 4.4, a = P(x, y, hh), w1 = rr * 0.95; t += `<path d="M${a[0]} ${a[1]}L${f1(p[0] - w1)} ${f1(p[1] - rr * 0.35)}L${p[0]} ${f1(p[1] - rr * 0.02)}Z" fill="${c[0]}"/><path d="M${a[0]} ${a[1]}L${f1(p[0] + w1)} ${f1(p[1] - rr * 0.35)}L${p[0]} ${f1(p[1] - rr * 0.02)}Z" fill="${c[1]}"/>`; return t; }
      t += ln(p, q, lit('#7A5A3E'), f1(tr)) + `<circle cx="${q[0]}" cy="${q[1]}" r="${f1(rr)}" fill="${c[1]}"/><circle cx="${f1(q[0] - rr * 0.22)}" cy="${f1(q[1] - rr * 0.2)}" r="${f1(rr * 0.76)}" fill="${c[0]}"/>`;
      if (kind === 'apple' && rr > 3.2) for (let i = 0; i < 5; i++) t += `<circle cx="${f1(q[0] + (R() - 0.55) * rr * 1.3)}" cy="${f1(q[1] + (R() - 0.45) * rr * 1.2)}" r="${f1(Math.max(0.8, rr * 0.13))}" fill="${lit('#D5432F')}"/>`;
      return t;
    };
    const car = (x, y, c, dir) => { const a = dir ? 4.3 : 1.8, b = dir ? 1.8 : 4.3; return box(x, y, 0.35, a, b, 0.8, [lit(c), lit(mix(c, '#000000', 0.18)), lit(mix(c, '#FFFFFF', 0.2))]) + box(x + (dir ? 1.0 : 0.15), y + (dir ? 0.15 : 1.0), 1.15, dir ? 2.2 : 1.5, dir ? 1.5 : 2.2, 0.65, [glass, mix(glass, '#24404A', 0.3), lit(mix(c, '#FFFFFF', 0.3))]); };
    const pole = (x, y, h) => ln(P(x, y, 0), P(x, y, h), lit('#7A7368'), f1(Math.max(0.9, 0.3 * s))) + ln(P(x - 1.1, y, h - 0.8), P(x + 1.1, y, h - 0.8), lit('#7A7368'), f1(Math.max(0.8, 0.2 * s)));
    const hangar = (x, y, dx, dy, h, c) => { // склад с арочной крышей вдоль Y
      const n = 8, a = []; for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; a.push([x + dx / 2 - Math.cos(t) * dx / 2, h * 0.55 + Math.sin(t) * h * 0.45]); }
      let q = pl([P(x, y + dy, 0), P(x + dx, y + dy, 0), ...a.slice().reverse().map((p) => P(p[0], y + dy, p[1]))], lit('#EEF1EE'));
      for (let i = 0; i < n; i++) { const m = a[i], e = a[i + 1], tt = i / (n - 1); q += pl([P(m[0], y, m[1]), P(e[0], y, e[1]), P(e[0], y + dy, e[1]), P(m[0], y + dy, m[1])], lit(mix(mix(c, '#FFFFFF', 0.42), mix(c, '#0B2A22', 0.18), tt))); }
      q += pl([P(x + dx, y + dy, 0), P(x + dx, y, 0), P(x + dx, y, h * 0.55), P(x + dx, y + dy, h * 0.55)], lit(mix(c, '#0B2A22', 0.25)));
      q += winY(x + dx * 0.30, y + dy, 0, dx * 0.40, h * 0.56, lit('#5D6F6B')) + winY(x + dx * 0.33, y + dy, h * 0.14, dx * 0.34, h * 0.03, lit('#8CA09B')) + winY(x + dx * 0.33, y + dy, h * 0.28, dx * 0.34, h * 0.03, lit('#8CA09B')) + winY(x + dx * 0.33, y + dy, h * 0.42, dx * 0.34, h * 0.03, lit('#8CA09B'));
      return q;
    };
    const truck = (x, y, c) => box(x, y, 0.8, 2.6, 8.5, 2.9, [lit('#F7F5EF'), lit('#D5D2C8'), lit('#FFFFFF')]) + box(x + 0.1, y + 8.8, 0.6, 2.4, 2.3, 2.4, [lit(c), lit(mix(c, '#000000', 0.2)), lit(mix(c, '#FFFFFF', 0.2))]) + winY(x + 0.35, y + 11.1, 1.8, 1.7, 0.9);

    const G1 = '#3F8F6B', roof = ['#B5563F', '#8E4A3B', '#4D7A6C', '#C06A45'][hash(o.id || '') % 4];
    if (use === 'lph' || use === 'izh' || use === 'sad' || use === 'house') {
      const hx = w * 0.5 - 4.6, hy = l * 0.36 - 5.2, dx = use === 'sad' ? 7 : 9.2, dy = use === 'house' ? 13.5 : use === 'sad' ? 7 : 10.4;
      const x = Math.max(1.5, Math.min(w - dx - 1.5, hx)), y = Math.max(1.5, hy);
      shadow(x, y, dx, dy, 5);
      add(x + y + dx, house(x, y, dx, dy, use === 'house' ? 6.2 : 3.4, roof));
      const kind = o.fir ? 'fir' : o.apple ? 'apple' : '';
      const spots = [[1.8, 1.8], [w - 1.8, 1.8], [1.8, l * 0.34], [1.9, l * 0.62], [1.9, l - 2.2], [w - 1.9, l * 0.3]];
      spots.forEach((p, i) => { if (i === 5 && w < 18) return; const r = 1.45 + R() * 0.6; add(p[0] + p[1], tree(p[0] + (R() - 0.5) * 0.8, p[1] + (R() - 0.5) * 0.8, r, i % 3 === 1 ? 'fir' : kind)); });
      // грядки
      const bx = w * 0.16, by = l * 0.70, bw = Math.min(9, w * 0.42); let bd = '';
      for (let i = 0; i < 4; i++) bd += pl([P(bx, by + i * 1.7), P(bx + bw, by + i * 1.7), P(bx + bw, by + i * 1.7 + 0.95), P(bx, by + i * 1.7 + 0.95)], lit('#7A5B3D')) + Array.from({ length: 6 }, (_, j) => { const p = P(bx + 0.7 + j * (bw - 1.2) / 5, by + i * 1.7 + 0.45, 0.25); return `<circle cx="${p[0]}" cy="${p[1]}" r="${f1(Math.max(0.8, 0.42 * s))}" fill="${lit('#5FA651')}"/>`; }).join('');
      out.push(bd);
      const dr = Math.min(3.4, w * 0.18); out.push(pl([P(w - 1.2 - dr, y + dy * 0.9), P(w - 1.2, y + dy * 0.9), P(w - 1.2, l), P(w - 1.2 - dr, l)], lit('#D8D2C2')));
      add(w - 2 + l * 0.78, car(w - 1.2 - dr / 2 - 0.9, l * 0.74, ['#F4F4F2', '#3F6E8C', '#B5563F'][hash(o.id || 'x') % 3], 0));
      if (o.util) { add(-2, pole(0.4, 0.4, 7.5)); add(w - 1, pole(w - 0.4, 0.4, 7.5)); const a = P(0.4, 0.4, 7), b = P(w - 0.4, 0.4, 7); add(w, `<path d="M${a}Q${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 + 5)} ${b}" stroke="${lit('#6B6459')}" stroke-width=".9" fill="none"/>`); }
    }
    if (use === 'kh') {
      const m = Math.max(1, Math.min(2.4, 46 / (w + l) * 1.6)); // техника крупнее на больших полях, чтобы читалась
      const n = 7; for (let i = 0; i < n; i++) add(i * w / n - 50, tree((i + 0.5) * w / n, -0.0 + 2.2 * m, (2.1 + R() * 0.8) * m, i % 3 ? '' : 'fir'));
      const x = w * 0.55, y = l * 0.52, q = m;
      add(x + y, box(x, y, 0.9 * q, 2.0 * q, 3.4 * q, 1.2 * q, [lit('#C2452F'), lit('#97331F'), lit('#D8604A')]) + box(x + 0.1 * q, y + 0.2 * q, 2.1 * q, 1.8 * q, 1.6 * q, 1.4 * q, [glass, mix(glass, '#24404A', 0.3), lit('#C2452F')]) + [[0, 0.8, 1.0], [0, 3.0, 0.65]].map((t) => { const p = P(x + 2.0 * q, y + t[1] * q, t[2] * q), r = t[2] * q * s; return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="${f1(r * 0.72)}" ry="${f1(r)}" fill="#2B2B29"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="${f1(r * 0.3)}" ry="${f1(r * 0.42)}" fill="#E2C34A"/>`; }).join(''));
      for (let i = 0; i < 4; i++) { const hx = w * (0.18 + 0.2 * (i % 2)), hy = l * (0.62 + 0.14 * (i >> 1)); add(hx + hy, box(hx, hy, 0, 2.6 * q, 1.5 * q, 1.4 * q, [lit('#E5C770'), lit('#C4A54E'), lit('#F0D88C')])); }
    }
    if (use === 'com') {
      const q = big ? Math.min(2.7, w / 23) : Math.min(1.15, w / 26 + 0.25), dx = Math.min(w * 0.74, 17 * q), dy = Math.min(l * 0.38, 10 * q), h = (big ? 3.4 : 4.6) * q, x = (w - dx) / 2, y = l * 0.14;
      out.push(pl([P(w * 0.06, y + dy), P(w * 0.94, y + dy), P(w * 0.94, l), P(w * 0.06, l)], lit('#CBCFCA')));
      let mk = ''; const nb = Math.max(3, Math.floor(w * 0.88 / 2.9)); if (nb < 26) for (let i = 0; i <= nb; i++) { const xx = w * 0.06 + w * 0.88 * i / nb; mk += `M${P(xx, l * 0.76)}L${P(xx, l * 0.93)}`; } out.push(`<path d="${mk}" stroke="#fff" stroke-width="1" opacity=".8" fill="none"/>`);
      shadow(x, y, dx, dy, h);
      let q1 = box(x, y, 0, dx, dy, h, [lit('#F6F1E6'), lit('#D6CFBF'), lit('#E9E3D5')]);
      q1 += winY(x + dx * 0.05, y + dy, 0.4, dx * 0.38, h * 0.52) + winY(x + dx * 0.57, y + dy, 0.4, dx * 0.38, h * 0.52) + winY(x + dx * 0.46, y + dy, 0, dx * 0.08, h * 0.56, lit('#5C4031'));
      const aw = 1.5 * q, za = h * 0.66, stp = 8; for (let i = 0; i < stp; i++) q1 += pl([P(x + dx * i / stp, y + dy, za), P(x + dx * (i + 1) / stp, y + dy, za), P(x + dx * (i + 1) / stp, y + dy + aw, za - h * 0.13), P(x + dx * i / stp, y + dy + aw, za - h * 0.13)], i % 2 ? lit('#FFFFFF') : lit(G1));
      q1 += winY(x + dx * 0.2, y + dy, h * 0.74, dx * 0.6, h * 0.17, lit('#1E4A3E'));
      q1 += winX(x + dx, y + dy * 0.85, h * 0.3, dy * 0.28, h * 0.32) + winX(x + dx, y + dy * 0.45, h * 0.3, dy * 0.28, h * 0.32);
      add(x + y + dx, q1);
      const nc = Math.min(4, Math.max(2, Math.floor(w / 7))); for (let i = 0; i < nc; i++) add(w * (0.14 + 0.72 * i / nc) + l * 0.8, car(w * (0.12 + 0.76 * i / nc), l * 0.77, ['#F4F4F2', '#3F6E8C', '#B5563F', '#2F3B3A'][i % 4], 0));
      [[0.03, 0.05], [0.97, 0.05], [0.03, 0.45]].forEach((p) => add(w * p[0] + l * p[1], tree(w * p[0], l * p[1], 1.7 * q, '')));
    }
    if (use === 'prom') {
      const q = Math.max(1, Math.min(6, Math.sqrt(w * l) / 62));
      const dx = 15 * q, dy = 27 * q, h = 9 * q, x = w * 0.13, y = l * 0.12;
      shadow(x, y, dx, dy, h * 0.6); add(x + y + dx, hangar(x, y, dx, dy, h, G1));
      if (w > dx * 2 + w * 0.22) { const x2 = x + dx + w * 0.1; shadow(x2, y, dx, dy * 0.8, h * 0.6); add(x2 + y + dx, hangar(x2, y, dx, dy * 0.8, h * 0.9, '#5B7F92')); }
      out.push(pl([P(w * 0.06, l * 0.58), P(w * 0.94, l * 0.58), P(w * 0.94, l), P(w * 0.06, l)], lit('#C3BCA6'), ' opacity=".7"'));
      const tq = q; const T2 = (x, y, c) => { const S0 = s; return box(x, y, 0.8 * tq, 2.6 * tq, 8.5 * tq, 2.9 * tq, [lit('#F7F5EF'), lit('#D5D2C8'), lit('#FFFFFF')]) + box(x + 0.1 * tq, y + 8.8 * tq, 0.6 * tq, 2.4 * tq, 2.3 * tq, 2.4 * tq, [lit(c), lit(mix(c, '#000000', 0.2)), lit(mix(c, '#FFFFFF', 0.2))]) + winY(x + 0.35 * tq, y + 11.1 * tq, 1.8 * tq, 1.7 * tq, 0.9 * tq); };
      add(w * 0.3 + l * 0.75, T2(w * 0.24, l * 0.66, '#C2452F')); if (w > 60) add(w * 0.62 + l * 0.78, T2(w * 0.56, l * 0.64, '#3F6E8C'));
      const cc = ['#C2452F', '#3F6E8C', '#D79A35', '#3F8F6B']; for (let i = 0; i < 5; i++) { const a = w * 0.78, b = l * (0.60 + (i % 3) * 0.075), z = i > 2 ? 2.6 * q : 0; add(a + b + z, box(a, b, z, 6 * q, 2.4 * q, 2.6 * q, [lit(cc[i % 4]), lit(mix(cc[i % 4], '#000000', 0.22)), lit(mix(cc[i % 4], '#FFFFFF', 0.18))])); }
      if (o.rail) { // рельсы по левому краю
        const y1 = -0, xa = w * 0.0, rw = 4.2 * q; let t = ''; const n = Math.min(60, Math.round(l / (1.9 * q)));
        for (let i = 0; i < n; i++) t += `M${P(w - 0.5 * q, l * (i + 0.5) / n)}L${P(w - rw, l * (i + 0.5) / n)}`;
        out.push(pl([P(w, 0), P(w, l), P(w - rw - q * 0.4, l), P(w - rw - q * 0.4, 0)], lit('#A79E8A')) + `<path d="${t}" stroke="${lit('#6B5138')}" stroke-width="${f1(Math.max(0.9, 0.5 * q * s))}" fill="none"/><path d="M${P(w - rw * 0.3, 0)}L${P(w - rw * 0.3, l)}M${P(w - rw * 0.78, 0)}L${P(w - rw * 0.78, l)}" stroke="${lit('#4C5450')}" stroke-width="${f1(Math.max(1, 0.3 * q * s))}" fill="none"/>`);
      }
    }
    obj.sort((a, b) => a[0] - b[0]); 
    /* ---- граница участка: светящийся контур и межевые знаки ---- */
    const bd = [T, P(w, 0), P(w, l), P(0, l)], bp = 'M' + bd.map((p) => p.join(' ')).join('L') + 'Z';
    out.push(`<path d="${bp}" fill="none" stroke="#FFC873" stroke-width="5" opacity=".38" stroke-linejoin="round"/><path d="${bp}" fill="none" stroke="#FFE2AE" stroke-width="1.8" stroke-linejoin="round"/>`);
    if (o.closed) { // забор закрытого городка: сзади до предметов, спереди после
      const fh = Math.max(1.5, 5 / s), fc = lit('#F4F1EA'), fd = lit('#C9C3B4'), rail = (a, b, n) => { let t = ''; for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; t += `M${P(x, y, 0)}L${P(x, y, fh)}`; } return `<path d="${t}M${P(a[0], a[1], fh * 0.92)}L${P(b[0], b[1], fh * 0.92)}M${P(a[0], a[1], fh * 0.45)}L${P(b[0], b[1], fh * 0.45)}" stroke="${fc}" stroke-width="1.1" fill="none"/>`; };
      const n = 14; out.push(rail([0, 0], [w, 0], n), rail([0, 0], [0, l], Math.round(n * 1.4)), ...obj.map((x) => x[1]), rail([w, 0], [w, l], Math.round(n * 1.4)), rail([0, l], [w * 0.62, l], 9), rail([w * 0.9, l], [w, l], 2));
    } else out.push(...obj.map((x) => x[1]));
    if (opt.dims) {
      const t = (a, b, txt, side) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; return `<text x="${f1(mx)}" y="${f1(my)}" transform="rotate(${f1(an)} ${f1(mx)} ${f1(my)})" dy="${side}" text-anchor="middle" class="sc-d">${txt}</text>`; };
      const off = slabH + (opt.dimOff || 14);
      out.push(t(dn(A, off), dn(B, off), '≈ ' + Math.round(w) + ' м', 0), t(dn(B, off), dn(D, off), '≈ ' + Math.round(l) + ' м', 0));
    }
    return `<svg class="sc" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>${defs.join('')}</defs>${out.join('')}</svg>`;
  };
})();

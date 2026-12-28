/* Домострой.kz: рисунок объекта, когда нет фото. У дома настоящее число этажей, нужный этаж светится. */
window.DSFacade = (o, label) => {
  'use strict';
  const k = o.k || 'flat', st = (a, b, c, d, w) => `<path d="M${(+a).toFixed(1)} ${(+b).toFixed(1)}L${(+c).toFixed(1)} ${(+d).toFixed(1)}" stroke="url(#fg)" stroke-width="${w}"/>`; let s = '';
  if (k === 'house') {
    const n = Math.min(3, o.fls || 1), h = 54, w = 190, x = 105, y = 262 - n * h; for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) s += `<rect x="${x + 18 + c * 42}" y="${y + i * h + 15}" width="26" height="26" fill="${(i + c) % 3 ? '#59676B' : '#F2D28A'}"/>`;
    s += st(x, 268, x, y - 6, 6) + st(x + w, 268, x + w, y - 6, 6) + st(x - 24, y + 6, x + w / 2 + 7, y - 66, 6) + st(x + w + 24, y + 6, x + w / 2 - 7, y - 66, 6) + st(x - 8, y, x + w + 8, y, 5);
  } else if (k === 'land') s += st(70, 236, 150, 96, 6) + st(150, 96, 330, 112, 6) + st(330, 112, 306, 250, 6) + st(306, 250, 70, 236, 6);
  else {
    const n = Math.min(26, o.fls || 9), f = o.fl && o.fl <= n ? +o.fl : 0, h = Math.min(20, 196 / n), cw = 8, w = Math.max(96, Math.min(190, 1500 / n)), x = (400 - w) / 2, y0 = 262 - h * n, u = (w - 18) / cw;
    for (let i = 1; i <= n; i++) for (let c = 0; c < cw; c++) s += `<rect x="${(x + 9 + c * u + u * 0.18).toFixed(1)}" y="${(262 - h * i + h * 0.24).toFixed(1)}" width="${(u * 0.64).toFixed(1)}" height="${(h * 0.52).toFixed(1)}" fill="${i === f ? '#F2D28A' : '#59676B'}"/>`;
    s += st(x, 268, x, y0 - 12, 6) + st(x + w, 268, x + w, y0 - 12, 6) + st(x - 12, y0 - 6, x + w + 12, y0 - 6, 6) + (f ? st(x + w + 8, 262 - h * (f - 0.5), 392, 262 - h * (f - 0.5), 3) : '');
  }
  return `<svg class="fc" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label || ''}"><defs><linearGradient id="fg" x1="0" y1="0" x2="400" y2="300" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#96702F"/><stop offset=".45" stop-color="#F0D79C"/><stop offset="1" stop-color="#AE863D"/></linearGradient></defs><rect width="400" height="300" fill="#414C4F"/>${s}${k === 'land' ? '' : st(18, 265, 382, 265, 6)}</svg>`;
};

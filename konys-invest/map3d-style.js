/* Konys Invest — оформление 3D-карты: день и ночь, основы «Рельеф», «Схема», «Спутник». Данные: свои тайлы из OpenStreetMap, Sentinel-2 и AWS Terrain Tiles. */
window.KMapStyle = function (o) {
  'use strict';
  const N = o.night, B = o.base || 'relief', ru = o.lang === 'ru', src = o.src, plan = B === 'plan', sat = B === 'sat';
  const nm = ru ? ['coalesce', ['get', 'r'], ['get', 'n'], ['get', 'k']] : ['coalesce', ['get', 'k'], ['get', 'n'], ['get', 'r']];
  const C = N ? {
    bg: '#0E211C', res: '#15302A', com: '#1B352D', ind: '#182D28', park: '#17402F', wood: '#143A2B', grass: '#173A2C', farm: '#15332A', orch: '#17392B', dacha: '#17342B', con: '#1B302A', edu: '#24382B', med: '#30302D', pitch: '#1C4A36', stad: '#1B4333', cem: '#15332A', plaza: '#1F3A32', aero: '#142A26', apron: '#1E3630', sand: '#2A3A2E',
    water: '#0F4152', wline: '#17566B', case: '#0B1B17', r5: '#6E6A4C', r4: '#A08650', r3: '#D09A4A', r2: '#F0AE50', r1: '#FFCB78', rail: '#4D6B62', path: '#33524A', run: '#38544C',
    b0: '#35574C', b1: '#46695D', b2: '#6B8F80', roofs: ['#4A4038', '#35514C', '#3A5146', '#4A4A3C'], t: '#E9F2EE', t2: '#B7CDC4', th: '#0B1B17', tw: '#8FD0E2', tp: '#9BD3B0', adm: '#FFB547',
  } : {
    bg: '#DFE8DA', res: '#ECE8DC', com: '#F1E5D3', ind: '#E2DFD8', park: '#B7DBA2', wood: '#A8CE97', grass: '#C7E0B0', farm: '#DCE3BE', orch: '#C3DDA5', dacha: '#D7E2BC', con: '#E6DDCB', edu: '#F2E6C4', med: '#F5DAD5', pitch: '#97CF9C', stad: '#AFD9A8', cem: '#C4D8B8', plaza: '#F2EEE4', aero: '#E4E6DC', apron: '#D5D8D0', sand: '#EADFBE',
    water: '#7CC3D6', wline: '#6DB8CE', case: '#BFC7B8', r5: '#FFFFFF', r4: '#FFFFFF', r3: '#FFF0C9', r2: '#FFDD93', r1: '#FFC25A', rail: '#8C9790', path: '#E8E3D4', run: '#F4F4EE',
    b0: '#F7F2E7', b1: '#F0EDE3', b2: '#E9EFED', roofs: ['#C98F74', '#A9B7B8', '#B7A58E', '#9DB08F'], t: '#14322B', t2: '#46605A', th: '#FFFFFF', tw: '#1C6F88', tp: '#2F6B3C', adm: '#A9472F',
  };
  const Z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], X = (b, ...a) => ['interpolate', ['exponential', b], ['zoom'], ...a];
  const near = plan ? 1 : sat ? 0 : null; // непрозрачность «схемы» поверх снимка
  const fade = (lo, hi) => (near != null ? (near ? hi : 0) : Z(12.6, lo, 15, hi));
  const hide = o.hide && o.hide.length ? ['!', ['any', ['in', ['coalesce', ['get', 'n'], ''], ['literal', o.hide]], ['in', ['coalesce', ['get', 'r'], ''], ['literal', o.hide]]]] : true;
  const cls = (...c) => ['in', ['get', 'c'], ['literal', c]];
  const F = { b: ['FX', 'Fira Sans Extra Condensed', 'Arial Narrow', 'sans-serif'], t: ['Golos', 'Arial', 'sans-serif'] };
  const rw = { 1: [1.25, 7, .7, 10, 1.6, 13, 4.2, 15, 11, 17, 30], 2: [1.3, 8, .5, 10, 1.1, 13, 3.2, 15, 9.5, 17, 27], 3: [1.35, 9, .4, 11, .9, 13, 2.4, 15, 8, 17, 24], 4: [1.4, 10, .3, 12, .8, 13, 1.7, 15, 6.4, 17, 20], 5: [1.5, 12, .35, 13, .8, 15, 4.4, 17, 15], 6: [1.5, 13.5, .3, 15, 2, 17, 7.5] };
  const w = (k, add) => { const [b, ...a] = rw[k]; return X(b, ...a.map((v, i) => (i % 2 ? +(v + (add ? Math.max(.5, v * .22) + .5 : 0)).toFixed(2) : v))); };
  const L = [], add = (id, type, source, sl, x) => L.push({ id, type, ...(source ? { source } : {}), ...(sl ? { 'source-layer': sl } : {}), ...x });
  add('bg', 'background', null, null, { paint: { 'background-color': C.bg } });
  if (!plan) {
    const p = N ? { 'raster-brightness-max': .47, 'raster-saturation': -.5, 'raster-contrast': .1, 'raster-hue-rotate': 14 } : { 'raster-brightness-min': .03 };
    const op = sat ? 1 : Z(13.4, 1, 16, .72);
    add('sat', 'raster', 'sat', null, { paint: { ...p, 'raster-opacity': op, 'raster-fade-duration': 200 } });
    add('sat13', 'raster', 'sat13', null, { minzoom: 11.6, paint: { ...p, 'raster-opacity': op, 'raster-fade-duration': 200 } });
  }
  add('land', 'fill', 'v', 'l', { filter: cls('res', 'com', 'ind', 'farm', 'con', 'dacha', 'aero'), paint: { 'fill-color': ['match', ['get', 'c'], ...['res', 'com', 'ind', 'farm', 'con', 'dacha', 'aero'].flatMap((k) => [k, C[k]]), C.res], 'fill-opacity': fade(0, plan ? 1 : .62), 'fill-antialias': false } });
  add('green', 'fill', 'v', 'l', { filter: cls('park', 'wood', 'grass', 'orch', 'cem', 'edu', 'med', 'stad', 'sand', 'plaza', 'apron'), paint: { 'fill-color': ['match', ['get', 'c'], ...['park', 'wood', 'grass', 'orch', 'cem', 'edu', 'med', 'stad', 'sand', 'plaza', 'apron'].flatMap((k) => [k, C[k]]), C.grass], 'fill-opacity': plan ? 1 : sat ? 0 : Z(12.6, 0, 15, ['match', ['get', 'c'], ['wood', 'grass', 'orch'], .16, .72]), 'fill-antialias': false } });
  if (plan) add('hill', 'hillshade', 'dem2', null, { paint: { 'hillshade-exaggeration': .42, 'hillshade-shadow-color': N ? '#050E0B' : '#5F7F6E', 'hillshade-highlight-color': N ? '#2F5A4B' : '#FFFFFF', 'hillshade-accent-color': N ? '#0B1B17' : '#8FAE9A', 'hillshade-illumination-direction': 320 } });
  add('pitch', 'fill', 'v', 'l', { minzoom: 13, filter: cls('pitch'), paint: { 'fill-color': C.pitch, 'fill-opacity': fade(0, .9) } });
  add('water', 'fill', 'v', 'w', { paint: { 'fill-color': C.water, 'fill-opacity': plan ? 1 : sat ? .25 : Z(9, .35, 14, .9) } });
  add('wline', 'line', 'v', 's', { minzoom: 10, paint: { 'line-color': C.wline, 'line-opacity': sat ? .5 : .85, 'line-width': X(1.5, 10, ['match', ['get', 'c'], 1, .8, .3], 14, ['match', ['get', 'c'], 1, 2.6, 2, 1.8, 1], 17, ['match', ['get', 'c'], 1, 11, 2, 7, 3]) }, layout: { 'line-cap': 'round' } });
  // границы: районы города и сёла (данные из geo-слоя сайта)
  add('vil', 'fill', 'adm', null, { filter: ['==', ['get', 't'], 'v'], paint: { 'fill-color': ['coalesce', ['get', 'col'], '#FFB547'], 'fill-opacity': Z(...[10, 1, 13, .8, 15, .3].map((v, i) => (i % 2 ? ['case', ['boolean', ['feature-state', 'on'], false], (N ? .4 : .46) * v, ['boolean', ['global-state', 'price'], false], (N ? .34 : .44) * v, 0] : v))) } });
  add('admd', 'line', 'adm', null, { filter: ['==', ['get', 't'], 'd'], paint: { 'line-color': N ? '#FFD69A' : '#FFFFFF', 'line-width': Z(9, 1, 13, 2.4), 'line-opacity': Z(...[9, .55, 12, .85, 14.5, .35].map((v, i) => (i % 2 ? ['case', ['boolean', ['global-state', 'dist'], true], v, 0] : v))), 'line-dasharray': [2.4, 1.6] } });
  // дороги
  const col = (k) => ({ 1: C.r1, 2: C.r2, 3: C.r3, 4: C.r4, 5: C.r5, 6: C.r5 }[k]), up = ['!', ['has', 't']], rl = { 'line-cap': 'round', 'line-join': 'round' };
  const ro = sat ? .8 : 1, ks = [6, 5, 4, 3, 2, 1], mz = { 6: 14, 5: 12, 4: 10, 3: 9, 2: 7, 1: 6 };
  add('path', 'line', 'v', 'r', { minzoom: 14, filter: cls(7, 8, 9), paint: { 'line-color': C.path, 'line-width': X(1.5, 14, .6, 17, 3), 'line-dasharray': [2, 1.4], 'line-opacity': sat ? .4 : .8 }, layout: { 'line-join': 'round' } });
  add('rail', 'line', 'v', 'r', { minzoom: 10, filter: ['all', cls(20, 21), up], paint: { 'line-color': C.rail, 'line-width': X(1.4, 10, .5, 14, 1.4, 17, 4), 'line-opacity': .85 } });
  add('rail2', 'line', 'v', 'r', { minzoom: 13, filter: ['all', cls(20), up], paint: { 'line-color': C.rail, 'line-width': X(1.4, 13, 3, 17, 11), 'line-dasharray': [.22, 1.6], 'line-opacity': .85 } });
  add('metro', 'line', 'v', 'r', { minzoom: 11, filter: cls(21), paint: { 'line-color': N ? '#FF8A6B' : '#D2432E', 'line-width': X(1.4, 11, 1.4, 14, 2.6, 17, 5), 'line-dasharray': [2.4, 1.1], 'line-opacity': .75 } });
  ks.forEach((k) => add('rc' + k, 'line', 'v', 'r', { minzoom: Math.max(mz[k], k > 4 ? 13 : 11), filter: ['all', cls(k), up], layout: rl, paint: { 'line-color': C.case, 'line-width': w(k, 1), 'line-opacity': sat ? .45 : .95 } }));
  if (N) [3, 2, 1].forEach((k) => add('rg' + k, 'line', 'v', 'r', { minzoom: 8, filter: ['all', cls(k), up], paint: { 'line-color': '#FF9D2E', 'line-width': X(1.4, 8, 3, 12, 10, 15, 30), 'line-blur': X(1.4, 8, 3, 12, 9, 15, 26), 'line-opacity': Z(8, .28, 13, .34, 16, .16) } }));
  ks.forEach((k) => add('r' + k, 'line', 'v', 'r', { minzoom: mz[k], filter: ['all', cls(k), up], layout: rl, paint: { 'line-color': col(k), 'line-width': w(k), 'line-opacity': k > 4 && !plan ? Z(12, .35, 14, ro) : k === 4 && !plan ? Z(10, .4, 12.5, ro) : ro } }));
  add('tun', 'line', 'v', 'r', { minzoom: 12, filter: ['all', cls(1, 2, 3, 4), ['has', 't']], paint: { 'line-color': C.r3, 'line-width': X(1.4, 12, 1, 17, 14), 'line-opacity': .4, 'line-dasharray': [1, .6] } });
  add('runway', 'line', 'v', 'r', { minzoom: 10, filter: cls(30, 31), paint: { 'line-color': C.run, 'line-width': X(1.7, 10, ['match', ['get', 'c'], 30, 1.4, .4], 15, ['match', ['get', 'c'], 30, 22, 7]) } });
  add('cable', 'line', 'v', 'r', { minzoom: 12, filter: cls(22), paint: { 'line-color': C.adm, 'line-width': 1.6, 'line-dasharray': [4, 1.4] } });
  add('vil2', 'line', 'adm', null, { filter: ['==', ['get', 't'], 'v'], layout: { 'line-join': 'round' }, paint: { 'line-color': '#FFB547', 'line-width': ['case', ['boolean', ['feature-state', 'on'], false], 3.4, 1.8], 'line-opacity': ['case', ['boolean', ['feature-state', 'on'], false], 1, ['boolean', ['global-state', 'price'], false], .8, 0] } });
  // маршрут, измерения, участки
  add('rt0', 'line', 'rt', null, { layout: rl, paint: { 'line-color': N ? '#0B1B17' : '#12302A', 'line-width': X(1.4, 9, 5, 13, 9, 16, 17), 'line-opacity': .8 } });
  add('rt1', 'line', 'rt', null, { layout: rl, paint: { 'line-color': '#FFB547', 'line-width': X(1.4, 9, 2.6, 13, 5.4, 16, 11) } });
  add('ms0', 'fill', 'ms', null, { filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': '#FFB547', 'fill-opacity': .32 } });
  add('ms1', 'line', 'ms', null, { filter: ['!=', ['geometry-type'], 'Point'], layout: rl, paint: { 'line-color': '#FF9A1F', 'line-width': 3.2 } });
  // дома
  const low = ['<', ['get', 'h'], 9.5];
  add('bld', 'fill-extrusion', 'v', 'b', { minzoom: 11.3, layout: { visibility: o.no3d ? 'none' : 'visible' }, paint: { 'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'h'], 4, C.b0, 18, C.b1, 60, C.b2], 'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 11.3, ['*', ['get', 'h'], 1.5], 13.4, ['get', 'h']], 'fill-extrusion-base': ['coalesce', ['get', 'm'], 0], 'fill-extrusion-opacity': 1, 'fill-extrusion-vertical-gradient': true } });
  add('roof', 'fill-extrusion', 'v', 'b', { minzoom: 14.6, filter: ['all', low, ['>', ['get', 'h'], 3.6]], layout: { visibility: o.no3d ? 'none' : 'visible' }, paint: { 'fill-extrusion-color': ['match', ['%', ['round', ['*', ['get', 'h'], 2]], 4], 0, C.roofs[0], 1, C.roofs[1], 2, C.roofs[2], C.roofs[3]], 'fill-extrusion-base': ['get', 'h'], 'fill-extrusion-height': ['+', ['get', 'h'], .9] } });
  add('pl3', 'fill-extrusion', 'pl', null, { filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-extrusion-color': ['coalesce', ['get', 'col'], '#FFB547'], 'fill-extrusion-height': ['case', ['boolean', ['feature-state', 'on'], false], 7, 3.2], 'fill-extrusion-opacity': .82 } });
  // подписи
  const txt = (c, h, hw) => ({ 'text-color': c || C.t, 'text-halo-color': h || C.th, 'text-halo-width': hw || 1.5 });
  const street = (id, k, z, a, b) => add(id, 'symbol', 'v', 'r', { minzoom: z, filter: ['all', cls(...k), ['has', 'n']], layout: { 'symbol-placement': 'line', 'text-field': nm, 'text-font': F.t, 'text-size': Z(z, a, 17, b), 'text-max-angle': 32, 'symbol-spacing': 320, 'text-padding': 6 }, paint: { ...txt(N ? '#DCE8E2' : '#33504A', N ? '#0E211C' : '#FFFFFF', 1.6) } });
  street('st5', [5], 14.6, 10.5, 13); street('st4', [4], 13.4, 10.5, 14); street('st2', [1, 2, 3], 12.2, 11, 15);
  add('wname', 'symbol', 'v', 'w', { minzoom: 11, filter: ['has', 'n'], layout: { 'text-field': nm, 'text-font': F.t, 'text-size': 12, 'text-max-width': 8 }, paint: txt(C.tw) });
  add('sname', 'symbol', 'v', 's', { minzoom: 12.5, filter: ['has', 'n'], layout: { 'symbol-placement': 'line', 'text-field': nm, 'text-font': F.t, 'text-size': 11, 'symbol-spacing': 400 }, paint: txt(C.tw) });
  add('peak', 'symbol', 'v', 'k', { minzoom: 9, filter: ['any', ['>=', ['get', 'e'], 4600], ['all', ['>=', ['zoom'], 11.2], ['>=', ['get', 'e'], 4200]], ['>=', ['zoom'], 12.6]], layout: { 'icon-image': 'peak', 'icon-anchor': 'bottom', 'text-field': ['format', nm, { 'font-scale': 1 }, ['case', ['>', ['get', 'e'], 0], ['concat', '\n', ['get', 'e'], ' м'], ''], { 'font-scale': .82 }], 'text-font': F.b, 'text-size': Z(9, 12, 14, 16), 'text-anchor': 'top', 'text-offset': [0, .15], 'text-optional': true, 'symbol-sort-key': ['-', 0, ['get', 'e']], 'text-padding': 12 }, paint: txt(N ? '#DDEBEE' : '#1E3E4A', N ? '#10262B' : '#FFFFFF', 1.6) });
  // значки: чем ближе камера, тем их больше
  const near1 = ['school', 'kinder', 'hosp', 'uni', 'market', 'rail', 'busst', 'park', 'sight', 'museum', 'theatre'], near2 = ['super', 'mosque', 'church', 'clinic', 'fuel', 'hall', 'build', 'bus'], near3 = ['shop', 'pharm', 'bank', 'food', 'cinema', 'fire', 'post', 'hotel', 'police'], is = (a) => ['in', ['get', 'c'], ['literal', a]];
  add('poi', 'symbol', 'v', 'p', { minzoom: 11.8, filter: ['any', is(['metro', 'air', 'mall', 'stadium']), ['all', ['>=', ['zoom'], 13.7], is(near1)], ['all', ['>=', ['zoom'], 15.3], is(near2)], ['all', ['>=', ['zoom'], 16.3], is(near3)]], layout: { visibility: o.nopoi ? 'none' : 'visible', 'icon-image': ['concat', 'p-', ['get', 'c']], 'icon-size': Z(12, .7, 16, 1), 'text-field': ['step', ['zoom'], '', 14.4, ['case', is(near3.concat('bus', 'fuel', 'clinic')), '', nm], 16.2, nm], 'text-font': F.t, 'text-size': 11.5, 'text-anchor': 'top', 'text-offset': [0, 1.05], 'text-max-width': 8, 'text-optional': true, 'icon-padding': 4, 'text-padding': 5, 'symbol-sort-key': ['match', ['get', 'c'], 'air', 0, 'metro', 1, 'mall', 2, 'hosp', 3, 'school', 4, 'kinder', 5, 'uni', 6, 9] }, paint: txt(N ? '#C9DCD3' : '#2F4A44', C.th, 1.5) });
  add('place3', 'symbol', 'v', 'c', { minzoom: 12.6, maxzoom: 16.5, filter: ['all', cls('quarter', 'neighbourhood', 'suburb', 'hamlet'), hide], layout: { 'text-field': nm, 'text-font': F.b, 'text-size': Z(12.5, 13, 16, 17), 'text-max-width': 7, 'text-padding': 10 }, paint: { ...txt(C.t2, C.th, 1.6) } });
  add('place2', 'symbol', 'v', 'c', { minzoom: 9.6, maxzoom: 15.6, filter: ['all', cls('village', 'town'), hide], layout: { 'text-field': nm, 'text-font': F.b, 'text-size': ['interpolate', ['linear'], ['zoom'], 9.6, ['match', ['get', 'c'], 'town', 15, 12], 14, ['match', ['get', 'c'], 'town', 24, 18]], 'text-max-width': 7, 'text-padding': 8, 'symbol-sort-key': ['-', 0, ['get', 'p']] }, paint: txt(C.t, C.th, 1.8) });
  add('distn', 'symbol', 'admp', null, { minzoom: 10.2, maxzoom: 14.4, layout: { 'text-field': ['get', ru ? 'r' : 'k'], 'text-font': F.b, 'text-size': Z(10, 14, 14, 22), 'text-max-width': 8, 'text-padding': 6, 'text-letter-spacing': .02 }, paint: { ...txt(N ? '#FFDFA9' : '#0F2B25', C.th, 2), 'text-opacity': ['case', ['boolean', ['global-state', 'dist'], true], 1, 0] } });
  add('place1', 'symbol', 'v', 'c', { maxzoom: 11.4, filter: cls('city'), layout: { 'text-field': nm, 'text-font': F.b, 'text-size': Z(7, 20, 11, 36), 'text-padding': 4 }, paint: txt(C.t, C.th, 2.4) });
  add('plp', 'symbol', 'pl', null, { filter: ['==', ['geometry-type'], 'Point'], layout: { 'icon-image': 'plot', 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'text-field': '' } });
  // метки, которые Асылхан поставил сам: школа, дорога, офис
  add('mks', 'symbol', 'mk', null, { minzoom: 9.4, layout: { 'icon-image': ['concat', 'p-', ['get', 't']], 'icon-size': Z(9.4, .75, 15, 1.3), 'icon-allow-overlap': true, 'text-field': ['step', ['zoom'], '', 11.6, ['get', 'n']], 'text-font': F.b, 'text-size': Z(11.6, 13, 16, 17), 'text-anchor': 'top', 'text-offset': [0, 1], 'text-max-width': 9, 'text-optional': true, 'text-padding': 4 }, paint: txt(C.t, C.th, 2) });
  add('ms2', 'circle', 'ms', null, { filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 6, 'circle-color': '#FFFFFF', 'circle-stroke-width': 3, 'circle-stroke-color': '#FF9A1F' } });
  const at = '© OpenStreetMap, Copernicus Sentinel-2';
  return {
    version: 8, name: 'konys', state: { price: { default: !!o.price }, dist: { default: o.dist !== false } },
    light: N ? { anchor: 'map', position: [1.3, 320, 40], color: '#CFE6E0', intensity: .4, 'ambient-intensity': .72 } : { anchor: 'map', position: [1.4, 318, 36], color: '#FFFDF6', intensity: .34, 'ambient-intensity': .74 },
    sky: N ? { 'sky-color': '#071618', 'horizon-color': '#2A5552', 'fog-color': '#14322D', 'fog-ground-blend': .55, 'horizon-fog-blend': .7, 'sky-horizon-blend': .8, 'atmosphere-blend': 0 } : { 'sky-color': '#86BBDC', 'horizon-color': '#EEF5F3', 'fog-color': '#DCEAE8', 'fog-ground-blend': .62, 'horizon-fog-blend': .6, 'sky-horizon-blend': .85, 'atmosphere-blend': 0 },
    terrain: o.flat ? undefined : { source: 'dem', exaggeration: 1.45 },
    sources: {
      v: { type: 'vector', url: src('almaty'), attribution: at }, ...(plan ? {} : { sat: { type: 'raster', url: src('sat'), tileSize: 512 }, sat13: { type: 'raster', url: src('sat13'), tileSize: 512 } }),
      dem: { type: 'raster-dem', url: src('dem'), tileSize: 512, encoding: 'terrarium' }, ...(plan ? { dem2: { type: 'raster-dem', url: src('dem'), tileSize: 512, encoding: 'terrarium' } } : {}),
      adm: { type: 'geojson', data: o.adm || { type: 'FeatureCollection', features: [] }, promoteId: 'id' }, admp: { type: 'geojson', data: o.admp || { type: 'FeatureCollection', features: [] } },
      ...Object.fromEntries(['rt', 'ms', 'pl', 'mk'].map((k) => [k, { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, ...(k === 'pl' || k === 'mk' ? { promoteId: 'id' } : {}) }])),
    },
    layers: L,
  };
};

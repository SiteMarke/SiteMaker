/* Bekkozha&Partners — данные сайта. Команда и контакты хранятся на сервере (Cloudflare Worker + D1)
   и редактируются в админке. Если сервер недоступен — берём data/site.json. */
window.BK = (function () {
  'use strict';
  var API = 'https://bekkozha-api.tamerlankajrolla2.workers.dev';
  var LS = 'bk_data_v1';
  function ls(k, v) {
    try {
      if (v === undefined) { var r = localStorage.getItem(k); return r ? JSON.parse(r) : null; }
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function base() { return location.pathname.replace(/[^/]*$/, ''); }
  function fromFile() { return fetch(base() + 'data/site.json?v=' + Date.now()).then(function (r) { return r.json(); }); }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function norm(d) {
    d = d || {}; d.settings = d.settings || {};
    d.team = arr(d.team).map(function (m, i) {
      m.id = m.id || ('m' + i); m.name = m.name || ''; m.role = m.role || ''; m.short = m.short || ''; m.exp = m.exp || '';
      m.photo = m.photo || ''; m.spec = arr(m.spec); m.about = m.about || '';
      m.cases = arr(m.cases).filter(function (c) { return c && (c.t || c.d); });
      m.services = arr(m.services).filter(function (s) { return s && s.t; });
      m.on = m.on !== false; return m;
    });
    return d;
  }
  // новые разделы, которых ещё нет на сервере, берутся из data/site.json
  function defaults(d, f) {
    if (!f) return d;
    // данные старой версии: контакты в админке раньше не редактировались — берём актуальные из файла
    if ((+d.v || 0) < (+f.v || 0)) { d.settings = Object.assign({}, d.settings || {}, f.settings || {}); d.v = f.v; }
    Object.keys(f).forEach(function (k) {
      if (k === 'team' || k === 'v') return;
      var a = f[k];
      if (d[k] === undefined || d[k] === null) d[k] = a;
      else if (a && typeof a === 'object' && !Array.isArray(a) && typeof d[k] === 'object' && !Array.isArray(d[k]))
        Object.keys(a).forEach(function (j) { if (d[k][j] === undefined) d[k][j] = a[j]; });
    });
    return d;
  }
  // фото из data/site.json подставляются, если в админке фото ещё не задано
  function fill(d) {
    return fromFile().then(function (f) {
      var by = {}; arr(f && f.team).forEach(function (m) { if (m && m.id) by[m.id] = m; });
      arr(d.team).forEach(function (m) { if (m && !m.photo && by[m.id] && by[m.id].photo) m.photo = by[m.id].photo; });
      if (!d.teamPhoto && f && f.teamPhoto) d.teamPhoto = f.teamPhoto;
      return defaults(d, f);
    }).catch(function () { return d; });
  }
  var mem = null;
  function load() {
    if (mem) return Promise.resolve(mem);
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
    return fetch(API + '/data', { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(to); if (!j || !j.data) throw 0; return fill(j.data); })
      .then(function (d) { ls(LS, d); return d; })
      .catch(function () { clearTimeout(to); return fromFile().catch(function () { return ls(LS) || {}; }); })
      .then(function (d) { mem = norm(d); return mem; });
  }
  function cached() { var c = ls(LS); return c ? norm(c) : null; }
  function lead(o) {
    return fetch(API + '/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), keepalive: true })
      .then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(n) { return String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function paras(t) { return String(t || '').split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }
  return { API: API, defaults: defaults, fromFile: fromFile, load: load, cached: cached, lead: lead, esc: esc, initials: initials, paras: paras, norm: norm };
})();

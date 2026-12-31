// Сборка страницы CRM: crm/index.html, значок для экрана телефона, служба уведомлений
import fs from 'node:fs';
import { COURSE } from './course.mjs'; import { MOVE, MOVE_TO } from '../core.mjs';
export async function crm({ OUT, css, js, IX, boot, sprite, demo }) {
  fs.mkdirSync(OUT + '/crm', { recursive: true }); const C = await css(['src/base.css', 'src/crm/crm.css'], 'c'), F = demo ? '' : await js('src/crm/video.js', 'v', {}, '', '/* Mediabunny, MPL-2.0: https://github.com/Vanilagy/mediabunny */'), J = await js('src/crm/app.mjs', 'c', { VJS: JSON.stringify(F) }); if (demo) await js('src/crm/demo.mjs', 'demo', {}, 'a/demo.js');
  fs.writeFileSync(OUT + '/crm/index.html', `<!DOCTYPE html>
<html lang="ru" data-base="../" data-ix="${IX}"${demo ? ' data-demo="1"' : ''} data-theme="light">
<head>
<meta charset="utf-8">
${demo ? '' : `<script>if(${MOVE}){var go=function(){location.replace(${MOVE_TO})};setTimeout(go,1500);try{navigator.serviceWorker.getRegistrations().then(function(L){return Promise.all(L.filter(function(r){return /\\/adal-atyrau\\/crm\\//.test(r.scope)}).map(function(r){return r.unregister()}))}).then(go,go)}catch(e){go()}}</script>\n`}<meta name="viewport" content="width=device-width, initial-scale=1, ${demo ? '' : 'viewport-fit=cover, '}interactive-widget=resizes-content">
<title>Адал CRM</title>
<meta name="robots" content="noindex, nofollow"><meta name="google" content="notranslate"><meta name="format-detection" content="telephone=no"><meta name="theme-color" content="#012350"><meta name="referrer" content="no-referrer">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Адал CRM">
<link rel="icon" href="../favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../apple-touch-icon.png">${demo ? '' : '<link rel="manifest" href="crm.webmanifest">'}
<link rel="preload" href="../a/f/on-cy.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="../a/f/on-la.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../${C}">
${boot}
</head>
<body>${sprite}
<div id="app"><p class="boot">Открываем CRM…</p></div>
<noscript><p class="boot">Для работы CRM включите JavaScript в браузере.</p></noscript>
${demo ? '<script src="../a/demo.js"></script>\n' : ''}<script src="../${J}"></script>
</body>
</html>
`);
  if (demo) return;
  const no = {}; fs.writeFileSync(OUT + '/crm/learn.json', JSON.stringify(COURSE.map((l) => ({ ...l, no: (no[l.cr] = (no[l.cr] || 0) + 1), st: 'on' })))); // готовые уроки
  fs.writeFileSync(OUT + '/crm/crm.webmanifest', JSON.stringify({ id: './', name: 'Адал CRM', short_name: 'Адал CRM', lang: 'ru', start_url: './', scope: './', display: 'standalone', background_color: '#ffffff', theme_color: '#012350', icons: [{ src: '../icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '../icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '../icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }));
  fs.copyFileSync('src/crm/sw.js', OUT + '/crm/sw.js');
}

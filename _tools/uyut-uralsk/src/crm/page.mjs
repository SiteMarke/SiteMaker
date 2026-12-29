// Сборка страницы CRM: crm/index.html, значок для экрана телефона, служба уведомлений
import fs from 'node:fs';
// dir: папка страницы. Рядом с рабочей CRM собирается пример с придуманными клиентами: crm-primer/, у него свой вход и своя память
export async function crm({ OUT, css, js, IX, boot, sprite, demo, dir = 'crm' }) {
  fs.mkdirSync(`${OUT}/${dir}`, { recursive: true }); const C = await css(['src/base.css', 'src/crm/crm.css'], 'c'), D = demo ? { UYUT_API: '"demo"' } : {}, J = await js('src/crm/app.mjs', demo ? 'p' : 'c', D); if (demo) await js('src/crm/demo.mjs', 'demo', D, 'a/demo.js');
  fs.writeFileSync(`${OUT}/${dir}/index.html`, `<!DOCTYPE html>
<html lang="ru" data-base="../" data-ix="${IX}"${demo ? ' data-demo="1"' : ''} data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, ${demo ? '' : 'viewport-fit=cover, '}interactive-widget=resizes-content">
<title>Уют CRM${demo ? ', пример' : ''}</title>
<meta name="robots" content="noindex, nofollow"><meta name="google" content="notranslate"><meta name="format-detection" content="telephone=no"><meta name="theme-color" content="#10263C"><meta name="referrer" content="no-referrer">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Уют CRM">
<link rel="icon" href="../favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="../apple-touch-icon.png">${demo ? '' : '<link rel="manifest" href="crm.webmanifest">'}
<link rel="preload" href="../a/f/go-cy.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="../a/f/go-la.woff2" as="font" type="font/woff2" crossorigin>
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
  fs.writeFileSync(OUT + '/crm/crm.webmanifest', JSON.stringify({ id: './', name: 'Уют CRM', short_name: 'Уют CRM', lang: 'ru', start_url: './', scope: './', display: 'standalone', background_color: '#ffffff', theme_color: '#10263C', icons: [{ src: '../icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '../icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '../icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }));
  fs.copyFileSync('src/crm/sw.js', OUT + '/crm/sw.js');
}

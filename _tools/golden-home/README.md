# Golden Home, Павлодар

Сайт: `index.html`, `app.js`, `i18n.js` (тексты ru/kz), `style.css`. Кабинет: `admin.html`, `admin.js`, `kabinet.css` поверх `cab.css`. Страница сотрудника: `agent.html`.

Объекты, контакты, офисы, истории, отзывы и условия расчёта меняют в кабинете, сайт берёт их с сервера `golden-api`. `data.js` запасной: его видно, только если сервер молчит.

Сервер: `/server/golden-api.js`, таблицы `/server/golden-setup.sql`, первые данные `/server/golden-seed.json`. Привязки: DB (D1 `sites`, таблицы `gh_*`), PHOTOS (R2 `golden-photos`). Клиенты (`gh_leads`) хранятся на Hoster.kz, список разрешённых сайтов в `/_tools/kz/sites.php`.

Первый вход: в `gh_kv` под ключом `setup` лежит список `{h, id, role, name}`, где `h` это sha256 одноразового кода. Ссылка `admin.html#setup=КОД` открывает форму, человек сам придумывает пароль, код гаснет. Руководитель: `id: "owner"`.

Сайт закрыт от поисковиков (`noindex` в `index.html`). Когда клиент оплатит, эту строку убрать.

## Домен (2 января 2027)
Сайт и кабинет открываются на https://goldenhomekz.com: Worker `golden-site` (`/server/golden-site.js`) отдаёт файлы из папки `golden-home/`. Домен и `www` привязаны к нему в Cloudflare. Старые адреса `sitemakerkz.com/golden-home/…` и `demo/golden-home-pvl` ведут на новый скриптом в начале страниц. Правки по-прежнему делают в папке `golden-home/`.

## CRM (2 января 2027)
- `golden-home/crm.js` и `crm.css`: сегодня, клиенты (доска и список), карточка клиента (анкета, банки, документы, подбор, сделка, история), задачи с календарём, сделки и расходы, отчёты, настройка CRM. Подключается к `admin.js` через `window.GHCRM`.
- `golden-home/banks.js`: начальный список программ банков, проверен 1 января 2027 года. Правки руководителя лежат в базе (`gh_kv.crmset.progs`) и важнее файла.
- `golden-home/crm-demo.js`: пробный кабинет `admin.html#demo`, без сервера и без входа, клиенты выдуманы.
- Сервер: `/admin/crm`, `/admin/task`, `/admin/exp`, `/admin/crmset`, `/admin/import`, `/admin/ping`. Таблицы `gh_leads_crm`, `gh_leads_task`, `gh_leads_exp` создаются сами при первом входе и лежат в Казахстане (имя начинается с `gh_leads`).
- В казахстанском хранилище нельзя писать с `RETURNING`: PHP выполнит вставку дважды. Номер брать из `meta.last_row_id`.

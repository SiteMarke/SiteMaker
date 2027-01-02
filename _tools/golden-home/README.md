# Golden Home, Павлодар

Сайт: `index.html`, `app.js`, `i18n.js` (тексты ru/kz), `style.css`. Кабинет: `admin.html`, `admin.js`, `kabinet.css` поверх `cab.css`. Страница сотрудника: `agent.html`.

Объекты, контакты, офисы, истории, отзывы и условия расчёта меняют в кабинете, сайт берёт их с сервера `golden-api`. `data.js` запасной: его видно, только если сервер молчит.

Сервер: `/server/golden-api.js`, таблицы `/server/golden-setup.sql`, первые данные `/server/golden-seed.json`. Привязки: DB (D1 `sites`, таблицы `gh_*`), PHOTOS (R2 `golden-photos`). Клиенты (`gh_leads`) хранятся на Hoster.kz, список разрешённых сайтов в `/_tools/kz/sites.php`.

Первый вход: в `gh_kv` под ключом `setup` лежит список `{h, id, role, name}`, где `h` это sha256 одноразового кода. Ссылка `admin.html#setup=КОД` открывает форму, человек сам придумывает пароль, код гаснет. Руководитель: `id: "owner"`.

Сайт закрыт от поисковиков (`noindex` в `index.html`). Когда клиент оплатит, эту строку убрать.

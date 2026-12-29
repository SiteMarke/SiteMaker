# Shanyraq.jer, Каскелен
Сайт: https://sitemakerkz.com/shanyraq-jer/ (рус) и /shanyraq-jer/kz/ (каз). Без кабинета.
- `python3 _tools/shanyraq-jer/build.py` собирает все страницы.
- `data.py`: участки, сёла, телефоны. Новый участок это одна строка `P(...)`, снятый с продажи удалить.
- `photos.py <папка g>`: обрезает надписи с кадров Instagram (папку с исходниками даёт задание ig-embed2).
- `map.py`: карта района из OpenStreetMap (нужны `pip install pmtiles mapbox-vector-tile shapely`).

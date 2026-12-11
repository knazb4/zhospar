# Жоспар — дела на неделю

Учебный проект модуля «DOM, формы и асинхронность», урок 45 — итоговое повторение: страница от DOM до сервера json-server.

## Как запустить

1. Терминал VS Code в этой папке: Terminal → New Terminal.
2. Команда `npm start` — запустится json-server, терминал не закрывать.
3. Страница — http://localhost:3000, данные — http://localhost:3000/tasks.
4. Остановить сервер — Ctrl+C в его терминале. Live Server не нужен.

## Файлы

| Файл | Что внутри | На уроке |
|---|---|---|
| index.html | разметка: зоны с номерами в комментариях, у элементов для JavaScript — id | не меняем |
| style.css | стили: переменные в :root, разделы в порядке зон, классы-состояния is-… | не меняем |
| db.json | данные сервера: tasks — дела: title, day, done | с шага 7 |
| package.json | команда npm start: json-server 0.17.4 с db.json на порту 3000 | не меняем |
| script.js | state и готовые сообщения; дальше — наш код по шагам и «Запуск» в конце | пишем |
| images/ | logo.svg — значок, hero.jpg — фон шапки | не меняем |

## Зоны страницы

| № | Зона | HTML | id для JavaScript |
|---|---|---|---|
| 1 | Шапка | header.header | #stats |
| 2 | Форма | section.panel | #task-form, #form-note |
| 3 | Неделя | section.shelf | #search, #day-filter, #status, #tasks, #empty, #clear-done |
| 4 | Подвал | footer.footer | — |
| 5 | Сообщение | p.toast | #toast |

## Договоренности

- class — для CSS: как выглядит (.card, .toolbar, .panel).
- id — для JavaScript: найти один элемент (#tasks, #task-form, #search).
- data-* — данные для JavaScript: data-id, data-action.
- is-… — класс-состояние, его ставит JavaScript: is-done, is-all-done, is-visible.
- hidden — атрибут: элемент спрятан, пока не нужен.
- В script.js элементы находим один раз в разделе «Элементы», все, что меняется, — в state, страницу рисует render().
- Событие → обработчик меняет state или сервер → render(): так устроен каждый шаг.
- Все запросы к серверу — через помощник api(path, method, data): он проверяет ok и выбрасывает понятную ошибку.
- Адреса: коллекция — /tasks, один ресурс — /tasks/ID. GET — прочитать, POST — создать, PATCH — изменить, DELETE — удалить.
- db.json можно править руками, сервер перечитает его сам. Вернуть как было — git checkout db.json.

## Модуль

- Урок 43. REST API: json-server в «Демалысе»: GET, POST, PATCH, DELETE.
- Урок 44. REST API шаг за шагом: книжная полка с нуля: тот же REST медленно и по порядку.
- Урок 45. Итоговое повторение: весь модуль на одной странице: от DOM до сервера.

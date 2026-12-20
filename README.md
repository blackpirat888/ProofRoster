# Версия 2.0 · Автономный прототип

Откройте [изменения v2](V2.md) и [галерею](gallery.html). Ниже сохранена базовая инструкция первой версии.

# ProofRoster / Тираж

**Colibri Labs** · Free preflight and client sign-off for team jerseys, corporate apparel and engraved awards.  
Бесплатная проверка списков и согласование тиражей формы, мерча и наград.

| Page | English | Русский |
| --- | --- | --- |
| Workspace | [Check a roster](https://blackpirat888.github.io/ProofRoster/?lang=en) | [Проверить тираж](https://blackpirat888.github.io/ProofRoster/?lang=ru) |
| Client review | [Open review](https://blackpirat888.github.io/ProofRoster/proof/?lang=en) | [Согласование](https://blackpirat888.github.io/ProofRoster/proof/?lang=ru) |
| CSV | [Guide and examples](https://blackpirat888.github.io/ProofRoster/csv-roster-check/?lang=en) | [Инструкция и примеры](https://blackpirat888.github.io/ProofRoster/csv-roster-check/?lang=ru) |
| Legal | [Privacy and terms](https://blackpirat888.github.io/ProofRoster/legal/?lang=en) | [Конфиденциальность и условия](https://blackpirat888.github.io/ProofRoster/legal/?lang=ru) |

## English

### Run locally

Extract the entire archive and open [index.html](index.html) in a modern browser. No build step, server, dependencies, account or API keys are needed. English is the initial language. Switch to RU at any time. The app remembers language and theme where browser storage is available.

1. Pick a sample or paste a range with Ctrl+V or ⌘V. You can also drop a CSV or TSV from Excel or Sheets. Import supports commas, semicolons, tabs, multiline quoted cells, UTF-8 and Windows-1251. Files are limited to 5 MB, 5,000 data rows and 50 columns.
2. Confirm column assignments and product type. Use Ignore for private fields. A missing quantity column defaults to one unit per row. Use the team column to distinguish squads. Enter the optional invoice total under **Check rules**.
3. Select a status for its explanation, suggestions and row editor. Click a cell to type directly. The wand cleans text. The arrow undoes edits. On small screens choose **All fields** to see the complete jersey table. Use the corners icon in **Blank stock** to see the fit and color breakdown.
4. Confirm suspicious digits with your client. The checker cannot reconstruct original values lost by a spreadsheet. Default length limits are 10 characters for small sizes, 14 for adults and 24 per engraving line. Inspect the actual artwork before production.
5. Export your corrections before navigating away. The CSV includes ignored columns. Text that could run as a spreadsheet formula gets a leading apostrophe. Import the number column as **Text** when reopening CSV in Excel. The app keeps order edits only in the current tab.
6. Use **Copy proof link** for a client or **Print / PDF** for a sign-off sheet. Invalid quantities and invoice mismatches must be resolved first. Other flags require confirmation. The public URL becomes usable after deployment. **Preview** in the link dialog also works directly from the extracted folder.

### Approvals and privacy

The proof contains the order title, product mode and mapped values. Each card represents one row with its quantity. Opening [proof/index.html](proof/index.html) without the entire fragment shows instructions. The reviewer must check every row or leave a correction. Copy the reply into the shop conversation or use device sharing where supported. No message is sent automatically.

The fragment uses raw DEFLATE and Base64URL. Native compression streams and a standalone JavaScript fallback interoperate. A fragment stays outside the HTTP request. The link is readable by anyone who has a copy and may remain in browser or chat history. It cannot be revoked. Send only authorized fields and use a private channel.

Links allow up to 50 rows, 7,600 URL characters and 256 KiB before compression. Larger jobs use the print dialog. Some messengers impose smaller limits. For a clean sheet choose A4 or US Letter, portrait, 100% scale and disable browser headers and footers. Compare the returned revision with the displayed code before production. Its eight hexadecimal digits come from SHA-256 of the order data. It does not verify identity or replace a signature. Reissue the proof after any data change.

### Deployment and tests

1. Put the **contents** at the root of the `ProofRoster` GitHub repository, including `.nojekyll`. Keep [ops/test.cjs](ops/test.cjs) in its subdirectory. The application never requests that script.
2. Run `node ops/test.cjs` from the repository root using Node.js 22 or 24. No installs are required. The test suite uses a VM and standard Node modules.
3. Under **Settings → Pages**, choose **Deploy from a branch** and set the branch containing these files and folder **/ (root)**. Verify the [public workspace](https://blackpirat888.github.io/ProofRoster/) and a sample approval after publication.
4. The project's [robots.txt](robots.txt) is supplied for deployment. Crawlers use the host root at [https://blackpirat888.github.io/robots.txt](https://blackpirat888.github.io/robots.txt). Merge the desired rules and sitemap declaration into that root file after reviewing existing site policies. The project file alone cannot set rules for the host.
5. To migrate, change `BASE_URL` in [app.js](app.js) once, without a trailing slash. Run `node ops/test.cjs --sync-base` to refresh the static metadata, sitemap, robots and documentation and run all checks. Preserve the studio identity. Existing links still point to the previous host.

## Русский

### Локальная работа

Распакуйте папку целиком и откройте [главную страницу](index.html) в современном браузере. Сборка, сервер, аккаунт и ключи не нужны. При первом запуске включён английский язык. Кнопка **RU** переключает интерфейс без потери текущих данных. Браузер запоминает только язык и тему, если доступно локальное хранилище.

1. Откройте пример или вставьте диапазон через Ctrl+V либо ⌘V. Можно перетащить файл CSV или TSV из Excel или Google Таблиц. Поддерживаются UTF-8, Windows-1251, запятая, точка с запятой, табуляция, кавычки и многострочные ячейки. Лимиты импорта составляют 5 МБ, 5 000 строк данных и 50 столбцов.
2. Проверьте роли столбцов и тип изделия. Лишние данные пометьте «Пропустить». Без столбца количества одна строка означает одну единицу. Назначьте столбец команды, если номера могут повторяться в разных группах. В правилах можно указать количество по счёту.
3. Нажмите на статус строки для разбора ошибки и быстрой правки. Для ручного ввода нажмите на ячейку. Волшебная палочка открывает очистку текста, стрелка отменяет изменения. На телефоне нажмите «Все поля» для полной таблицы формы. Разверните «Заготовки» для сводки по крою, цветам и размерам.
4. Сверяйте спорные номера с клиентом. Утраченное в Excel значение нельзя точно восстановить по одному файлу. Пороги по умолчанию составляют 10 символов для малых размеров, 14 для взрослых и 24 на строку гравировки. Проверьте ширину в реальном макете.
5. Перед уходом со страницы сохраните исправленный CSV. В него включены и пропущенные столбцы. Для защиты от выполнения формул перед подозрительными значениями добавляется апостроф. При повторном импорте в Excel выберите для номеров тип «Текст». Правки хранятся только в текущей вкладке.
6. Выберите «Ссылка для клиента» или «Печать / PDF». Если количество некорректно или расходится со счётом, сначала исправьте его. При других замечаниях потребуется подтвердить отправку. Публичная ссылка заработает после выкладки. Кнопка «Открыть» в окне ссылки позволяет проверить локальную копию.

### Согласование и данные

В карточки попадают название заказа, тип изделия и выбранные поля. На каждую строку приходится карточка с количеством. Если открыть [страницу согласования](proof/index.html) без полного фрагмента, появится подсказка. Клиент отмечает каждую позицию либо оставляет комментарий к правке. Ответ нужно скопировать в чат с цехом или передать через системное меню, если оно поддерживается. Автоматической отправки нет.

Фрагмент после `#` содержит данные, сжатые DEFLATE и закодированные Base64URL. Он не входит в HTTP-запрос страницы. Любой обладатель ссылки может прочитать список. История браузера и мессенджеры могут сохранять копии. Отозвать ссылку нельзя. Передавайте только разрешённые данные по закрытому каналу.

Лимиты ссылки составляют 50 строк, 7 600 символов URL и 256 КиБ до сжатия. Для больших заказов предусмотрена печать. Некоторые мессенджеры ограничивают длину сильнее. Выберите A4 или US Letter, книжную ориентацию, масштаб 100% и отключите колонтитулы браузера. Перед печатью сверьте код из ответа с кодом на экране. Восемь шестнадцатеричных знаков взяты из SHA-256 данных заказа. Код не подтверждает личность клиента и не заменяет подпись. После правок отправьте новую версию.

### Публикация и проверка

1. Загрузите содержимое архива в корень репозитория `ProofRoster` вместе с `.nojekyll`. Оставьте тестовый скрипт в подпапке `ops`. Приложение его не загружает.
2. Выполните `node ops/test.cjs` в корне репозитория на Node.js 22 или 24. Устанавливать пакеты не нужно.
3. В **Settings → Pages** выберите **Deploy from a branch**, ветку с файлами и **/ (root)**. После публикации откройте [сайт](https://blackpirat888.github.io/ProofRoster/) и проверьте согласование на демо.
4. Поисковые роботы читают правила из [корня хоста](https://blackpirat888.github.io/robots.txt). Согласуйте правила с действующими ограничениями студии и добавьте строку Sitemap для [карты сайта](sitemap.xml) в корневой robots.txt. Файл в подпапке проекта сам по себе не управляет обходом хоста.
5. При переезде один раз измените `BASE_URL` в app.js без завершающего слеша. Команда `node ops/test.cjs --sync-base` обновит адреса в статических файлах и выполнит проверки. Идентификатор студии сохраняется. Старые ссылки продолжают вести на прежний хост.

[llms.txt](llms.txt) · [Sitemap](sitemap.xml) · [Colibri Labs](mailto:blackpirat888@gmail.com)


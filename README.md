# ProofRoster / Тираж · v2.0

**Colibri Labs** · Free, offline-first roster preflight, blank stock calculator, and client sign-off for custom sportswear, corporate merch, workwear, and engraved awards.  
Бесплатная локальная проверка списков, расчёт заготовок и клиентское согласование тиражей спортивной формы, мерча, спецодежды и наградной гравировки.

| Section / Раздел | English | Русский |
| :--- | :--- | :--- |
| **Live Workspace** | [Open ProofRoster](https://blackpirat888.github.io/ProofRoster/?lang=en) | [Открыть «Тираж»](https://blackpirat888.github.io/ProofRoster/?lang=ru) |
| **Client Sign-Off** | [Client review page](https://blackpirat888.github.io/ProofRoster/proof/?lang=en) | [Страница согласования](https://blackpirat888.github.io/ProofRoster/proof/?lang=ru) |
| **CSV & Excel Guide** | [CSV preflight guide](https://blackpirat888.github.io/ProofRoster/csv-roster-check/?lang=en) | [Справка по CSV и Excel](https://blackpirat888.github.io/ProofRoster/csv-roster-check/?lang=ru) |
| **Privacy & Terms** | [Privacy Policy & Terms](https://blackpirat888.github.io/ProofRoster/legal/?lang=en) | [Конфиденциальность и условия](https://blackpirat888.github.io/ProofRoster/legal/?lang=ru) |
| **Release Notes & Vectors** | [v2.0 architecture notes](V2.md) | [Галерея SVG-шаблонов](gallery.html) |

## 10 Supported Templates / 10 типов изделий

| Category / Группа | Product (EN) | Изделие (RU) | Built-in Domain Checks / Профильные проверки |
| :--- | :--- | :--- | :--- |
| **Sports / Спорт** | Jersey | Джерси | Squad duplicates, leading-zero recovery (`7` → `07`), optional FIVB (`1–20`) rules |
| **Sports / Спорт** | Tank top | Баскетбольная майка | NFHS / NCAA `#0` + `#00` conflict check, optional NFHS digits (`0–5`) rulebook |
| **Sports / Спорт** | Wrestling singlet | Борцовское трико | UWW 3-letter NOC, Red / Blue / Pair (`×2` blanks), Title-Case fix over 8 letters, B&W `R`/`B` band mark |
| **Sports / Спорт** | Hockey jersey | Хоккейный свитер | IIHF dual sleeve numbers (back & front), team crest, Captain `C` / Alternate `A` badge |
| **Merch / Мерч** | T-shirt | Футболка | Front chest badge + back print, fabric/ink contrast check, unisex/men/women fit matrix |
| **Merch / Мерч** | Polo | Поло | Left-chest embroidery/print badge, collar plaque preview, fit & color blank breakdown |
| **Merch / Мерч** | Hoodie | Худи | Name + department layout, Cyrillic size auto-fix (`ХЛ` → `XL`), fit & color matrix |
| **Workwear / Спецодежда** | Hi-vis vest | Жилет СОП | EN ISO 20471 dual reflective bands & shoulder braces, front badge + back department zone |
| **Workwear / Спецодежда** | Work jacket | Куртка ИТР | GOST 31399-2009 dual size & height (`48-50/170-176`), even-step check (`gostStep`), no false Excel dates |
| **Awards / Награды** | Plaque | Наградная плашка | 3-line engraving length checks, mixed-script detection, exact piece totals |

## English

### Key Highlights

- **100% Local & Private (`connect-src 'none'`)**: Every CSV parse, validation, SVG render, and link compression runs inside your browser tab. No servers, accounts, analytics, cookies, or cloud uploads.
- **Spreadsheet Defect Detection**: Catches dropped leading zeros (`07`, `00`), accidental Excel date conversions (`07.10`, `Jul-07`) while keeping GOST workwear sizes (`48-50`, `52-54`) clean, mixed Latin/Cyrillic lookalike letters (`IVАNOV`, `PARК`), duplicate jersey numbers per squad, and invoice quantity mismatches.
- **1-Click Clear Demo & Non-Destructive Product Switching**: Clear any demo order in one click (with 8-second **Undo** toast and `Ctrl+Z` / `⌘Z`). Switching product types keeps your existing rows intact.
- **Zero-Backend Client Sign-Off (`#v1.` & `#v2.`)**: Generates compact `#proof` URLs using raw DEFLATE + Base64URL (backward-compatible `#v1.` links for classic modes and columnar-dictionary `#v2.` links compressing 50-row rosters into ~680–900 characters) or clean A4 / US Letter printable sign-off sheets with a `SHA-256` revision checksum (`PROOF-XXXXXXXX-NNPCS`).

### Run Locally & Verify Tests

1. Extract the repository and open [index.html](index.html) in any modern browser (`https://` or `file://`). No build step, bundler, or package installation is needed.
2. Paste a range from Excel / Google Sheets (`Ctrl+V` / `⌘V`) or drag-and-drop a CSV / TSV file (`UTF-8` and `Windows-1251` supported; up to 5 MB, 5,000 rows, and 50 columns). Sample CSV rosters are available in [examples/wrestle.csv](examples/wrestle.csv), [examples/hockey.csv](examples/hockey.csv), [examples/jacket.csv](examples/jacket.csv), [examples/vest.csv](examples/vest.csv), [examples/tank.csv](examples/tank.csv), [examples/tee.csv](examples/tee.csv), and [examples/polo.csv](examples/polo.csv).
3. Run all 67 offline automated checks with Node.js (22+) using standard library modules only:
   ```bash
   node ops/test.cjs && node ops/test-v2.cjs
   ```
4. Deploy the repository root (including `.nojekyll`, [index.html](index.html), [app.js](app.js), [styles.css](styles.css), and [proof/index.html](proof/index.html) in a single commit) via **Settings → Pages → Deploy from a branch (`/ root`)**. To migrate hosts, update `BASE_URL` in [app.js](app.js) and run `node ops/test.cjs --sync-base`.

### Privacy Policy & Terms of Use (EN)

*Effective Date: 19 December 2026 · Updated for v2.0 on 20 December 2026 · Canonical page: [legal/index.html](legal/index.html)*

#### 1. Privacy Policy
- **Local Processing Only**: Your browser reads the roster, runs validation checks, and prepares vector previews, CSV exports, printable sheets, and approval replies locally on your device. ProofRoster never uploads rosters, employee names, athlete data, or client comments to Colibri Labs.
- **No Tracking or Accounts**: ProofRoster uses zero analytics scripts, zero advertising cookies, and no user accounts. A strict Content Security Policy (`connect-src 'none'`) blocks outbound network requests from the app. Only your UI language (`en` / `ru`) and theme (`dark` / `light`) are saved in `localStorage` where available; clear your browser site data at any time to remove them.
- **Static Hosting Logs**: The public web app is hosted statically on GitHub Pages, which logs visitor IP addresses for security and abuse prevention under the [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). For completely air-gapped use, download the repository and open [index.html](index.html) locally.

#### 2. Sharing Client Proof Links
- **URL Fragment Architecture**: A client proof link stores a compressed copy of the order title, product template, and mapped print fields after the `#` symbol. Browser URL fragments are not sent in the HTTP page request. Columns marked **Ignore** and local-only production columns (such as athlete body `Weight, kg`) are automatically excluded from client proof links.
- **No Encryption or Revocation**: Anyone holding a copy of the link can view the roster contained in it. Compression (`DEFLATE` + `Base64URL`) is not encryption, and links have no expiration or remote revocation mechanism. Links may persist in browser history, clipboard sync, or chat backups. Omit sensitive personal data and share links only with authorized reviewers over trusted channels.
- **Client Review Tab**: Reviewer checkmarks and revision notes remain inside the reviewer's browser tab until they copy or share the summary text back to the print shop. Colibri Labs holds no central copy of any order to retrieve, modify, or delete.

#### 3. Terms of Use
- **Permitted Use**: ProofRoster is free (`$0`) for personal, team, and commercial print-shop workflows. Process and share only data you are legally authorized to handle, and obtain required permissions for names, logos, and personal details. Keep your original source spreadsheet and export corrected CSV files before closing the tab.
- **Advisory Preflight & Visual Schematics**: Automated checks are advisory, and vector garment cards illustrate text placement schematically. Before production, verify spelling, garment stock, physical print dimensions, league/federation compliance, fonts, fabric/ink colors, and final production artwork with your client.
- **Revision Checksums**: The revision code (`PROOF-XXXXXXXX-NNPCS`) is an 8-character hexadecimal checksum derived from `SHA-256` of the order data plus piece count. It detects accidental version mismatches but does not authenticate a person's identity or replace a formal contract signature.
- **No Warranty**: The software is provided "as available" without warranty of uninterrupted availability or detection of every input error. Mandatory consumer and statutory rights under applicable law remain unaffected.
- **Contact**: For privacy inquiries, feedback, or support, email Colibri Labs at [blackpirat888@gmail.com](mailto:blackpirat888@gmail.com) (please do not attach personal rosters to support emails).

## Русский

### Ключевые возможности v2.0

- **100% локально и приватно (`connect-src 'none'`)**: разбор таблиц, проверки, отрисовка SVG-карточек и упаковка клиентских ссылок выполняются прямо во вкладке браузера. Без серверов, регистрации, аналитики, рекламных cookies и загрузки списков в облако.
- **Защита от ошибок Excel и мессенджеров**: находит съеденные ведущие нули (`07`, `00`), автозамену номеров на даты (`07.10`, `01 янв`) без ложных срабатываний на размеры спецодежды (`48-50`, `52-54`), смешение кириллицы и латиницы в одном слове (`IVАNOV`, `PARК`), дубли номеров внутри команды и расхождения с количеством по счёту.
- **Очистка демо в 1 клик и сохранение своих строк**: кнопка **«Очистить демо» / «Новый заказ»** мгновенно открывает чистый бланк с возможностью отмены (`Отменить` во всплывающей плашке или `Ctrl+Z` / `⌘Z`), а переключение типа изделия сохраняет уже введённые строки.
- **Клиентское согласование без бэкенда (`#v1.` и `#v2.`)**: формирует короткие ссылки `#proof` (полная обратная совместимость со старыми ссылками `#v1.` и новое колоночно-словарное сжатие `#v2.`, укладывающее 50 строк кириллицей в ~680–900 символов) либо печатный лист согласования A4 / US Letter с контрольным кодом ревизии `SHA-256` (`PROOF-XXXXXXXX-NNPCS`).

### Локальный запуск и автотесты

1. Распакуйте репозиторий и откройте [index.html](index.html) в современном браузере (по `https://` или локально через `file://`). Сборка и установка пакетов не требуются.
2. Вставьте диапазон из Excel или Google Таблиц (`Ctrl+V` / `⌘V`) либо перетащите файл CSV / TSV (поддерживаются `UTF-8` и `Windows-1251`, до 5 МБ, 5 000 строк и 50 столбцов). Готовые примеры лежат в папке `examples`: [examples/wrestle.csv](examples/wrestle.csv), [examples/hockey.csv](examples/hockey.csv), [examples/jacket.csv](examples/jacket.csv), [examples/vest.csv](examples/vest.csv), [examples/tank.csv](examples/tank.csv), [examples/tee.csv](examples/tee.csv) и [examples/polo.csv](examples/polo.csv).
3. Для запуска всех 67 офлайн-автотестов выполните в корне репозитория на Node.js 22+:
   ```bash
   node ops/test.cjs && node ops/test-v2.cjs
   ```
4. При выкладке на GitHub Pages загружайте файлы корня (`.nojekyll`, [index.html](index.html), [app.js](app.js), [styles.css](styles.css) и [proof/index.html](proof/index.html)) одним коммитом в ветку публикации (`/ root`).

### Политика конфиденциальности и условия использования (RU)

*Действуют с 19 декабря 2026 года · Обновлено для v2.0 20 декабря 2026 года · Веб-версия: [legal/index.html](legal/index.html)*

#### 1. Политика конфиденциальности
- **Только локальная обработка**: браузер читает таблицу, выполняет проверки, строит карточки предпросмотра, CSV-файлы, печатные листы и текст ответа локально на вашем устройстве. ProofRoster не отправляет списки, ФИО сотрудников или спортсменов и комментарии клиентов в Colibri Labs.
- **Без трекеров, аккаунтов и cookies**: в приложении нет аналитики, рекламных cookies и учётных записей, а заголовок безопасности `Content-Security-Policy` (`connect-src 'none'`) блокирует любые сетевые запросы из кода. В `localStorage` сохраняются только выбранный язык (`en` / `ru`) и тема оформления (`dark` / `light`), которые можно удалить очисткой данных сайта.
- **Журналы статического хостинга**: публичная версия размещена на GitHub Pages; хостинг-провайдер регистрирует IP-адреса в целях безопасности согласно [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). Для полностью автономной работы без интернета откройте скачанный файл [index.html](index.html) локально.

#### 2. Передача тиража клиенту по ссылке
- **Архитектура URL-фрагмента**: клиентская ссылка содержит сжатую копию названия заказа, типа изделия и назначенных полей после символа `#`. Эта часть адреса не передаётся в HTTP-запросе страницы. Столбцы с ролью **«Пропустить»** и локальные цеховые поля (такие как `Вес, кг` спортсмена) автоматически исключаются из ссылки.
- **Отсутствие шифрования и отзыва**: любой получатель полной ссылки может прочитать список. Сжатие (`DEFLATE` + `Base64URL`) не является шифрованием, у ссылки нет срока действия или кнопки отзыва, и она может сохраняться в истории браузера, синхронизации буфера обмена или резервных копиях мессенджеров. Не включайте лишние персональные данные и отправляйте ссылку только ответственным за согласование лицам.
- **Ответ клиента**: отметки и комментарии к правкам хранятся только в открытой вкладке клиента, пока он сам не скопирует и не отправит итоговый текст в чат с производством. У студии Colibri Labs нет централизованной базы заказов для просмотра, восстановления или удаления.

#### 3. Условия использования
- **Назначение сервиса**: бесплатный инструмент (`$0`) можно свободно использовать для личных, командных и коммерческих производственных тиражей. Обрабатывайте и передавайте только те данные, на использование которых у вас есть законные основания и согласие. Сохраняйте исходную ведомость и экспортируйте исправленный CSV до закрытия вкладки.
- **Рекомендательный характер проверок и эскизов**: автоматические проверки носят справочный характер, а векторные карточки схематично показывают расположение текста. Перед запуском в печать, вышивку или гравировку обязательно сверьте орфографию, заготовки, физические размеры нанесения, регламенты спортивных федераций, шрифты, цвета ткани/краски и финальный производственный макет.
- **Код ревизии**: код вида `PROOF-XXXXXXXX-NNPCS` представляет собой короткую контрольную сумму `SHA-256` от данных заказа и общего числа изделий. Он помогает убедиться, что клиент и цех смотрят на одну и ту же версию списка, но не удостоверяет личность отправителя и не заменяет юридическую подпись.
- **Ограничение ответственности**: инструмент предоставляется по принципу «как есть» (as available); мы не гарантируем выявление абсолютно каждой ошибки исходного файла или бесперебойную доступность хостинга. Неотчуждаемые права по применимому законодательству сохраняются в полном объёме.
- **Контакты**: по вопросам конфиденциальности, обратной связи и поддержки пишите в Colibri Labs — [blackpirat888@gmail.com](mailto:blackpirat888@gmail.com) (пожалуйста, не прикладывайте к письмам файлы с персональными списками).

[llms.txt](llms.txt) · [Sitemap](sitemap.xml) · [Privacy & Terms](legal/index.html) · [Colibri Labs](mailto:blackpirat888@gmail.com)

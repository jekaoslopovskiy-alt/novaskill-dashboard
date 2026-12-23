# Changelog

## [2026-12-23] feature/novaskill-test-task (uncommitted — instant CF proxy)
- **Что сделано:** Добавлен Cloudflare Worker (`bot/cloudflare_worker/worker.js`) для мгновенной 24/7 доставки Telegram Webhook без HTTP `302` (`200 OK` сразу + `ctx.waitUntil` в Google Apps Script). В `bot/apps_script/Code.gs` добавлена дедупликация `CacheService` по `update_id` и функция `disableMinuteTrigger()`.
- **Затронутые файлы:** `bot/cloudflare_worker/worker.js`, `bot/apps_script/Code.gs`, `docs/STATE.md`, `docs/CHANGELOG.md`.
- **Проверка:** Worker `GET 200`, `setWebhook` → `Webhook was set`, `getWebhookInfo` → `pending_update_count: 0`, без `last_error_message`.

## [2026-12-23] feature/novaskill-test-task (uncommitted — 24/7 trigger)
- **Что сделано:** После проверки `getWebhookInfo` (Google Apps Script возвращает HTTP `302 Found` на POST, из-за чего Telegram бесконечно повторяет доставку) `webhook` снят (`deleteWebhook`), а `bot/apps_script/Code.gs` переведён на 24/7 `pollTelegramUpdates()` через минутный триггер с `LAST_UPDATE_ID` и `LockService` (без дублей строк и без ПК). Добавлена функция одноразовой настройки `setupMinuteTrigger()`.
- **Затронутые файлы:** `bot/apps_script/Code.gs`, `docs/STATE.md`, `docs/CHANGELOG.md`.
- **Проверка:** Воспроизведён `POST no-redirect: 302`, `setWebhook` + `getWebhookInfo` подтвердили причину, `deleteWebhook` выполнен, `setupMinuteTrigger` в Apps Script выполнен успешно (`17:15:52`).

## [2026-12-23] feature/novaskill-test-task (uncommitted)
- **Что сделано:** Добавлен режим Google Apps Script Web App для Telegram-бота (`@iloyou723_bot`) без Google Cloud и Service Account: создан `bot/apps_script/Code.gs` (блокировка `LockService`, проверка email, автосоздание листа `Задача 2` и заголовков), обновлён `bot/app/sheets.py` (`AppsScriptWriter`), `bot/app/config.py`, `bot/app/main.py`, `bot/.env.example`, `bot/README.md` и добавлены 5 новых unit-тестов (`bot/tests/test_apps_script.py`). Поддержка `gspread` сохранена как запасной вариант.
- **Затронутые файлы:** `bot/apps_script/Code.gs`, `bot/app/config.py`, `bot/app/sheets.py`, `bot/app/main.py`, `bot/.env.example`, `bot/README.md`, `bot/tests/test_apps_script.py`, `docs/STATE.md`, `docs/CHANGELOG.md`.
- **Проверка:** `bot\.venv\Scripts\pytest tests -v` (26/26 passed за 0,52 с), `py_compile` чист, токен подтверждён через Telegram `getMe` (`@iloyou723_bot`), live-проверка Apps Script `GET 200 {"ok":true,"sheet":"Задача 2"}` и `POST OK: 2026-12-23 12:01:57`.

## [2026-12-23] feature/novaskill-test-task (uncommitted — earlier)
- **Что сделано:** Реализован одностраничный интерактивный лендинг-отчёт NovaSkill (6 блоков, светлый executive-стиль, адаптив до `360 px`, переключатель периода `Июнь / Июль / Август`, переключатель воронки `Тёплые / Горячие`, калькулятор штата со слайдером смены `4–12` и графиками `6/1 ↔ 5/2`, модальное окно рекомендации с копированием вывода) и настроен workflow GitHub Pages. Добавлен Python-бот (`aiogram` v3 + `gspread`) с валидацией email, потокобезопасной записью на лист `Задача 2`, `.env.example`, `Dockerfile`, инструкцией и unit-тестами. По результатам браузерного QA исправлены склонения месяцев, перенос мобильного переключателя графика, обрезка полосы вечернего окна и контраст подписи `7 %` в воронке.
- **Затронутые файлы:** `.gitignore`, `AGENTS.md`, `.github/workflows/deploy.yml`, `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`, `src/*`, `bot/*`, `docs/STATE.md`, `docs/CHANGELOG.md`.
- **Проверка:** `npx tsc --noEmit && npm run build` (0 ошибок), `bot\.venv\Scripts\pytest bot\tests -v` (21/21 passed), `bot` imports OK, визуальная и интерактивная проверка в браузере на `1440×900` и `360×800` (все 4 интерактива и 4 фикса подтверждены).

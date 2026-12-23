# NovaSkill — Интерактивный отчёт и Telegram-бот интеграции с Google Sheets

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)
![Aiogram](https://img.shields.io/badge/Aiogram-3.x-2CA5E0?logo=telegram&logoColor=white)
![Tests](https://img.shields.io/badge/pytest-26%20passed-0A9EDC?logo=pytest&logoColor=white)

Репозиторий объединяет две связанные части проекта:

1. **Интерактивный аналитический лендинг-отчёт NovaSkill** — помогает принять решение о переходе от аутсорсингового отдела продаж к собственной команде и рассчитать необходимый штат по сменам и графикам.
2. **Telegram-бот записи email в Google Sheets** (лист `Задача 2`) — с валидацией ввода, защитой от дублей, двумя вариантами развёртывания (бессерверный 24/7 стек без ПК и Python-сервис на `aiogram` v3) и unit-тестами.

> Данные в дашборде носят демонстрационный характер (период наблюдения: **июнь — август 2026**).

---

## Часть 1. Интерактивный отчёт NovaSkill (корень репозитория)

Одностраничный веб-отчёт из **6 блоков** в светлом executive-стиле с полной адаптацией под мобильные экраны (до `360 px`):

- **Сводка и переключатель периода (`Июнь / Июль / Август`)** — ключевые метрики потока обращений и динамика относительно июня (`92 → 127 → 176` тёплых контактов в день, `9 → 14 → 18` горячих заявок).
- **Динамика спроса и пиковые окна** — распределение обращений по времени суток (`64%` потока в вечернем окне `18:30–22:30`), нагрузка в дни запусков (до `690` контактов/день и `86` горячих заявок).
- **Операционные показатели аутсорс-команды** — нагрузка на менеджера в смене (`9,2` в среднем в смене, `96` дозвонов, `118` сообщений) и скорость первого касания (медиана `8 ч 40 мин`, только `6%` ответов в первые `15 мин`).
- **Сравнительная воронка (`Тёплые` / `Горячие`)** — интерактивное переключение этапов конверсии: `7%` в полную оплату у тёплых контактов против `43%` у горячих (в **6,1 раза** выше).
- **Калькулятор штата** — слайдер числа менеджеров в смене (`4–12`), переключение графиков работы (`6/1 ↔ 5/2`), расчёт базового штата и штата с резервом `20%`, индикация статуса нагрузки (`дефицит` / `баланс` / `резерв`).
- **Итоговая рекомендация** — отдельный блок решения и модальное окно с готовым текстом вывода и копированием в буфер обмена.

---

## Часть 2. Telegram-бот → Google Sheets (`bot/`)

Бот принимает email от пользователя в Telegram, валидирует формат и дописывает строку на лист **`Задача 2`** Google Таблицы (с автосозданием листа и заголовков `Дата и время (МСК)`, `Email`, `Telegram ID`, `Username / Имя`, если лист ещё не создан).

### Архитектура 24/7 (Cloudflare Worker + Google Apps Script)

Google Apps Script отвечает на `POST`-запросы редиректом `HTTP 302`, из-за чего Telegram бесконечно повторяет доставку webhook. Чтобы бот работал мгновенно, без дублей и без включённого ПК, добавлен лёгкий прокси на **Cloudflare Workers**:

```mermaid
flowchart LR
    TG["Telegram User"] --> WH["Telegram Bot API (Webhook)"]
    WH -->|"POST JSON"| CF["Cloudflare Worker<br/>(worker.js)"]
    CF -->|"200 OK сразу"| WH
    CF -->|"ctx.waitUntil (POST)"| GAS["Google Apps Script<br/>(Code.gs)"]
    GAS -->|"CacheService (update_id)<br/>+ LockService"| GS[("Google Sheets<br/>лист «Задача 2»")]
```

### Поддерживаемые режимы работы

| Режим | Когда использовать | Особенности |
| --- | --- | --- |
| **Cloudflare Worker + Apps Script** | Нужна мгновенная работа 24/7 без сервера | Мгновенный `200 OK`, дедупликация по `update_id`, `LockService`, без JSON-ключа Google Cloud |
| **Apps Script Polling Trigger** | Без Cloudflare Worker | Минутный триггер `pollTelegramUpdates()` с `LAST_UPDATE_ID` и `LockService` |
| **Python (`aiogram` v3) + Apps Script** | Локальный запуск или свой VPS/Docker | `AppsScriptWriter` с опциональным `GOOGLE_APPS_SCRIPT_SECRET`, без Google Cloud Console |
| **Python (`aiogram` v3) + `gspread`** | Запасной режим для классического GCP | Работа через сервисный аккаунт (`GOOGLE_SHEET_ID` + credentials) |

Подробная инструкция по настройке бота вынесена в [`bot/README.md`](bot/README.md).

---

## Стек технологий

| Слой | Технологии |
| --- | --- |
| **Frontend (Отчёт)** | `React 19`, `TypeScript`, `Vite 8`, `Tailwind CSS v4`, `Recharts 3`, `lucide-react` |
| **Backend (Бот)** | `Python 3.11+`, `aiogram 3`, `gspread`, `google-auth`, `python-dotenv`, `tzdata` |
| **Serverless-контур** | `Cloudflare Workers` (`worker.js`), `Google Apps Script` (`Code.gs`) |
| **Качество и CI/CD** | `pytest` (`26 passed`), `tsc --noEmit`, `Docker`, `GitHub Actions` (GitHub Pages workflow) |

---

## Структура репозитория

```text
.
├── .github/workflows/deploy.yml   # Автосборка и публикация дашборда на GitHub Pages
├── src/
│   ├── App.tsx                    # Корневой компонент и состояние фильтров/калькулятора
│   ├── index.css                  # Дизайн-токены и стили Tailwind CSS v4
│   ├── data/
│   │   └── novaskill.ts           # Датасет отчёта, воронки и расчёт штата
│   └── components/
│       ├── Header.tsx             # Шапка отчёта и кнопка открытия вывода
│       ├── HeroSummary.tsx        # Сводка и переключатель периода (Июнь / Июль / Август)
│       ├── DynamicsSection.tsx    # Графики динамики спроса и пиков
│       ├── OperationsSection.tsx  # Нагрузка аутсорс-команды и скорость ответа
│       ├── FunnelSection.tsx      # Воронки Тёплые / Горячие
│       ├── StaffingSection.tsx    # Интерактивный калькулятор штата (6/1 ↔ 5/2)
│       ├── DecisionSection.tsx    # Блок управленческого решения
│       └── RecommendationModal.tsx# Модальное окно с копированием рекомендации
├── bot/
│   ├── app/
│   │   ├── main.py                # Точка входа aiogram v3 бота
│   │   ├── config.py              # Загрузка и валидация конфигурации из .env
│   │   ├── sheets.py              # AppsScriptWriter и запасной gspread-клиент
│   │   └── validators.py          # Проверка формата email
│   ├── apps_script/Code.gs        # Web App + LockService + дедупликация по update_id
│   ├── cloudflare_worker/worker.js# Прокси webhook (мгновенный 200 OK без HTTP 302)
│   ├── tests/                     # 26 unit-тестов (Apps Script, Sheets, валидация)
│   ├── Dockerfile                 # Контейнеризация Python-бота
│   ├── requirements.txt           # Зависимости Python
│   ├── .env.example               # Шаблон переменных окружения без секретов
│   └── README.md                  # Пошаговая настройка бота
├── docs/                          # STATE.md и CHANGELOG.md проекта
├── index.html                     # Входная HTML-страница
├── package.json                   # Скрипты и зависимости фронтенда
├── tsconfig.json                  # Конфигурация TypeScript
└── vite.config.ts                 # Конфигурация Vite (base: './' для GitHub Pages)
```

---

## Быстрый старт

### 1. Веб-отчёт NovaSkill
```bash
npm install
npm run dev        # http://localhost:5173
```

Проверка типов и production-сборка:
```bash
npx tsc --noEmit && npm run build
```

Для публикации на **GitHub Pages** в настройках репозитория выберите **Settings → Pages → Source: GitHub Actions** — workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) автоматически собирает и выкладывает `dist/` при push в `main`.

### 2. Python-бот (`bot/`)
```bash
cd bot
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux / macOS:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env   # Заполнить TELEGRAM_BOT_TOKEN и GOOGLE_APPS_SCRIPT_URL
python -m app.main
```

Запуск автотестов бота:
```bash
cd bot
pytest tests -v
```

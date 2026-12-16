<div align="center">

<img src="assets/banner.svg" alt="ShelfSpark — одно фото товара, готовый комплект визуалов" width="100%" />

<br />

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![next-intl](https://img.shields.io/badge/i18n-en%20%2F%20ru-7aa2ff?style=for-the-badge)](https://next-intl.dev/)

[![Stage](https://img.shields.io/badge/этап-1A%20scaffold%20принят-2ea043?style=for-the-badge)](#статус)
[![Tests](https://img.shields.io/badge/тесты-Vitest%20%2B%20Playwright-6E9F18?style=for-the-badge)](package.json)
[![License](https://img.shields.io/badge/лицензия-proprietary-lightgrey?style=for-the-badge)](#лицензия)

**Одно фото товара — готовый комплект визуалов для продавца.**

[English](README.md) · [Русский](README.ru.md)

</div>

---

## Что такое ShelfSpark?

ShelfSpark — многоязычный SaaS для небольших e-commerce брендов и продавцов. Продавец загружает несколько реальных фото товара, выбирает сценарий и формат площадки и получает согласованный комплект визуалов: товарные фото, lifestyle-сцены, карточки с выгодами и короткие шаблонные анимации — для проверки и экспорта.

В основе продукта — **сохранение товара**: реальный товар вырезается и накладывается поверх сгенерированного фона или шаблона, а текст и логотипы рендерятся кодом, а не рисуются моделью. Так этикетки остаются читаемыми, текст — редактируемым, а бренд — единым.

> **Статус:** это ранний **1A scaffold** — локализованный Next.js UI и проверенный toolchain. Auth, workspace, загрузка фото, AI-генерация, биллинг и платежи **ещё не реализованы**. Подробности — в разделах [Статус](#статус) и [Roadmap](#roadmap).

---

## Что уже есть

- **Мультиязычность с первого дня** — locale routing `en` / `ru`, ICU-сообщения, fallback на английский, проверки псевдо-локализации.
- **Честный UI** — стартовый экран не выдаёт себя за рабочий кабинет; неизвестные локали и пути возвращают настоящий HTTP 404.
- **Доступность** — фокус с клавиатуры, поддержка reduced motion, проверенная контрастность, мобильная ширина 375px.
- **Строгий toolchain** — Next.js 16.5, React 19.1, TypeScript 5.8 strict, ESLint 10 flat config, Vitest 5, Playwright 1.55.
- **Воспроизводимая установка** — закреплены Node `>=22.15.0 <23`, npm `10.9.2`; runbook чистой установки — в [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

---

## Технологический стек

| Слой | Выбор |
| --- | --- |
| Фреймворк | Next.js 16.5 (App Router, `src/proxy.ts`) |
| UI | React 19.1 |
| Язык | TypeScript 5.8 (strict) |
| i18n | next-intl 4.14 (`en`, `ru`) |
| Линтер | ESLint 10.16 + `eslint-config-next` 16.5 (flat config) |
| Unit-тесты | Vitest 5.1 + Vite 6.4 |
| E2E-тесты | Playwright 1.55 (Chromium, production server) |
| Runtime | Node.js `>=22.15.0 <23`, npm `10.9.2` |

Запланировано для следующих срезов (ещё не установлено): PostgreSQL + Drizzle/SQL-миграции, Better Auth (кандидат), приватное S3-compatible хранилище, Node-воркер и очередь на PostgreSQL.

---

## Быстрый старт

```bash
# 1. Установка зависимостей
npm install
# (если package-lock.json присутствует, используйте `npm ci`)

# 2. Запуск dev-сервера
npm run dev
# откройте http://localhost:3000 — редирект на /en или /ru

# 3. Проверки
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

> `npm run test:e2e` поднимает production-сервер (`next start`) и запускает Chromium-тесты. Браузер ставится один раз: `npm exec -- playwright install chromium`.

---

## Структура проекта

```text
src/
  app/[locale]/          локализованные страницы App Router, layout, error, not-found
  components/            LanguageSwitcher, LoadingState
  i18n/                  routing, request config, catalog fallback
  proxy.ts               locale routing и политика 404 (Next.js 16 proxy)
messages/
  en.json, ru.json       словари интерфейса
e2e/
  home.spec.ts           проверки локалей, 404, клавиатуры, mobile, псевдо-локализации
docs/
  PRODUCT.md             продукт, UX, i18n, границы MVP
  ARCHITECTURE.md        целевой стек, pipeline, биллинг, безопасность
  AI-PROVIDERS.md        критерии runtime-провайдеров и evals
  BUSINESS.md            гипотезы подписок и юнит-экономики
  COMPLIANCE-OPERATIONS.md  Австралия, приватность, эксплуатация, release gates
  DEVELOPMENT.md         локальная настройка и runbook проверок
  STATUS.md              текущее состояние и следующая задача
  TASK-1B-PLAN.md        план auth / workspace / приватной загрузки
```

---

## Статус

| Область | Состояние |
| --- | --- |
| 1A scaffold (R1–R3) | ✅ Принят после независимого review |
| Локализованный UI (`en` / `ru`) | ✅ Реализован |
| Lint / typecheck / unit / build / E2E | ✅ Проходят на проверенном дереве |
| Auth и workspace (1B.1) | 🗓 Запланировано |
| Приватные проекты и PostgreSQL (1B.2) | 🗓 Запланировано |
| Приватная загрузка / удаление фото (1B.3) | 🗓 Запланировано |
| AI-генерация, кредиты, очередь | 🗓 Будущие срезы |
| Биллинг и платежи | 🗓 Будущие срезы |

Текущие проверки и известные ограничения — в [docs/STATUS.md](docs/STATUS.md). `npm audit` на момент проверки сообщил 0 известных находок — это не гарантия безопасности.

---

## Roadmap

```mermaid
flowchart LR
    A["1A · Scaffold<br/>Next.js · i18n · тесты"] --> B["1B · Auth и workspace"]
    B --> C["1B · Приватные проекты<br/>PostgreSQL + RLS"]
    C --> D["1B · Приватная загрузка<br/>quarantine · S3"]
    D --> E["2A · Кредиты и очередь<br/>ledger · worker"]
    E --> F["2B · Image pipeline<br/>product-preserving"]
    F --> G["2C · Motion Ad<br/>шаблонная анимация"]
    G --> H["3 · Биллинг и бета"]
```

- **1A — готово.** Локализованный scaffold, проверенный toolchain, production E2E.
- **1B — следующий шаг.** Auth, личный workspace, приватные проекты, безопасная загрузка и удаление фото.
- **2A — кредиты и очередь.** Append-only ledger, резервы, outbox, воркер, fixture adapter.
- **2B — image pipeline.** Product-preserving композиция, редактируемый рендер текста, brand kit.
- **2C — Motion Ad.** Контролируемая шаблонная анимация; генеративное видео выключено до evals.
- **3 — биллинг и бета.** Hosted checkout, вебхуки, юридические страницы, закрытая бета.

---

## Документация

| Документ | Содержание |
| --- | --- |
| [PRODUCT](docs/PRODUCT.md) | Сценарии, границы MVP, UX, i18n и дизайн |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Целевой стек, модули, pipeline, инварианты биллинга, безопасность |
| [AI-PROVIDERS](docs/AI-PROVIDERS.md) | Критерии runtime-провайдеров, capability registry, evals |
| [BUSINESS](docs/BUSINESS.md) | Гипотезы подписок, кредиты, юнит-экономика |
| [COMPLIANCE-OPERATIONS](docs/COMPLIANCE-OPERATIONS.md) | Австралия, приватность, retention, release gates, runbooks |
| [DEVELOPMENT](docs/DEVELOPMENT.md) | Локальная настройка, runbook чистой установки, playbooks |
| [STATUS](docs/STATUS.md) | Текущее состояние, проверки, следующая задача |
| [TASK-1B-PLAN](docs/TASK-1B-PLAN.md) | Решения и план следующего среза |

---

## Принципы

- **Главный герой — продукт.** Один понятный CTA, крупная область результата, минимум служебных панелей.
- **Честные состояния.** Никаких фиктивных таймеров, ложных бейджей «100% approved» и скрытых заглушек в рабочем пути.
- **Приватность по умолчанию.** Фото клиентов приватны, signed URL короткоживущие, в логах нет секретов и signed URL.
- **Изоляция tenant на сервере.** Proxy/middleware — не граница авторизации; проверки membership живут в server handlers и слое доступа к данным.
- **Деньги — append-only.** Кредиты — целые единицы с резервами и ledger, а не изменяемый баланс.
- **Никаких платных вызовов в CI.** Runtime AI-провайдеры и платёжные провайдеры ещё не выбраны.

---

## Лицензия

Proprietary — © 2026 Yuribron. Все права защищены. ShelfSpark — рабочее название; товарные знаки, домен и регистрация компании не финализированы.

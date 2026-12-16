# План 1B — приватный проект и фото

## Статус
Планирование; реализация не начата. 1A принят после независимого review. До отдельного решения владельца не устанавливать auth/ORM/storage dependencies, не создавать миграции, не поднимать инфраструктуру с admin-правами и не загружать реальные клиентские фото.

## Цель и границы
Добавить регистрацию/сессию и workspace membership, приватные проекты, затем безопасную загрузку, просмотр и удаление фото. Это локальный вертикальный срез с тестовыми tenant и синтетическими fixtures; не production-запуск.

Вне 1B: AI/runtime API, генерация, очередь/worker, кредиты/ledger, checkout/платежи, generative video и production deployment. Runtime-провайдер и storage vendor не выбраны.

## Предлагаемое разбиение

### 1B.1 — Auth и workspace
- Выбранная auth-система выдаёт и проверяет серверную identity/session; UI не является границей авторизации.
- Предлагаемый MVP default: один personal workspace на аккаунт, membership в модели данных, без invites и multi-seat до отдельного решения.
- Каждая операция workspace проверяет membership на сервере. Идентификатор из URL/body не считается доказательством доступа.
- Проверить session/cookie/CSRF policy, signup abuse limits, восстановление доступа и удаление аккаунта до выбора реализации.

### 1B.2 — Приватный проект
- Create/list/read/update/delete проекта с tenant-scoped запросами и закрытым по умолчанию доступом.
- Два независимых тестовых tenant; проверять list, object IDOR, update/delete и отказ anonymous.
- PostgreSQL schema и migration tool выбираются владельцем до первой миграции. Ограничения, foreign keys и нужные индексы проверяются на реальной локальной БД.
- Рекомендация по defense-in-depth: всегда оставить серверные membership checks и workspace-scoped queries. Отдельно решить, применять ли PostgreSQL RLS; при выборе RLS тестировать под runtime role без ownership/BYPASSRLS и задавать workspace context только транзакционно, не session-scoped через connection pool.

### 1B.3 — Private upload и delete
- После auth/quota check создавать upload intent с непрогнозируемым quarantine key; storage остаётся private, публичные ACL запрещены.
- Сервер проверяет реальный формат/сигнатуру, размер и pixel limits; безопасно декодирует и повторно кодирует; удаляет EXIF/GPS. Quarantine object становится approved asset только после валидации.
- Предварительная рекомендация форматов: JPEG, PNG, WebP; не принимать SVG, PDF, анимированные файлы и произвольные URL в первом срезе. Форматы, включая HEIC, подтвердить до реализации.
- Upload/download signed URLs — bearer credentials: короткий утверждённый TTL, не логировать; ограничения уже выданной ссылки до истечения TTL раскрыть пользователю.
- Delete немедленно отзывает будущий доступ и ставит tombstone; cleanup удаляет оригиналы/производные/временные объекты. Late upload/callback не может восстановить удалённый asset. TTL неуспешных upload intents, backups и restore policy согласовать отдельно.
- Integration tests должны использовать реальный локальный PostgreSQL и S3-compatible storage, а не in-memory mock. Только синтетические изображения.

## Решения владельца до реализации

1. **Auth:** managed auth или self-hosted library? Нужна ли открытая регистрация или invite-only? Выбрать email/password, magic link или другой стартовый способ. До выбора конкретного продукта проверить актуальные docs, поддержку Next 16, DPA/data region, цену, license/terms и export/delete пути.
2. **Local PostgreSQL:** доступен ли уже Docker Desktop? Выбрать контейнерный PostgreSQL либо установленный локально PostgreSQL; ничего не устанавливать с admin-правами без разрешения.
3. **ORM/migrations:** подтвердить кандидата `Drizzle + SQL migrations` из `ARCHITECTURE.md` либо выбрать альтернативу. Сначала проверить актуальные версии, Node/Next support, license и план безопасного reset/restore.
4. **Tenant isolation:** подтвердить обязательный app-level membership check плюс workspace-scoped SQL; решить, добавлять ли PostgreSQL RLS. Если RLS не выбирается, зафиксировать альтернативные DB-level защитные меры и тесты.
5. **Local private storage:** разрешить исследовать MinIO как local S3-compatible кандидат либо предложить другой вариант. Это не означает выбор production storage, создание аккаунта или платный сервис; проверить лицензию, поддержку, lifecycle и test fidelity перед установкой.
6. **Численные лимиты:** подтвердить или изменить предложенные в `PRODUCT.md` 1–5 фото на проект. Указать max bytes на файл, max width/height или pixels, max photos/project и storage quota/workspace. Значения должны быть согласованы с image decoder/resource limits и будущей ценой storage/egress.
7. **Retention/delete:** задать сроки для незавершённых upload intents/quarantine, оригиналов и производных, проекта после delete, backups и account deletion. Отдельно утвердить TTL upload/download signed URLs и допустимое окно физической очистки после tombstone.

## Критерии приёмки 1B
- Два tenant не могут перечислить, прочитать, изменить, удалить или получить download URL для чужих проектов/assets; тесты выполняются через выбранную auth, PostgreSQL и storage.
- Anonymous и неподходящая membership получают отказ без утечки существования чужого объекта.
- Upload отклоняет неподдерживаемый/поддельный/превышающий лимиты файл, не обходит quota и не сохраняет опасный оригинал как approved asset.
- Приватность обеспечена на storage уровне; signed URLs ограничены по scope/TTL и отсутствуют в логах.
- Delete закрывает дальнейший доступ, обрабатывает активные uploads и late callbacks, проверяет cleanup и документирует судьбу уже выданных URL/backups.
- Миграции проверены на пустой локальной БД; есть проверенный reset/restore сценарий без production действий.
- en/ru UI имеет loading/empty/error, лимиты объяснены до upload, клавиатурная навигация доступна; E2E проверяет оба языка.

## Порядок после согласования
Сначала выбрать и проверить зависимости/поставщиков, затем реализовать только 1B.1; после review и интеграционных тестов — 1B.2; upload/delete начинать последним отдельным срезом после утверждения лимитов и retention. Никаких commit, deploy, платных сервисов или production migrations без отдельного разрешения.

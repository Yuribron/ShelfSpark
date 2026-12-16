# Архитектура — ADR-001 (целевая; scaffold частично реализован)

## Реализация и границы приёмки
R1 изолировал проверки, R2 завершил локализованный UI, а R3 закрыл toolchain и production E2E; 1A принят после независимой итоговой приёмки. Текущий статус — в [STATUS](STATUS.md); [AUDIT-1A](AUDIT-1A.md) описывает исторический snapshot до ремонта R1/R2. Backend, БД, auth, worker, storage, billing и AI ниже — целевой план, не готовые модули. Точные установленные версии — в package.json/lockfile; поддержку/совместимость проверять отдельно.

## Стек и границы
Текущий scaffold: TypeScript strict + Next.js + next-intl. Предложены для следующих срезов: PostgreSQL + Drizzle/SQL migrations, Zod, готовый поддерживаемый auth, private S3-compatible storage, отдельный Node worker. Очередь на PostgreSQL, например pg-boss после проверки актуальной поддержки. Vitest и Playwright. Модульный монолит; без Redis/Kubernetes/vector DB на старте.

Контролируемый renderer изображений/видео: SVG/Canvas/Sharp и FFmpeg в изолированном worker после проверки лицензий библиотек, шрифтов и кодеков. Не исполнять пользовательские команды, HTML/JS или выражения renderer. Не подставлять пользовательский текст в shell. Шаблоны — собственные, версионированные и ограниченные.

Хостинг Node-приложения, долгоживущий worker, managed PostgreSQL и object storage выбираются по доступности, региону, DPA и стоимости. Австралийская компания не означает автоматическое размещение данных только в Австралии. Облачные аккаунты и расходы не создаются без владельца.

## Модули и сущности
identity/workspaces, products/assets, templates/brand, generation/providers, billing/ledger, exports/localization, moderation/support.

User, Workspace, Membership, ProductProject, Asset, BrandKit, TemplateVersion, GenerationJob, GenerationAttempt, ProviderRequest, Export, CreditAccount, CreditLedgerEntry, CreditReservation, Subscription, PaymentEvent, PriceQuote, ConsentRecord, AuditEvent, OutboxEvent.

workspace_id обязателен на принадлежащих клиенту сущностях. SQL-запросы и storage access scoped по workspace; проверять membership на сервере. Middleware/proxy для locale routing не является границей tenant-авторизации: проверки обязательны в server handlers/actions и слое доступа к объектам. Admin не получает бессрочные публичные ссылки на клиентские файлы.

## Upload pipeline
Browser получает короткоживущий upload URL после auth и quota check → приватный quarantine key → сервер валидирует реальный файл/сигнатуру/размер/число пикселей → безопасный decode/re-encode и удаление EXIF/GPS → approved asset. Лимиты также на число файлов и суммарное хранилище. Ограничить decompression bombs, анимации, архивы и неподдерживаемые форматы. SVG/PDF/произвольные URL не принимать в первом MVP.

Процессор файлов изолирован по CPU/RAM/time; обновляется; доступ к сети минимален. Пользователь подтверждает права на фото/бренд/изображённых людей. Оригинал не перезаписывается; transformed assets имеют lineage. Никаких клиентских фото в git/fixtures/coding prompts.

## Product-preserving image pipeline
Проверка качества входа → segmentation/mask с ручной корректировкой → генерация фона либо собственный template → композиция исходного товара и отдельной тени → текст/логотип renderer → quality checks → private preview → export после проверки пользователя.

Не менять геометрию упаковки, текст этикетки и логотип с помощью LLM. Даже compositing может потерять края/прозрачность; хранить оригинал и давать before/after. Inpainting/image editing и generative video — отдельные capability-gated процессы, не «улучшение» по умолчанию.

## Асинхронная state machine
created → validated → credits_reserved → queued → submitted → processing → succeeded.
Ветки: rejected, failed, cancel_requested, cancelled, provider_status_unknown, reconcile_required, expired.

Статус клиента и фактический статус провайдера разделены. GenerationAttempt хранит provider request ID, quote/prompt/model/template versions, тайминги и оценку/фактическую стоимость без секретов. Повторное выполнение очереди не создаёт новый provider request без проверки ранее сохранённого состояния.

Provider timeout/потеря ответа после submit — неоднозначный исход: не retry blindly. Использовать provider idempotency key/status API, если документированы; иначе ограниченное reconciliation/manual review. Не обещать exactly-once при отсутствии поддержки внешнего API. Прерывание вкладки не отменяет worker. Cancel не обещает возврат уже потраченных денег провайдера; пользовательская политика списания отдельно и заранее раскрыта.

## Биллинг-инварианты
Суммы денег — integer minor units + currency; кредиты — целые единицы, не float. Quote immutable, с TTL, operation/model/quality/duration/count и server-side price version. Цена клиента игнорируется.

При запуске одной транзакцией: проверить membership, лимиты и баланс, создать unique operation key, зарезервировать сумму, сохранить job и outbox. Available = posted credits − posted debits − active reservations. Account row locking/serializable transaction и unique constraints предотвращают конкурентный overdraft. Суммарные инварианты покрыты integration tests с реальной БД.

При успехе один capture зарезервированных кредитов; при подтверждённом техническом отказе release по политике. Unknown status не приводит к автоматическому release и повторному запуску. Резервы имеют срок и reconcile workflow, чтобы не зависать навсегда. Не «исправлять баланс» незаметным UPDATE: ledger append-only, корректировки отдельными entries.

Частично успешный pack имеет заранее утверждённую политику по элементам и хранит child jobs/allocations. Повторная генерация по желанию клиента — новая подтверждённая операция; technical retry не является повторной покупкой, а provider expense учитывается отдельно.

## Подписки и платежи
Кандидат: Stripe для подходящего австралийского юрлица после проверки onboarding, тарифов, currencies, tax и допустимого бизнеса; альтернатива — подходящий Merchant of Record с проверкой договора. Ни один вариант не считается подключённым.

Hosted checkout/customer portal снижает PCI scope, но не отменяет ответственность. Webhook signature проверяется на raw body, event ID уникален, обработка транзакционна и переживает дубликаты/перестановку. Browser redirect не выдаёт кредиты. Subscription credits начисляются по факту оплаченного invoice и unique billing period. Upgrade/downgrade/cancellation/proration/refund/dispute имеют явные правила и тесты. Старое событие не должно откатывать более новое состояние: reconcile с авторитетным API провайдера.

## Provider boundary
Владелец использует OpenRouter через IDE Zed для coding-задач; эта dev-среда не является частью runtime приложения. Runtime-провайдер и модель ShelfSpark пока не выбраны. Для выбранного API/маршрута требуется отдельный adapter и предварительная проверка актуальной документации, коммерческих прав, приватности, стоимости, лимитов и поддерживаемых capabilities.

Внутренний интерфейс capabilities/quote/submit/status/cancel/fetchResult, где unsupported operations явны. Не все провайдеры поддерживают cancel/status/seed/edit. Токены только в secret storage. Provider result URL — недоверенный: allowlist, HTTPS, проверка DNS/IP/redirect, timeout и размер; загрузить в своё private storage после валидации, не раздавать вечный upstream URL.

## Безопасность и приватность
Object-level auth, RBAC, admin MFA, session/CSRF policy, parameterized SQL, safe text rendering, CSP, rate limits и антифрод signup/generation. Защита от SSRF и инъекций renderer; signed URL — bearer credential, не логировать и минимизировать TTL. Не менять content moderation для обхода отказов провайдера. Удаление проекта ставит tombstone; late callbacks/results не восстанавливают удалённые assets.

## Проверки
Unit: quotes/rounding, credit invariants, state transitions, locale completeness, template bounds.
Integration PostgreSQL: конкурентные резервы, webhook duplicates/out-of-order, partial packs, lost responses, cancellation races, tenant isolation, outbox retries.
E2E: signup → upload → quote → test checkout → async generation fixture → preview → export → cancel subscription → delete project; минимум два языка и клавиатура/mobile.
AI evals отдельно от CI: paid, opt-in, dataset с правами, acceptance rubric. Production API в обычных тестах выключен.

## Наблюдаемость
Job latency/failure/unknown status, queue age, reserved credits age, provider billed cost vs internal estimate, accepted output cost, payment reconciliation, storage/egress, delete backlog. Логи без сырого фото, signed URLs, ключей и полного prompt пользователя. Версии моделей/шаблонов/прайса доступны для расследования.

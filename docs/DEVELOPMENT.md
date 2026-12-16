# Разработка ShelfSpark

## Текущее состояние
R1, R2, R3 и 1A приняты после независимого read-only review. Старые lint/unit failures в [AUDIT-1A.md](AUDIT-1A.md) относятся к исходному snapshot, а не к текущему дереву. Текущие проверки и ограничения фиксируются в [STATUS.md](STATUS.md). Auth, workspace, storage, миграции, CI, AI и платежи ещё не реализованы.

Рабочая папка владельца: `C:\Users\yurib\Desktop\ZD\ShelfSpark`; основная IDE — Zed. Владелец использует API OpenRouter для coding-задач через IDE; это не runtime-подключение продукта. На момент подготовки инструкций Git-репозиторий отсутствует. Его инициализацию согласовать отдельно; commit требует разрешения.

## Порядок работы агента
1. Открыть ShelfSpark как корень workspace в Zed; прочитать [AGENTS.md](../AGENTS.md) и STATUS. Явно сверить активный проект и модель; не открывать глобальные настройки IDE или секреты без разрешения.
2. Обследовать относящиеся файлы и доступный diff. Если Git или STATUS отсутствует, явно сообщить. Не читать соседний AIMusicChart, секреты и клиентские материалы.
3. Прочитать только документы по задаче. Предложить небольшой срез, критерии приёмки и риски; существенные решения согласовать до реализации.
4. Вносить изменения инструментами редактирования; не перезаписывать чужие изменения. Пользовательские строки — через i18n, код и идентификаторы — на английском.
5. Выполнить настроенные проверки, просмотреть итоговые изменения и обновить STATUS: что сделано, что действительно проверено, ограничения и следующий шаг.
6. Не выполнять commit/deploy, покупку услуг, платные API-вызовы, production-миграции и реальные платежи без отдельного разрешения.

Наличие `.gitignore` не защищает уже отслеживаемые файлы и не заменяет контроль доступа или проверку diff. Настоящие ключи и клиентские фото не должны попадать в репозиторий.

## Первый этап — сначала ремонт/приёмка 1A, затем согласование 1B
R1, R2, R3 и 1A приняты после независимой приёмки. Следующий шаг — согласовать решения из [TASK-1B-PLAN.md](TASK-1B-PLAN.md) по актуальному [STATUS.md](STATUS.md); реализацию не начинать до их утверждения. Рабочий процесс coding-моделей через OpenRouter и Zed описан в [AI-WORKFLOW.md](AI-WORKFLOW.md).
Цель: локальная техническая основа и безопасная приватная загрузка фото в проект. Это ещё не AI-генератор и не весь MVP из PRODUCT. Никаких production-интеграций, подписок или списаний на этом этапе.

### Решения и незакрытые gates
1A scaffold принят после независимого review. Зафиксированы Next.js 16.5.0 + strict TypeScript + next-intl 4.14.4, Node `>=22.15.0 <23`, npm 10.9.2 и lockfile. Это не означает выбора auth, БД или storage provider; новые версии/поставщики проверять по актуальным официальным источникам до интеграции.
- До 1B выбрать auth/signup policy, способ локального запуска PostgreSQL, private S3-compatible storage и ORM/migrations; оценить RLS и права runtime DB role. Проверить поддержку, лицензии, privacy и условия; не устанавливать инфраструктуру с admin-правами.
- Предлагаемый минимум локалей для разработки — en и ru плюс pseudo-localization; публикация локалей только после human QA. Остальные языки остаются планом.
- Согласовать форматы фото, численные лимиты байтов/пикселей/квот и срок жизни signed URLs до реализации upload.
- Согласовать Git-инициализацию и подход к CI. Хостинг, платёжного поставщика и production-регионы этот этап не утверждает.

### Срез 1A: scaffold и локализованный UI
R1 изолировал lint/Vitest; R2 добавил честный preview UI, en/ru switcher, locale validation/fallback, localized recovery states и keyboard/mobile checks. R2 review и R3 выполнены; 1A принят после независимой итоговой приёмки. Генерация и checkout недоступны. Критерии ниже описывают полную приёмку 1A.

Приёмка:
- Документирован воспроизводимый локальный запуск с чистой установкой по lockfile.
- Настроены и действительно выполнены lint, typecheck, unit, build и относящийся smoke E2E.
- en/ru не показывают missing keys; проверены fallback, длинные строки, клавиатура и focus.
- Нет ключей, клиентских данных, внешних AI-запросов и скрытых production-заглушек.

### Срез 1B: приватный проект и фото — только после принятого 1A
После review scaffold: готовый auth → workspace → создание проекта → приватная загрузка → валидация → просмотр своего фото → удаление. Не считать обычный preview результатом AI.

Приёмка:
- Два тестовых tenant не получают чужой project/asset/download URL при подмене ID.
- Upload проходит quarantine, проверку сигнатуры, размера и пикселей, безопасный decode/re-encode с удалением EXIF/GPS. Используются синтетические fixtures; произвольные URL, SVG и PDF не принимаются.
- Обработка ограничена по ресурсам; исходники и производные файлы приватны. Signed URLs короткоживущие и не попадают в логи.
- Есть loading/empty/error, понятный отказ по лимитам и клавиатурная навигация; строки локализованы.
- Удаление закрывает выдачу новых URL и дальнейшую обработку; поведение ранее выданных URL до истечения TTL явно описано и проверено. Late jobs не восстанавливают удалённые assets.
- Unit/integration с реальными локальными PostgreSQL и storage, build и E2E en/ru фактически пройдены. Миграции проверены на локальной пустой БД; задокументированы безопасный запуск и восстановление без production-действий.

### После первого этапа
Следующий отдельный план: серверный quote → атомарный reserve/ledger/outbox → async job → детерминированный fixture adapter → фиксация результата и capture при успехе → preview/export. Подтверждённый отказ ведёт к release по политике, неоднозначный исход — к reconcile без слепого повтора. Тестовые кредиты и результаты явно обозначаются; fixture adapter не включается незаметно в production.

Затем — product-preserving композиция с проверенным инструментом маски и собственным шаблоном; после этого отдельно разрешённый smoke test выбранного runtime API с заранее заданным бюджетом. Расходы coding-разработки, синтетических evals и runtime учитываются раздельно. Motion Ad — template animation; generative video остаётся выключенным до проверки API, прав и evals. Платёжная интеграция — отдельный согласованный срез.

## Проверки по мере появления инструментов
- Для документации: существование ссылок, согласованность статусов, отсутствие ложных команд запуска и утверждений о реализации.
- Для приложения: реальные команды из package manifest и CI; не придумывать имена скриптов. К результату приложить команды, exit codes и ограничения среды.
- Unit: i18n, валидация, затем quotes и state transitions.
- Integration: tenant isolation и upload/delete; затем конкурентные резервы, idempotency, outbox, webhook duplicates и unknown provider status.
- E2E: текущий вертикальный срез с синтетическими данными, минимум два языка и клавиатура.
- Обычный CI не использует настоящие AI-генерации и production-платежи. Не читать локальные секреты ради диагностики.

Среда проверки: Node.js 22.15.0, npm 10.9.2; manifest закрепляет Node `>=22.15.0 <23` и `packageManager: npm@10.9.2`. Next.js и `eslint-config-next` 16.5.0, ESLint 10.16.0, Vite 6.4.6, Vitest 5.1.2; React 19.1.1, next-intl 4.14.4. В изолированной чистой копии прошли `npm ci`, lint, typecheck с `next typegen`, 9 unit-тестов, production build, 6 production-server E2E, повторные lint/unit и `npm audit` (0 findings на момент проверки). `npm ci` выводит известные peer metadata warnings для части ESLint-плагинов и deprecated optional peer `whatwg-encoding`; детали и `npm ls eslint --all` exit 1 зафиксированы в [STATUS.md](STATUS.md). `.env.example`, auth, storage и процедуры миграций относятся к 1B и ещё не добавлены. Фоновые процессы останавливать shell-командой по проверенному PID; не обещать остановку через Ctrl+C.

### PowerShell: чистая установка и production-проверки

Запускать из корня проекта. Копируется только приложение и конфигурация в уникальную временную папку: `.env*`, `node_modules`, `.next`, отчёты и прочие generated paths не копируются. `next typegen` создаёт `next-env.d.ts` и route types в чистой копии. Временная папка удаляется только по точному пути, созданному этим запуском.

```powershell
$ErrorActionPreference = 'Stop'
$source = (Get-Location).Path
$validation = Join-Path $env:TEMP ("shelfspark-r3-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $validation | Out-Null

try {
  $files = @(
    'package.json', 'package-lock.json', 'eslint.config.mjs',
    'next.config.ts', 'playwright.config.ts', 'vitest.config.ts', 'tsconfig.json'
  )
  foreach ($file in $files) {
    Copy-Item -LiteralPath (Join-Path $source $file) -Destination $validation
  }
  foreach ($directory in @('src', 'e2e', 'messages')) {
    Copy-Item -LiteralPath (Join-Path $source $directory) -Destination $validation -Recurse
  }

  Push-Location $validation
  try {
    $steps = @(
      @{ Name = 'npm ci --no-audit'; Args = @('ci', '--no-audit') },
      @{ Name = 'npm exec -- playwright install chromium'; Args = @('exec', '--', 'playwright', 'install', 'chromium') },
      @{ Name = 'npm run lint'; Args = @('run', 'lint') },
      @{ Name = 'npm run typecheck'; Args = @('run', 'typecheck') },
      @{ Name = 'npm test'; Args = @('test') },
      @{ Name = 'npm run build'; Args = @('run', 'build') },
      @{ Name = 'npm run test:e2e'; Args = @('run', 'test:e2e') },
      @{ Name = 'npm run lint (post-artifacts)'; Args = @('run', 'lint') },
      @{ Name = 'npm test (post-artifacts)'; Args = @('test') },
      @{ Name = 'npm audit'; Args = @('audit') }
    )
    foreach ($step in $steps) {
      $npmArgs = $step.Args
      & npm @npmArgs
      $exitCode = $LASTEXITCODE
      Write-Host ("{0} -> exit {1}" -f $step.Name, $exitCode)
      if ($exitCode -ne 0) {
        throw ("{0} failed with exit code {1}" -f $step.Name, $exitCode)
      }
    }
  }
  finally {
    Pop-Location
  }
}
finally {
  Remove-Item -LiteralPath $validation -Recurse -Force
}
```

Последний прогон этого runbook завершился `npm audit` с exit 0 и 0 findings. `npm ci` всё ещё выводит peer/deprecation warnings, описанные в STATUS; не подавлять их и перепроверять после обновлений зависимостей.

## Playbooks
- **AI-провайдеры:** OpenRouter через Zed используется владельцем для coding-задач, не для runtime продукта. Runtime-провайдер/модель не выбраны; перед интеграцией проверить контракт, capabilities, права, стоимость и обработку данных. Не проверять production-ключ и не отправлять реальные фото без отдельного разрешения.
- **Неоднозначный submit:** не повторять платный запрос вслепую, не освобождать резерв по одному timeout; следовать reconciliation из [ARCHITECTURE.md](ARCHITECTURE.md).
- **Биллинг:** до подключения определить правила кредитов из [BUSINESS.md](BUSINESS.md), проверить подписи, дубликаты и порядок webhook; browser redirect не начисляет кредиты.
- **Выпуск и инциденты:** использовать gates и runbooks из [COMPLIANCE-OPERATIONS.md](COMPLIANCE-OPERATIONS.md). Локально пройденные тесты не заменяют privacy/legal review и разрешение на deploy.

# Backend (Express + Mongo + Redis cache)

API для получения курсов ЦБ и хранения истории.

## Запуск
- Локально: `yarn install` в корне, затем `yarn workspace backend dev` (порт 3000).
- Сборка: `yarn workspace backend build`, прод: `yarn workspace backend start` (использует dist/).
- Докер: `docker compose up --build` из корня.

## Переменные окружения (ключевые)
- `PORT` — порт API (по умолчанию 3000).
- `MONGO_URI` — строка подключения MongoDB.
- `CORS_ORIGIN` — список разрешённых origin через запятую или `*`.
- `TRUST_PROXY` — `false|true|loopback|число`; если API стоит за nginx/ingress, выставьте `TRUST_PROXY=true` или hops-count, чтобы `req.ip` и rate-limit работали корректно.
- `CBR_BASE_URL`, `CBR_TIMEOUT_MS` — параметры запросов к ЦБ.
- `SWAGGER_ENABLED`, `SWAGGER_SERVER_URL` — управление Swagger `/docs`.
- `REDIS_URL` — если задан, кэш и rate-limit используют Redis, иначе fallback в память.

## Заметки по безопасности/прод-настройке
- IP берётся из `req.ip` (с учётом `trust proxy`), пользовательские X-Forwarded-For игнорируются.
- rate-limit — 120 req/мин, при наличии Redis использует общий store; helmet включает COOP, referrer-policy, CSP (в prod).
- `/ready` не падает при недоступности Redis — работает in-memory кэш, статус `redis` отражён в ответе.

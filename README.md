# CBR Client

Простое приложение для получения курсов USD/EUR/CNY (и любых выбранных валют) к RUB через официальный XML API ЦБ РФ с хранением истории запросов в MongoDB. Фронт на Vue 3, API на Express + MongoDB.

## Стек
- Backend: Node 20, Express 5, MongoDB (mongoose), fast-xml-parser, Luxon, pino, Swagger.
- Frontend: Vue 3 + Vite, Pinia, Axios, Bootstrap (SCSS).
- DevOps: Docker Compose, nginx для фронта, Redis (кэш, опционально).

## Быстрый старт (Docker Compose)
1. (Опционально) Скопируйте env для бэкенда: `cp backend/.env.example backend/.env` — можно оставить значения по умолчанию.
2. Соберите и поднимите всё: `docker compose up --build`.
3. Откройте:
   - Фронт: http://localhost:5173
   - API: http://localhost:3000
   - Swagger: http://localhost:3000/docs

В docker-compose поднимаются сервисы: `mongo`, `redis`, `api`, `frontend`. Фронт проксирует `/api` в `api:3000`.

## Локальная разработка (без Docker)
1. Установите зависимости: `yarn install`.
2. Настройте `backend/.env` (пример в `backend/.env.example`).
3. Запустите бэкенд: `yarn dev:backend` (порт 3000).
4. Запустите фронт: `yarn dev:frontend` (порт 5173, прокси `/api` на 3000).

Сборка: `yarn build` (гоняет build для обоих workspace).  
Тесты: `yarn workspace backend test`, `yarn workspace frontend test`.

## API кратко
- `GET /api/v1/currency` — текущий опубликованный день + предыдущий рабочий, подбирает прошлый день сам.
- `GET /api/v1/history` — последние 10 запросов по текущему `X-Client-Id`.
- `GET /api/v1/currencies` — справочник код/название/номинал.
- `GET /api/v1/preferences` и `PUT /api/v1/preferences` — выбранные валюты клиента (по `X-Client-Id`).
- Swagger доступен на `/docs`.

### Особенности
- Идентификация через заголовок `X-Client-Id` (фронт генерирует и сохраняет, API возвращает обратно).
- История хранит только актуальные курсы за опубликованный день.
- Кэш ответов ЦБ в Redis (если `REDIS_URL` задан) или в памяти (TTL 10 минут).
- Если API стоит за nginx/прокси, задайте `TRUST_PROXY=true` (или количество hops) — иначе IP и rate-limit будут некорректны. IP берётся из `req.ip`, X-Forwarded-For от клиента игнорируется.
- CORS — whitelist из `CORS_ORIGIN` (через запятую) или `*`. Ready-проба не падает при недоступности Redis (используется in-memory).

Тесты: yarn workspace backend build, yarn workspace backend test, yarn workspace frontend build (есть только sass предупреждения из bootstrap).

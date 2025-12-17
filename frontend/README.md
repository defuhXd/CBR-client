# Frontend (Vue 3 + Vite)

SPA для отображения курсов валют и истории запросов.

## Запуск
- Локально: `yarn install` в корне, затем `yarn workspace frontend dev` (порт 5173, proxy на `/api` → 3000).
- Сборка: `yarn workspace frontend build`.
- Тесты: `yarn workspace frontend test`.

## Архитектура
- Vite, Vue 3, Pinia, Axios, Luxon, Bootstrap (SCSS).  
- `src/shared/api.ts` добавляет `X-Client-Id` из localStorage; backend возвращает его в заголовках и сохраняет историю по клиенту.
- Хранилище `useCurrencyStore` orchestrates загрузку справочника, курсов, истории и настроек.

## Прод заметки
- Все запросы идут только на backend (`/api/v1`), CORS контролируется на сервере.
- Тайтл/иконки можно переопределить в `index.html`.

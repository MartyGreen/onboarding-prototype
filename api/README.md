# Onboarding Prototype — JWT Signing API

Микросервис для подписи `StudyCompletionClaims` JWT при интеграции с Data Gate.

**Приватный ключ хранится ТОЛЬКО на сервере** — фронтенд отправляет данные сюда, получает готовый подписанный JWT.

## Быстрый старт

```bash
cd api/
npm install

# Создайте .env из примера:
cp .env.example .env
# Отредактируйте .env — вставьте реальный приватный ключ

npm run dev   # dev (с auto-restart)
npm start     # production
```

## Endpoints

### `POST /api/completion`
Подписывает StudyCompletionClaims JWT.

**Request body:**
```json
{
  "sub": "participant-id",
  "study_id": "study-key",
  "status": "completed",
  "summary": {
    "tasks_total": 5,
    "tasks_completed": 4,
    "tasks_skipped": 1,
    "total_duration_ms": 120000,
    "total_clicks": 42
  }
}
```

**Response:**
```json
{ "token": "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9..." }
```

### `GET /api/health`
Health check → `{ "status": "ok" }`

## Переменные окружения

| Переменная | Описание | Пример |
|---|---|---|
| `PROTOTYPE_PRIVATE_KEY` | Ed25519 приватный ключ (PEM, PKCS#8) | `-----BEGIN PRIVATE KEY-----\nMC4C...\n-----END PRIVATE KEY-----` |
| `PORT` | Порт сервера | `3001` |
| `ALLOWED_ORIGINS` | CORS origins через запятую | `http://localhost:5173,https://martygreen.github.io` |

## Деплой

Сервер — стандартный Node.js Express. Подходит для Railway, Render, Fly.io, Vercel (serverless), или Docker:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY server.js ./
EXPOSE 3001
CMD ["node", "server.js"]
```

## Фронтенд

Фронтенд определяет URL API через `VITE_API_URL`:
- Dev: по умолчанию `http://localhost:3001`
- Prod: задать в `.env` или `.env.production`:
  ```
  VITE_API_URL=https://your-api-server.example.com
  ```

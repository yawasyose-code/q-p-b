# ¿Qué prefieres? — Backend

API REST del juego "¿Qué prefieres?" (This or That). Servicio **NestJS** que sirve preguntas, registra votos y devuelve el historial por jugador. Usa **Supabase** (PostgreSQL) como base de datos y autentica jugadores de forma anónima mediante el header `x-user-id`.

El frontend que consume esta API vive en `../frontend` (repositorio separado).

## Stack

- **NestJS 11** (TypeScript)
- **Supabase PostgREST** (`@supabase/supabase-js`) — base de datos
- **class-validator** / **class-transformer** — validación de DTOs (`ValidationPipe`)
- **helmet** — headers de seguridad
- **@nestjs/throttler** — rate-limit en votos
- **@nestjs/config** — variables de entorno validadas

## Requisitos

- Node.js 20+
- Proyecto Supabase con el esquema aplicado (ver `db/`)

## Setup local

```bash
npm install
```

Crea `.env` a partir de `.env.example`:

```bash
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
PORT=3000
CORS_ORIGINS=http://localhost:5173   # separados por coma; vacío = permitir todos
```

Inicia:

```bash
npm run start:dev
```

La API queda en http://localhost:3000/api/v1.

## Base de datos

El esquema y los datos están versionados en `db/`:

- `db/migrations/` — migraciones SQL en orden (`00001_`, `00002_`…)
- `db/scripts/` — scripts de creación y seed
- `db/seed/questions.sql` — preguntas de ejemplo

Aplícalos en tu proyecto Supabase (SQL Editor o CLI) antes de arrancar.

## Autenticación anónima

Toda petición debe enviar el header:

```
x-user-id: <uuid>
```

Identifica al jugador anónimo (lo genera y persiste el frontend). Si falta o no es un UUID válido → `400`. Los votos e historial se asocian a ese id.

## Endpoints

Prefijo global: `/api/v1`

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/questions/random` | Pregunta activa aleatoria |
| `GET` | `/questions/:id` | Pregunta por id con su resultado |
| `POST` | `/questions/:id/vote` | Registra un voto. Body: `{ "choice": "A" \| "B" }` |
| `GET` | `/users/me/history` | Historial de votos del `x-user-id` |

### Respuesta de pregunta

```json
{
  "id": "uuid",
  "option_a": "texto",
  "option_b": "texto",
  "image_url_a": null,
  "image_url_b": null,
  "votes_a": 12,
  "votes_b": 8,
  "total_votes": 20,
  "user_choice": "A",
  "percentage_a": 60,
  "percentage_b": 40
}
```

Nota: los porcentajes pueden no sumar 100 por redondeo.

### Historial

`GET /users/me/history` devuelve un array, cada elemento es la pregunta completa más `question_id` y `created_at`.

## Errores

Formato uniforme:

```json
{
  "statusCode": 400,
  "message": "cadena o array",
  "error": "Bad Request",
  "timestamp": "2026-08-08T00:00:00.000Z"
}
```

Casos relevantes: `choice` inválido → `400`; votar dos veces la misma pregunta → `409`; falta `x-user-id` → `400`.

## Scripts

| Script | Descripción |
|---|---|
| `npm run start:dev` | Modo watch |
| `npm run build` | Compilar a `dist/` |
| `npm run start:prod` | `node dist/main` |
| `npm run start` | `nest start` |
| `npm run lint` | ESLint (autofix) |
| `npm run test` | Tests unitarios (Jest) |
| `npm run test:e2e` | Tests e2e |
| `npm run format` | Prettier |

## Deploy

1. Definir `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PORT` y `CORS_ORIGINS` (incluir el dominio del frontend) en el hosting.
2. `npm run build` y arrancar `npm run start:prod`, o el equivalente del proveedor (Render, Railway, Vercel…).
3. Asegurarse de que el frontend apunte a esta API mediante `VITE_API_BASE`.
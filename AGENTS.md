# AGENTS.md

Backend REST para el juego "¿Qué prefieres?" — NestJS 11 + Supabase (Postgres). Usuarios anónimos identificados por header `x-user-id` (UUID). No hay auth/JWT; el `service_role` de Supabase vive solo en `.env` y es el único que escribe en la BD.

## Comandos

- `npm run start:dev` — servidor de desarrollo (watch).
- `npm run build` — compila con `nest build` a `dist/`.
- `npm run lint` — **eslint `--fix`** (reformatea archivos automáticamente). Corre sobre `src/**/*.ts` y `test/**/*.ts`.
- `npm test` — Jest unit tests (regex `*.spec.ts`, rootDir `src`).
- `npm run test:e2e` — requiere Supabase real (service_role); no hay e2e escritos aún.
- Sin typecheck separado: `npm run build` es la verificación de tipos. Orden sugerido: `npm run lint && npm run build && npm test`.

## Config / entorno (`.env`, gitignored)

- Requeridas (validadas al arrancar — boot falla si faltan): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `PORT` (debe ser numérico).
- `SUPABASE_SERVICE_ROLE_KEY` usa formato moderno `sb_secret_...` (no JWT); nunca exponer al cliente.
- `CORS_ORIGINS` opcional (coma-separada); si falta, CORS abierto a todo.
- Al editar valores multi-línea del `.env`, nunca partial-match su contenido: antes se corrompió la clave partiéndola en dos líneas. Aplica ediciones por línea completa y verifica luego.

## Arquitectura

- Prefijo global `api` + versionado URI `v1` (`main.ts`) → todas las rutas viven en `/api/v1/...`. Los controllers NO llevan versión en el path.
- Módulos por feature: `questions`, `votes`, `users` + `supabase/` (global). `votes` importa `QuestionsModule`; `users` importa `VotesModule`. No crear dependencia inversa.
- Acceso a BD solo vía `SupabaseService.db` (`SupabaseClient<Database>`); el tipado `Database` se mantiene a mano en `src/database.types.ts` — **regenerarlo con la herramienta de tipos de Supabase MCP tras cualquier cambio de schema**.
- Cabecera obligatoria `x-user-id`: extraída con el decorador `@UserId()` (`src/common/decorators/`) que lanza 400 si falta o no es UUID.
- Respuestas de pregunta: DTO mapper `mapQuestionRow` en `src/questions/dto/question-response.dto.ts` (porcentajes redondeados; suma puede no dar 100).
- Errores normalizados por `AllExceptionsFilter` (`src/common/filters/`), registrado como `APP_FILTER`.

## Supabase / Postgres

- Scripts (re)creación/siembra reutilizables en `db/scripts/` (`01_create_tables.sql` → `02_seed_questions.sql`). `db/migrations/*.sql` y `db/seed/questions.sql` son el historial de lo aplicado.
- No hay flujo Supabase CLI/link: el SQL se aplica con la herramienta MCP (o dashboard) y los archivos `.sql` deben reflejar el estado real.
- Reglas clave en BD (no en la app):
  - `UNIQUE(user_id, question_id)` en `votes` impide doble voto → la API devuelve 409.
  - Los incrementos de contadores son atómicos vía RPC `increment_question_votes(qid, choice)` (`security definer`, sin permiso para `public/anon/authenticated`).
- RLS habilitado en `questions` y `votes`; solo `questions` tiene policy de SELECT público. `votes` no tiene policies — solo `service_role` (bypass) lee/escribe.

## Gotchas

- `@supabase/supabase-js` v2 **no exporta `inc()`/`mul()`** para expresiones aritméticas en `update`. No escribas SQL crudo en `update`; los contadores van por la RPC `increment_question_votes`.
- `tsconfig` tiene `isolatedModules` + `emitDecoratorMetadata`: los últimos usados como tipo en firmas con decoradores se importan con `import type` (TS1272).
- Eslint usa `recommendedTypeChecked` (`no-unsafe-*` sobre valores `any` de Supabase). Si una query devuelve `any`, corregir tipado del cliente, no romper con `as any`.
- Prettier: `endOfLine: "auto"` (repo en Windows).

## Verificación manual

- Server: `npm run start:dev`, luego `curl` a `http://localhost:3000/api/v1/...` con header `x-user-id: <uuid>`. Flujo típico: `GET /questions/random` → `POST /questions/:id/vote {"choice":"A"}` → esperado 409 en segundo voto → `GET /users/me/history`.
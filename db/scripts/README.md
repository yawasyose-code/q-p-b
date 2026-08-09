# Scripts de base de datos

Scripts reutilizables para (re)crear el esquema y sembrar datos de desarrollo en Supabase.

## Orden de ejecución

1. `01_create_tables.sql` — tablas `questions` y `votes`, índices, RLS + policy y función `increment_question_votes` (incremento atómico de contadores).
2. `02_seed_questions.sql` — 10 preguntas de ejemplo.

Aplicar con el SQL Editor de Supabase o la herramienta MCP (un script a la vez, en orden).

> Nota: `01_create_tables.sql` asume una BD limpia (usa `create table`/`create policy` sin `if not exists`). Para reintentar desde cero, dropea primero `votes` y `questions`.

## Archivos históricos (referencia de migraciones)

- `../migrations/00001_init.sql` — DDL original aplicado.
- `../seed/questions.sql` — mismo seed, usado en migraciones de datos.
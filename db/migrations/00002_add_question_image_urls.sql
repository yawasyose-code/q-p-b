-- Migración 00002: URLs públicas de imagen por opción de pregunta.
-- Nullable: una pregunta puede no tener imágenes aún.

alter table public.questions
  add column image_url_a text,
  add column image_url_b text;

comment on column public.questions.image_url_a is 'URL pública de la imagen de la opción A (null si no hay)';
comment on column public.questions.image_url_b is 'URL pública de la imagen de la opción B (null si no hay)';
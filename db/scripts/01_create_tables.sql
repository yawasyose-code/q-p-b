-- Script 01: creación de tablas, índices, RLS y función de incremento.
-- Ejecutar ANTES de 02_seed_questions.sql (esquema vacío o reinicio de BD).

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  option_a text not null constraint questions_option_a_length check (char_length(option_a) between 1 and 200),
  option_b text not null constraint questions_option_b_length check (char_length(option_b) between 1 and 200),
  image_url_a text,
  image_url_b text,
  votes_a integer not null default 0 constraint questions_votes_a_nonneg check (votes_a >= 0),
  votes_b integer not null default 0 constraint questions_votes_b_nonneg check (votes_b >= 0),
  total_votes integer not null default 0 constraint questions_total_nonneg check (total_votes >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.questions is 'Preguntas del formato "¿Qué prefieres?" con dos opciones';

create table public.votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  question_id uuid not null references public.questions (id) on delete cascade,
  choice text not null constraint votes_choice_check check (choice in ('A', 'B')),
  created_at timestamptz not null default now(),
  constraint votes_user_question_unique unique (user_id, question_id)
);

comment on table public.votes is 'Votos anónimos de usuarios sobre preguntas. Un usuario no puede votar dos veces la misma pregunta.';

create index questions_active_idx on public.questions (is_active, created_at desc);
create index votes_question_id_idx on public.votes (question_id);
create index votes_user_id_idx on public.votes (user_id);

alter table public.questions enable row level security;
alter table public.votes enable row level security;

create policy "questions_public_read" on public.questions
  for select
  using (true);

-- votes permanece sin políticas: solo el backend (service_role) inserta/lee
-- para impedir manipulación directa desde el cliente.

-- Incremento atómico de contadores usado por la API (security definer, sin permiso público).
create or replace function public.increment_question_votes(
  qid uuid,
  choice text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if choice = 'A' then
    update public.questions
       set votes_a = votes_a + 1,
           total_votes = total_votes + 1
     where id = qid;
  elsif choice = 'B' then
    update public.questions
       set votes_b = votes_b + 1,
           total_votes = total_votes + 1
     where id = qid;
  else
    raise exception 'choice debe ser "A" o "B"';
  end if;
end;
$$;

revoke all on function public.increment_question_votes(uuid, text) from public, anon, authenticated;
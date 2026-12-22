-- ============================================================================
--  AROCO · 0126 — Preparación de la siguiente reunión
--
--  Pedido del 2026-12-22: guardar el resumen de cada reunión y dejar lista la
--  siguiente. El acta ya guarda qué se dijo y quién quedó con qué; aquí va lo
--  que falta: un resumen corto, los puntos a tratar la próxima vez y las notas
--  que el equipo agregue entre una y otra.
--
--  Cada preparación cuelga de UN acta (la última de su serie). Cuando llega la
--  siguiente se crea otra, y las anteriores quedan de historial. La serie
--  («Comité Operativo», «Revisión CRM…») no se guarda: sale del título.
--
--  Acceso: quien puede ver el acta puede ver y editar su preparación. El
--  `exists` sobre `meetings` pasa por la RLS de esa tabla (como 0101).
--  Los puntos van en filas, no en un jsonb: en la reunión los marcan varias
--  personas a la vez y un jsonb perdería marcas.
-- ============================================================================

create table if not exists public.reunion_preparaciones (
  id          uuid primary key default gen_random_uuid(),
  meeting_id  uuid not null unique references public.meetings (id) on delete cascade,
  resumen     text not null default '',
  -- Lo que escribe el equipo. La IA nunca lo toca.
  notas       text not null default '',
  generado_en timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.reunion_puntos (
  id             uuid primary key default gen_random_uuid(),
  preparacion_id uuid not null references public.reunion_preparaciones (id) on delete cascade,
  titulo         text not null check (length(btrim(titulo)) > 0),
  detalle        text,
  hecho          boolean not null default false,
  -- 'ia' lo propuso el asistente; 'manual' lo agregó alguien y no se reemplaza.
  origen         text not null default 'manual' check (origen in ('ia', 'manual')),
  orden          integer not null default 0,
  created_at     timestamptz not null default now()
);

create index if not exists reunion_puntos_preparacion_idx
  on public.reunion_puntos (preparacion_id, orden);

create trigger reunion_preparaciones_set_updated_at
  before update on public.reunion_preparaciones
  for each row execute function public.set_updated_at();

alter table public.reunion_preparaciones enable row level security;
alter table public.reunion_puntos enable row level security;

create policy "reunion_preparaciones_all" on public.reunion_preparaciones
  for all to authenticated
  using (exists (select 1 from public.meetings m where m.id = meeting_id))
  with check (exists (select 1 from public.meetings m where m.id = meeting_id));

create policy "reunion_puntos_all" on public.reunion_puntos
  for all to authenticated
  using (exists (select 1 from public.reunion_preparaciones p where p.id = preparacion_id))
  with check (exists (select 1 from public.reunion_preparaciones p where p.id = preparacion_id));

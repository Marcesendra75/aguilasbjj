-- ============================================================
-- ÁGUILAS BJJ — Alumnos, clases y confirmaciones
-- Ejecutar UNA vez: Supabase → SQL Editor → New query → pegar todo → Run
-- (se puede volver a ejecutar sin perder datos)
--
--  • alumno: se registra solo, el profe lo aprueba, y recién ahí ve
--    las clases y confirma "Voy / No voy". Solo ve lo suyo.
--  • profe: ve y gestiona todo. Es el único que ve quién confirmó.
-- ============================================================

-- ── 1. Tablas ───────────────────────────────────────────────
create table if not exists public.profes (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table if not exists public.alumnos (
  id                uuid primary key references auth.users (id) on delete cascade,
  nombre            text not null check (char_length(nombre)   between 2 and 60),
  apellido          text not null check (char_length(apellido) between 2 and 60),
  celular           text not null check (celular ~ '^[0-9]{8,15}$'),
  fecha_nacimiento  date not null,
  faixa             text not null default 'blanca'
                    check (faixa in ('blanca', 'azul', 'roxa', 'marrom', 'preta')),
  estado            text not null default 'pendiente'
                    check (estado in ('pendiente', 'aprobado', 'rechazado', 'baja')),
  autorizacion      boolean not null default false,   -- menores de 18: papel firmado entregado
  creado_en         timestamptz not null default now()
);

-- Horario fijo de la semana (1 = lunes … 7 = domingo)
create table if not exists public.horarios (
  id         smallint generated always as identity primary key,
  dia_semana smallint not null check (dia_semana between 1 and 7),
  desde      time not null,
  hasta      time not null check (hasta > desde),
  activo     boolean not null default true,
  unique (dia_semana, desde)
);

-- Cada clase con su fecha. Se crean solas a partir de los horarios.
create table if not exists public.clases (
  id         bigint generated always as identity primary key,
  fecha      date not null,
  desde      time not null,
  hasta      time not null,
  suspendida boolean not null default false,
  motivo     text check (char_length(motivo) <= 120),
  unique (fecha, desde)
);

create table if not exists public.confirmaciones (
  clase_id    bigint not null references public.clases (id)  on delete cascade,
  alumno_id   uuid   not null references public.alumnos (id) on delete cascade,
  voy         boolean not null,
  asistio     boolean,                                -- lo marca el profe
  actualizado timestamptz not null default now(),
  primary key (clase_id, alumno_id)
);
create index if not exists confirmaciones_alumno on public.confirmaciones (alumno_id);

insert into public.horarios (dia_semana, desde, hasta) values
  (3, '21:30', '23:00'),   -- miércoles
  (5, '21:30', '23:00')    -- viernes
on conflict (dia_semana, desde) do nothing;

-- ── 2. Funciones de apoyo ───────────────────────────────────
create or replace function public.hoy()
returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Argentina/Mendoza')::date;
$$;

create or replace function public.es_profe()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profes where user_id = (select auth.uid()));
$$;

create or replace function public.es_alumno_aprobado()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.alumnos where id = (select auth.uid()) and estado = 'aprobado');
$$;

-- ── 3. Registro: crea la ficha del alumno, siempre "pendiente" ──
create or replace function public.crear_ficha_alumno()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  d jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_nac date;
begin
  -- Usuarios creados a mano desde Supabase (el profe): sin ficha
  if not (d ? 'fecha_nacimiento') then
    return new;
  end if;
  v_nac := (d ->> 'fecha_nacimiento')::date;
  if v_nac > (public.hoy() - interval '16 years')::date or v_nac < date '1920-01-01' then
    raise exception 'edad_minima';
  end if;
  insert into public.alumnos (id, nombre, apellido, celular, fecha_nacimiento, faixa)
  values (new.id, trim(d ->> 'nombre'), trim(d ->> 'apellido'),
          regexp_replace(coalesce(d ->> 'celular', ''), '\D', '', 'g'),
          v_nac, coalesce(d ->> 'faixa', 'blanca'));
  return new;
end $$;

drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users
  for each row execute function public.crear_ficha_alumno();

-- ── 4. Clases: se generan solas para las próximas 6 semanas ──
create or replace function public.generar_clases()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (public.es_profe() or public.es_alumno_aprobado()) then
    raise exception 'sin_permiso';
  end if;
  insert into public.clases (fecha, desde, hasta)
  select d::date, h.desde, h.hasta
    from generate_series(public.hoy()::timestamp, (public.hoy() + 42)::timestamp, interval '1 day') d
    join public.horarios h on h.activo and h.dia_semana = extract(isodow from d)
  on conflict (fecha, desde) do nothing;
end $$;

-- Lo que ve el alumno: las próximas 4 clases y su propia respuesta
create or replace function public.proximas_clases()
returns table (id bigint, fecha date, desde time, hasta time, suspendida boolean, motivo text, voy boolean, abierta boolean)
language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_alumno_aprobado() then
    raise exception 'sin_permiso';
  end if;
  perform public.generar_clases();
  return query
    select c.id, c.fecha, c.desde, c.hasta, c.suspendida, c.motivo, k.voy,
           (c.fecha + c.desde) at time zone 'America/Argentina/Mendoza' > now()
      from public.clases c
      left join public.confirmaciones k on k.clase_id = c.id and k.alumno_id = auth.uid()
     where (c.fecha + c.hasta) at time zone 'America/Argentina/Mendoza' > now()
     order by c.fecha, c.desde
     limit 4;
end $$;

-- Única forma en que un alumno puede confirmar: todas las reglas están acá
create or replace function public.confirmar_clase(p_clase bigint, p_voy boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  c public.clases;
begin
  if not public.es_alumno_aprobado() then
    raise exception 'sin_permiso';
  end if;
  if p_voy is null then
    raise exception 'respuesta_invalida';
  end if;
  select * into c from public.clases where clases.id = p_clase;
  if not found then raise exception 'clase_no_existe'; end if;
  if c.suspendida then raise exception 'clase_suspendida'; end if;
  if (c.fecha + c.desde) at time zone 'America/Argentina/Mendoza' <= now() then
    raise exception 'clase_empezada';
  end if;
  insert into public.confirmaciones (clase_id, alumno_id, voy)
  values (p_clase, auth.uid(), p_voy)
  on conflict (clase_id, alumno_id) do update set voy = excluded.voy, actualizado = now();
end $$;

-- ── 5. Permisos (Row Level Security) ────────────────────────
alter table public.profes         enable row level security;
alter table public.alumnos        enable row level security;
alter table public.horarios       enable row level security;
alter table public.clases         enable row level security;
alter table public.confirmaciones enable row level security;

-- Se saca todo lo que Supabase da por defecto y se da solo lo necesario
revoke all on public.profes, public.alumnos, public.horarios, public.clases, public.confirmaciones from anon, authenticated;
grant select                                on public.alumnos        to authenticated;
grant update (faixa, estado, autorizacion)  on public.alumnos        to authenticated;
grant select                                on public.horarios       to authenticated;
grant select                                on public.clases         to authenticated;
grant update (suspendida, motivo)           on public.clases         to authenticated;
grant select                                on public.confirmaciones to authenticated;
grant update (asistio)                      on public.confirmaciones to authenticated;

drop policy if exists "cada alumno ve su ficha, el profe todas" on public.alumnos;
create policy "cada alumno ve su ficha, el profe todas" on public.alumnos
  for select to authenticated using (id = (select auth.uid()) or (select public.es_profe()));
drop policy if exists "solo el profe edita alumnos" on public.alumnos;
create policy "solo el profe edita alumnos" on public.alumnos
  for update to authenticated using ((select public.es_profe())) with check ((select public.es_profe()));

drop policy if exists "solo el profe ve horarios" on public.horarios;
create policy "solo el profe ve horarios" on public.horarios
  for select to authenticated using ((select public.es_profe()));

drop policy if exists "solo el profe ve las clases" on public.clases;
create policy "solo el profe ve las clases" on public.clases
  for select to authenticated using ((select public.es_profe()));
drop policy if exists "solo el profe suspende clases" on public.clases;
create policy "solo el profe suspende clases" on public.clases
  for update to authenticated using ((select public.es_profe())) with check ((select public.es_profe()));

drop policy if exists "solo el profe ve quien confirmo" on public.confirmaciones;
create policy "solo el profe ve quien confirmo" on public.confirmaciones
  for select to authenticated using ((select public.es_profe()));
drop policy if exists "solo el profe toma asistencia" on public.confirmaciones;
create policy "solo el profe toma asistencia" on public.confirmaciones
  for update to authenticated using ((select public.es_profe())) with check ((select public.es_profe()));

-- Funciones: nadie sin sesión puede llamarlas
revoke execute on function public.hoy(), public.es_profe(), public.es_alumno_aprobado(), public.crear_ficha_alumno(),
  public.generar_clases(), public.proximas_clases(), public.confirmar_clase(bigint, boolean) from public, anon, authenticated;
grant execute on function public.es_profe(), public.generar_clases(), public.proximas_clases(),
  public.confirmar_clase(bigint, boolean) to authenticated;

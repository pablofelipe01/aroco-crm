-- ============================================================================
--  AROCO · 0125 — Inventario por persona
--
--  Inventario sale en el menú por área (Bodega Central, Administrativo,
--  Operaciones, Dirección). Luis Barrios (Financiero), David Bermúdez
--  y John Muñoz (Comercial) lo necesitan, pero abrirlo por área se lo mostraría también al
--  resto de Comercial y Financiero.
--
--  A diferencia de `ve_mercado` y `ve_uso`, este permiso SUMA: quien ya lo ve
--  por su área o por ser admin lo sigue viendo sin tenerlo marcado. Y es solo
--  de menú: la lectura de lotes ya la tiene todo miembro activo (0008) y la
--  escritura sigue yendo por área.
-- ============================================================================

alter table public.profiles
  add column if not exists ve_inventario boolean not null default false;

comment on column public.profiles.ve_inventario is
  'Muestra Inventario en el menú aunque su área no lo tenga. Suma al área; no da permiso de escritura.';

update public.profiles
set ve_inventario = true
where email in (
  'luis.barrios@aroco.co',    -- Financiero
  'david.bermudez@aroco.co',  -- Comercial
  'comercial@aroco.co'        -- John Muñoz, Comercial
);

-- ── Nadie se lo da a sí mismo ───────────────────────────────────────────────
--  Misma función de 0110, con `ve_inventario` en las dos ramas.

create or replace function public.guard_perfil_propio()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or auth.uid() is distinct from new.id then
    return new;
  end if;

  if old.es_prueba then
    new.es_prueba            := true;
    new.active               := old.active;
    new.email                := old.email;
    new.ve_mercado           := old.ve_mercado;
    new.aprueba_compras      := old.aprueba_compras;
    new.ve_uso               := old.ve_uso;
    new.ve_inventario        := old.ve_inventario;
    new.ve_comisiones_todas  := old.ve_comisiones_todas;
    new.verifica_proveedores := old.verifica_proveedores;
    return new;
  end if;

  if public.is_admin() then
    return new;
  end if;

  new.role                 := old.role;
  new.active               := old.active;
  new.department           := old.department;
  new.ve_mercado           := old.ve_mercado;
  new.aprueba_compras      := old.aprueba_compras;
  new.ve_uso               := old.ve_uso;
  new.ve_inventario        := old.ve_inventario;
  new.ve_comisiones_todas  := old.ve_comisiones_todas;
  new.verifica_proveedores := old.verifica_proveedores;
  new.es_prueba            := old.es_prueba;
  new.email                := old.email;
  return new;
end;
$$;

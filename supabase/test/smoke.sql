-- Smoke test local (solo Docker/Postgres normal; no Supabase).
-- Requiere stub-local.sql + migración + seed.
-- Simula roles con SET request.jwt.claim.sub y SET ROLE.

\set ON_ERROR_STOP on

-- ------------------------------------------------------------
-- Setup de usuarios
-- ------------------------------------------------------------
reset role;
set request.jwt.claim.sub = '';

insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'admin@gami.test', '{"display_name":"Kike"}'::jsonb),
  ('22222222-2222-2222-2222-222222222222', 'editor@gami.test', '{"display_name":"Editor"}'::jsonb)
on conflict (id) do nothing;

update public.profiles set role = 'admin', display_name = 'Kike'
 where id = '11111111-1111-1111-1111-111111111111';
update public.profiles set role = 'editor', display_name = 'Editor'
 where id = '22222222-2222-2222-2222-222222222222';

-- ------------------------------------------------------------
-- Privilegios de tabla
-- ------------------------------------------------------------
do $$
begin
  assert has_table_privilege('anon', 'public.books', 'SELECT'), 'anon debe leer libros';
  assert has_table_privilege('anon', 'public.site_settings', 'SELECT'), 'anon debe leer ajustes';
  assert has_table_privilege('anon', 'public.inquiries', 'INSERT'), 'anon debe insertar consultas';
  assert not has_table_privilege('anon', 'public.inquiries', 'SELECT'), 'anon no debe leer consultas';
  assert not has_table_privilege('anon', 'public.profiles', 'SELECT'), 'anon no debe leer perfiles';
  assert not has_table_privilege('anon', 'public.data_imports', 'SELECT'), 'anon no debe leer importaciones';
  assert has_table_privilege('authenticated', 'public.inquiries', 'SELECT'), 'authenticated debe leer consultas (RLS filtra)';
  assert has_table_privilege('authenticated', 'public.data_imports', 'SELECT'), 'authenticated debe leer importaciones (RLS filtra)';
  raise notice 'privilegios OK';
end $$;

-- ------------------------------------------------------------
-- RLS como anon
-- ------------------------------------------------------------
reset role;
set request.jwt.claim.sub = '';
set role anon;
do $$
declare n bigint;
begin
  select count(*) into n from public.site_settings;
  assert n = 1, 'anon ajustes: ' || n;
  select count(*) into n from public.services;
  assert n = 4, 'anon servicios: ' || n;
  select count(*) into n from public.book_lists;
  assert n = 4, 'anon estanterías: ' || n;
  select count(*) into n from public.books;
  assert n = 9, 'anon libros: ' || n;
  select count(*) into n from public.news;
  assert n = 2, 'anon novedades: ' || n;
  select count(*) into n from public.reviews;
  assert n = 3, 'anon reseñas: ' || n;
  select count(*) into n from public.legal_pages;
  assert n = 3, 'anon legales: ' || n;
  raise notice 'anon lectura OK';
end $$;

-- Inserción válida de consulta
insert into public.inquiries (name, contact, query, message, consent)
values ('Cliente Demo', '600 000 000', 'Un libro de plumas', 'Es una consulta de prueba.', true);

-- Inserción sin consentimiento debe fallar
do $$
begin
  insert into public.inquiries (name, contact, query, message, consent)
  values ('Cliente Demo', '600 000 000', 'Otro libro', 'Sin consentimiento.', false);
  raise exception 'La consulta sin consentimiento no debió insertarse';
exception when check_violation or insufficient_privilege then
  raise notice 'consentimiento obligatorio OK';
end $$;
reset role;

-- ------------------------------------------------------------
-- RLS como admin
-- ------------------------------------------------------------
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
set role authenticated;
do $$
declare n bigint;
begin
  assert public.is_admin(), 'admin debe ser admin';
  select count(*) into n from public.inquiries;
  assert n = 1, 'admin consultas: ' || n;
  select count(*) into n from public.profiles;
  assert n = 2, 'admin perfiles: ' || n;
  select count(*) into n from public.data_imports;
  assert n = 0, 'admin importaciones: ' || n;

  update public.inquiries set status = 'read' where name = 'Cliente Demo';
  assert (select status from public.inquiries where name = 'Cliente Demo') = 'read', 'admin debe cambiar estado';

  update public.site_settings set tagline = 'Papelería · Librería' where id = 1;
  assert (select tagline from public.site_settings where id = 1) = 'Papelería · Librería', 'admin debe editar ajustes';

  insert into public.books (list_id, title, author, note, availability)
  values (
    (select id from public.book_lists where slug = 'narrativa'),
    'Libro de prueba', 'Autora de prueba', 'Fila creada por el smoke test.', 'consultar'
  );
  assert (select count(*) from public.books where title = 'Libro de prueba') = 1, 'admin debe crear libros';
  raise notice 'admin OK';
end $$;
reset role;

-- ------------------------------------------------------------
-- RLS como editor
-- ------------------------------------------------------------
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
set role authenticated;
do $$
declare n bigint; v_admin boolean;
begin
  v_admin := public.is_admin();
  assert not v_admin, 'editor no debe ser admin';
  select count(*) into n from public.profiles;
  assert n = 1, 'editor perfiles: ' || n;
  select count(*) into n from public.inquiries;
  assert n = 0, 'editor no debe ver consultas: ' || n;

  update public.profiles set role = 'admin' where id = '22222222-2222-2222-2222-222222222222';
  get diagnostics n = row_count;
  assert n = 0, 'editor no debe poder cambiarse el rol';
  raise notice 'editor OK';
end $$;
reset role;

-- ------------------------------------------------------------
-- Limpieza de la fila de prueba
-- ------------------------------------------------------------
delete from public.books where title = 'Libro de prueba';
delete from public.inquiries where name = 'Cliente Demo';

do $$ begin raise notice 'SMOKE TEST GAMI OK'; end $$;

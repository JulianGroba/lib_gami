-- ============================================================
-- GAMI · esquema inicial para Supabase
-- Ejecutar una sola vez en el SQL Editor de un proyecto nuevo.
-- Región recomendada: UE (Frankfurt / Irlanda).
--
-- Incluye: configuración del negocio, servicios, estanterías,
-- libros recomendados, novedades, reseñas, páginas legales,
-- consultas de clientes, perfiles de administración, RLS,
-- triggers y bucket público de imágenes.
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- Perfiles del panel
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text not null default '',
  role text not null default 'editor' check (role in ('editor','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_email_key on public.profiles (lower(email)) where email is not null;

-- ------------------------------------------------------------
-- Configuración del negocio (singleton)
-- ------------------------------------------------------------
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  business_name text not null,
  tagline text not null default '',
  description text not null default '',
  phone text not null,
  whatsapp text not null default '',
  email text not null default '',
  address_line text not null,
  city text not null,
  postal_code text not null,
  province text not null,
  maps_url text not null,
  latitude numeric(9,6),
  longitude numeric(9,6),
  instagram_url text,
  google_rating numeric(2,1) not null default 4.6 check (google_rating between 0 and 5),
  google_review_count int not null default 26 check (google_review_count >= 0),
  opening_hours jsonb not null default '{"weekdays":"","saturday":"","sunday":"","note":""}'::jsonb,
  hero_eyebrow text not null default '',
  hero_title text not null default '',
  hero_emphasis text not null default '',
  hero_lead text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, business_name, phone, address_line, city, postal_code, province, maps_url)
values (
  1,
  'Papelería Librería Gami',
  '986 22 52 92',
  'Rúa do Canceleiro, 9',
  'Vigo',
  '36201',
  'Pontevedra',
  'https://maps.app.goo.gl/Bx5o1eCs8eZjUEjw6'
)
on conflict (id) do nothing;

-- ------------------------------------------------------------
-- Contenido público
-- ------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  icon text not null default 'book',
  sort_order int not null default 0 check (sort_order >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (title)
);

create table if not exists public.book_lists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  color text not null default '#b25a3b',
  sort_order int not null default 0 check (sort_order >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  list_id uuid references public.book_lists(id) on delete set null,
  title text not null,
  author text not null default '',
  isbn text,
  publisher text not null default '',
  price numeric(8,2) check (price is null or price >= 0),
  stock int check (stock is null or stock >= 0),
  cover_url text,
  note text not null default '',
  availability text not null default 'consultar' check (availability in ('consultar','disponible','agotado')),
  featured boolean not null default false,
  sort_order int not null default 0 check (sort_order >= 0),
  active boolean not null default true,
  source text not null default 'manual',
  external_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (title, author)
);

-- Índice único completo: Postgres permite múltiples NULL y ON CONFLICT (isbn) lo usa.
create unique index if not exists books_isbn_key on public.books (isbn);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  body text not null default '',
  image_url text,
  published_at timestamptz not null default now(),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  rating int not null default 5 check (rating between 1 and 5),
  quote text not null,
  source text not null default 'Google',
  published boolean not null default true,
  sort_order int not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.legal_pages (
  slug text primary key,
  title text not null,
  body text not null default '',
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Consultas de clientes (PII: solo admin)
-- ------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  query text not null,
  message text not null default '',
  status text not null default 'new' check (status in ('new','read','answered','archived')),
  consent boolean not null default false,
  source text not null default 'web',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint inquiries_name_len check (char_length(name) between 2 and 120),
  constraint inquiries_contact_len check (char_length(contact) between 3 and 160),
  constraint inquiries_query_len check (char_length(query) between 2 and 200),
  constraint inquiries_message_len check (char_length(message) <= 2000),
  constraint inquiries_consent check (consent = true)
);

-- Trazabilidad de importaciones (solo admin; escribe el script con service_role)
create table if not exists public.data_imports (
  id uuid primary key default gen_random_uuid(),
  entity text not null,
  filename text,
  rows_total int not null default 0,
  rows_ok int not null default 0,
  rows_error int not null default 0,
  status text not null default 'completed' check (status in ('completed','partial','failed')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists books_list_idx on public.books (list_id, sort_order);
create index if not exists books_public_idx on public.books (active, featured, sort_order);
create index if not exists news_public_idx on public.news (is_published, published_at desc);
create index if not exists services_public_idx on public.services (active, sort_order);
create index if not exists reviews_public_idx on public.reviews (published, sort_order);
create index if not exists inquiries_status_idx on public.inquiries (status, created_at desc);

-- ------------------------------------------------------------
-- Triggers
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists profiles_updated on public.profiles;
create trigger profiles_updated before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists site_settings_updated on public.site_settings;
create trigger site_settings_updated before update on public.site_settings
for each row execute function public.set_updated_at();

drop trigger if exists services_updated on public.services;
create trigger services_updated before update on public.services
for each row execute function public.set_updated_at();

drop trigger if exists book_lists_updated on public.book_lists;
create trigger book_lists_updated before update on public.book_lists
for each row execute function public.set_updated_at();

drop trigger if exists books_updated on public.books;
create trigger books_updated before update on public.books
for each row execute function public.set_updated_at();

drop trigger if exists news_updated on public.news;
create trigger news_updated before update on public.news
for each row execute function public.set_updated_at();

drop trigger if exists reviews_updated on public.reviews;
create trigger reviews_updated before update on public.reviews
for each row execute function public.set_updated_at();

drop trigger if exists legal_pages_updated on public.legal_pages;
create trigger legal_pages_updated before update on public.legal_pages
for each row execute function public.set_updated_at();

drop trigger if exists inquiries_updated on public.inquiries;
create trigger inquiries_updated before update on public.inquiries
for each row execute function public.set_updated_at();

-- Perfil al crear un usuario de Auth. Rol inicial: editor (sin panel).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data->>'display_name', ''),
      nullif(new.raw_user_meta_data->>'nombre', ''),
      split_part(coalesce(new.email, 'gami'), '@', 1)
    ),
    'editor'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ------------------------------------------------------------
-- Helpers de rol
-- ------------------------------------------------------------
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ------------------------------------------------------------
-- RLS
-- ------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.book_lists enable row level security;
alter table public.books enable row level security;
alter table public.news enable row level security;
alter table public.reviews enable row level security;
alter table public.legal_pages enable row level security;
alter table public.inquiries enable row level security;
alter table public.data_imports enable row level security;

-- Perfiles: cada usuario ve el suyo; admin ve todos. Solo admin modifica.
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_admin_update" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "profiles_admin_delete" on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- Configuración: lectura pública; edición solo admin.
create policy "site_settings_public_read" on public.site_settings
  for select to anon, authenticated using (true);

create policy "site_settings_admin_write" on public.site_settings
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Servicios
create policy "services_public_read" on public.services
  for select to anon, authenticated using (active);

create policy "services_admin_write" on public.services
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Estanterías
create policy "book_lists_public_read" on public.book_lists
  for select to anon, authenticated using (active);

create policy "book_lists_admin_write" on public.book_lists
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Libros
create policy "books_public_read" on public.books
  for select to anon, authenticated using (active);

create policy "books_admin_write" on public.books
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Novedades: solo publicadas y con fecha pasada.
create policy "news_public_read" on public.news
  for select to anon, authenticated
  using (is_published and published_at <= now());

create policy "news_admin_write" on public.news
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Reseñas
create policy "reviews_public_read" on public.reviews
  for select to anon, authenticated using (published);

create policy "reviews_admin_write" on public.reviews
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Legales: lectura pública; edición admin.
create policy "legal_pages_public_read" on public.legal_pages
  for select to anon, authenticated using (true);

create policy "legal_pages_admin_write" on public.legal_pages
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Consultas: cualquiera puede enviar una consulta válida; solo admin lee.
create policy "inquiries_public_insert" on public.inquiries
  for insert to anon, authenticated
  with check (
    status = 'new'
    and consent = true
    and source = 'web'
    and char_length(name) between 2 and 120
    and char_length(contact) between 3 and 160
    and char_length(query) between 2 and 200
    and char_length(message) <= 2000
  );

create policy "inquiries_admin_select" on public.inquiries
  for select to authenticated
  using (public.is_admin());

create policy "inquiries_admin_update" on public.inquiries
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "inquiries_admin_delete" on public.inquiries
  for delete to authenticated
  using (public.is_admin());

-- Importaciones: solo admin puede consultar el historial.
create policy "data_imports_admin_read" on public.data_imports
  for select to authenticated
  using (public.is_admin());

-- ------------------------------------------------------------
-- Permisos de tabla
-- ------------------------------------------------------------
grant usage on schema public to anon, authenticated;

-- Contenido público: lectura para todos; escritura solo autenticada (RLS admin).
grant select on public.site_settings, public.services, public.book_lists,
  public.books, public.news, public.reviews, public.legal_pages
  to anon, authenticated;

revoke insert, update, delete on public.site_settings, public.services,
  public.book_lists, public.books, public.news, public.reviews,
  public.legal_pages from anon;

grant insert, update, delete on public.site_settings, public.services,
  public.book_lists, public.books, public.news, public.reviews,
  public.legal_pages to authenticated;

-- Consultas: anon solo inserta; authenticated (admin) lee y gestiona.
revoke all on public.inquiries from anon, authenticated;
grant insert on public.inquiries to anon;
grant insert, select, update, delete on public.inquiries to authenticated;

-- Perfiles: nunca anon; authenticated ve el suyo o todos si es admin.
revoke all on public.profiles from anon;
grant select, update, delete on public.profiles to authenticated;

-- Importaciones: solo admin lee.
revoke all on public.data_imports from anon, authenticated;
grant select on public.data_imports to authenticated;

-- ------------------------------------------------------------
-- Storage público para portadas y fotos
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('public-assets', 'public-assets', true)
on conflict (id) do nothing;

create policy "public_assets_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'public-assets');

create policy "public_assets_admin_write" on storage.objects
  for all to authenticated
  using (bucket_id = 'public-assets' and public.is_admin())
  with check (bucket_id = 'public-assets' and public.is_admin());

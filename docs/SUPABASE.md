# Supabase en GAMI

Persistencia objetivo: **PostgreSQL + Auth + Storage + RLS** en Supabase, con la web pública y el panel en Next.js.

> **Estado:** esquema preparado para validación local con PostgreSQL 16 + Docker. La web funciona con datos de respaldo si Supabase no está configurado; el panel admin requiere un proyecto real.

## 1. Crear el proyecto

1. Cuenta en <https://supabase.com> (plan Free).
2. Nuevo proyecto en región **UE** (Frankfurt o Irlanda).
3. Guardar:
   - Project URL: `https://xxxx.supabase.co`
   - `anon public key`
   - `service_role key` (solo servidor/CI; nunca en el panel)
4. Plan Free: 2 proyectos (DEV y PROD), 500 MB de base de datos, 1 GB de Storage, 5 GB de egress, 50.000 MAU.
5. El proyecto Free **se pausa tras una semana sin actividad** y **no tiene backups automáticos**.

## 2. Aplicar el esquema

```bash
# Opción A: SQL Editor del dashboard, pegar la migración.
# Opción B: Supabase CLI
npx supabase link --project-ref <ref>
npx supabase db push
```

- Migración: `supabase/migrations/20261129000100_init.sql`.
- Seed opcional: `supabase/seed.sql` (datos ficticios/públicos).
- No editar una migración ya aplicada en producción: crear otra.

### Validación local (Docker)

```bash
npm run test:supabase
```

El script:

1. levanta PostgreSQL 16 en Docker;
2. aplica `supabase/test/stub-local.sql` (auth y roles simulados);
3. aplica la migración;
4. carga el seed;
5. ejecuta `supabase/test/smoke.sql` con aserciones de RLS y formularios.

Cubre:

- privilegios de tabla y función;
- lectura pública de contenido;
- `anon` no puede leer consultas ni perfiles;
- `anon` puede insertar una consulta válida;
- `anon` no puede insertar sin consentimiento o con datos fuera de rango;
- `admin` puede leer/gestionar consultas y contenido;
- `editor` no puede gestionar usuarios;
- triggers de `updated_at` y creación de perfil.

> El test local usa un stub de `auth.uid()`. En Supabase real, `auth.uid()` lee el JWT; hay que repetir las pruebas con usuarios reales antes de producción.

## 3. Auth y roles

- Activar **Email** en Auth.
- **Desactivar registro público**; altas desde el dashboard o invitación.
- Crear el usuario de Kike desde el dashboard.
- El trigger `handle_new_user` crea el perfil con rol `editor` (sin acceso al panel).
- Para dar acceso de administración:

```sql
update public.profiles
set role = 'admin', display_name = 'Kike'
where email = 'kike@ejemplo.com';
```

- Roles:
  - `editor`: preparado para una fase posterior; no se usa en la primera versión.
  - `admin`: acceso completo al panel.
- MFA (TOTP) recomendado para la cuenta de administración.
- Configurar SMTP propio con el dominio (`hola@libreriagami.es`) para correos de auth.

## 4. RLS: qué puede cada rol

| Recurso | anon | editor | admin |
|---|---|---|---|
| `site_settings` | leer | leer | leer/editar |
| `services` | leer activos | leer | CRUD |
| `book_lists` | leer activas | leer | CRUD |
| `books` | leer activos | leer | CRUD |
| `news` | leer publicadas | leer | CRUD |
| `reviews` | leer publicadas | leer | CRUD |
| `legal_pages` | leer | leer | CRUD |
| `inquiries` | insertar válida | — | leer/editar/borrar |
| `profiles` | — | su perfil | todos |

Reglas:

- RLS activado en todas las tablas expuestas.
- `anon` solo lectura pública e inserción de consultas.
- `service_role` nunca en frontend/panel; solo servidor/CI.
- Las server actions validan rol aunque la UI oculte el botón.
- Las vistas públicas no incluyen PII.
- `inquiries` no tiene política de `select` para `anon`.

## 5. Consultas (`inquiries`)

La política de inserción exige:

- `name` entre 2 y 120 caracteres;
- `contact` entre 3 y 160 caracteres;
- `query` entre 2 y 200 caracteres;
- `message` máximo 2000 caracteres;
- `consent = true`;
- `status = 'new'`;
- `source = 'web'`.

La server action además:

- valida con Zod;
- comprueba un campo honeypot;
- limita el tamaño del payload;
- muestra un error claro si falla.

No hay lectura pública de consultas. El panel las lista ordenadas por fecha y permite cambiar el estado.

## 6. Storage

- Bucket `public-assets` **público** para portadas, fotos de la librería y OG image.
- Rutas sugeridas: `books/<uuid>.jpg`, `news/<slug>.jpg`, `site/hero.jpg`.
- Validar tamaño (máx. 5 MB), MIME y extensión.
- Las fotos de clientes o documentos privados no van a un bucket público.

## 7. Variables de entorno

Web (Next.js):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Solo servidor/CI:

```env
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_DB_URL=
```

- La `anon key` es pública por diseño.
- La `service_role` **nunca** en el bundle web/panel ni en el repo.
- `.env.local` ignorado; `.env.example` versionado.

## 8. Backups

Free **no** incluye backups automáticos. Para datos de clientes:

- `pg_dump` diario con la cadena de conexión de Supabase.
- Guardar cifrado en un repositorio privado o almacenamiento privado; nunca en el repo público.
- Retención mínima: 30 días.
- Probar restauración una vez al mes.
- No usar artifacts de un repo público para dumps.

Ejemplo de workflow (en repo privado):

```yaml
name: Backup Supabase
on:
  schedule: [{ cron: "0 3 * * *" }]
jobs:
  dump:
    runs-on: ubuntu-latest
    steps:
      - run: sudo apt-get update && sudo apt-get install -y postgresql-client
      - run: pg_dump "${{ secrets.SUPABASE_DB_URL }}" -Fc -f backup.dump
      - uses: actions/upload-artifact@v4
        with:
          name: supabase-backup
          path: backup.dump
          retention-days: 30
```

- El backup diario también genera actividad y ayuda a evitar la pausa por inactividad.
- Si el dato es crítico, valorar Supabase Pro (25 $/mes) por backups y no pausa.

## 9. Conectar la web

- `apps/web/src/lib/supabase/server.ts` crea el cliente de servidor con cookies (`@supabase/ssr`).
- `apps/web/src/lib/data.ts` encapsula las consultas y el fallback.
- Las páginas públicas usan server components.
- El panel usa server actions y `revalidatePath`.
- Sin variables de entorno, la web muestra el fallback; el panel muestra instrucciones.

## 10. Checklist de puesta en marcha

- [ ] Proyecto EU creado (DEV y PROD).
- [ ] Migración aplicada y versionada.
- [ ] Seed de demo cargado solo en DEV.
- [ ] Registro público desactivado.
- [ ] Usuario de Kike creado y rol `admin` asignado.
- [ ] RLS probado con anon/editor/admin.
- [ ] Inserción de consulta probada y visible solo en admin.
- [ ] Storage y políticas probadas.
- [ ] SMTP con el dominio.
- [ ] Backup diario cifrado + restauración probada.
- [ ] `anon key` en el frontend; `service_role` solo servidor.
- [ ] Sin datos reales en el repo.
